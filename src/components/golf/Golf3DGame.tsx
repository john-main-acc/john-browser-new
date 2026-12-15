import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  generateGolfHole,
  isPointInWater,
  sampleFloorAt,
  type GeneratedHole,
} from './golfCourseGen';
import {
  createGolfMaterialBundle,
  type GolfMaterialBundle,
} from './golfMaterials';
import {
  createBumperPostModel,
  createFlagCupModel,
  createGolfBallModel,
  createOakTreeModel,
  createPineTreeModel,
  createPutterAimRig,
  createRampStructureModel,
  createRockClusterModel,
  createTeeBoxModel,
} from './golfModels';

export interface GolfSfxApi {
  putt: (power01: number) => void;
  wall: () => void;
  bumper: () => void;
  splash: () => void;
  cup: (underPar: boolean) => void;
}

const GOLF_BEST_TRACK_KEY = 'john_games_golf_best_track';
const GOLF_HOLES_SUNK_KEY = 'john_games_golf_holes_sunk';
const GOLF_HOLE_IN_ONES_KEY = 'john_games_golf_hio';

function readInt(key: string, fallback = 0): number {
  try {
    const v = Number(window.localStorage.getItem(key));
    return Number.isFinite(v) && v >= 0 ? Math.floor(v) : fallback;
  } catch {
    return fallback;
  }
}

function writeInt(key: string, val: number) {
  try {
    window.localStorage.setItem(key, String(Math.floor(val)));
  } catch {
    // ignore storage errors
  }
}

type CamMode = 'follow' | 'overview' | 'cup';
type HoleOutcomeLabel = 'hole in one!' | 'albatross!' | 'eagle!' | 'birdie!' | 'par' | 'bogey' | 'double bogey+';

interface HoleScoreEntry {
  hole: number;
  par: number;
  strokes: number;
}

function scoreCallout(strokes: number, par: number): HoleOutcomeLabel {
  if (strokes === 1) return 'hole in one!';
  const diff = strokes - par;
  if (diff <= -3) return 'albatross!';
  if (diff === -2) return 'eagle!';
  if (diff === -1) return 'birdie!';
  if (diff === 0) return 'par';
  if (diff === 1) return 'bogey';
  return 'double bogey+';
}

function formatRelPar(diff: number): string {
  if (diff === 0) return 'E';
  return diff > 0 ? `+${diff}` : `${diff}`;
}

function disposeGroupResources(group: THREE.Group, sharedMats: GolfMaterialBundle) {
  const sharedMatSet = new Set<THREE.Material>([
    sharedMats.turfMat,
    sharedMats.rampTurfMat,
    sharedMats.sandMat,
    sharedMats.waterMat,
    sharedMats.railWoodMat,
    sharedMats.railTrimMat,
    sharedMats.supportWoodMat,
    sharedMats.stoneMat,
    sharedMats.ballMat,
    sharedMats.barkMat,
    sharedMats.foliagePineMat,
    sharedMats.foliageOakMat,
    sharedMats.cupInnerMat,
    sharedMats.cupRimMat,
    sharedMats.flagClothMat,
    sharedMats.poleMat,
    sharedMats.bumperMat,
    sharedMats.groundSurroundMat,
  ]);

  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      for (const m of mat) {
        if (!sharedMatSet.has(m)) m.dispose();
      }
    } else if (mat && !sharedMatSet.has(mat)) {
      mat.dispose();
    }
  });
}

// Reusable module-scope math objects (zero GC pressure inside tick loop)
const _camDesiredPos = new THREE.Vector3();
const _camDesiredTarget = new THREE.Vector3();
const _rollAxis = new THREE.Vector3();
const _rollQuat = new THREE.Quaternion();
const _ballOrigin = new THREE.Vector3();

const BALL_R = 0.12;
const CUP_R = 0.24;
const MAX_PUTT_SPEED = 11.4;
const RAIL_RESTITUTION = 0.78;
const BUMPER_RESTITUTION = 1.15;

export function Golf3DGame({ sfx }: { sfx: GolfSfxApi }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [webglError, setWebglError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [camMode, setCamMode] = useState<CamMode>('follow');
  const [track, setTrack] = useState(1);
  const [holeNum, setHoleNum] = useState(1);
  const [strokes, setStrokes] = useState(0);
  const [holeInfo, setHoleInfo] = useState<{
    par: number;
    themeName: string;
    subtitle: string;
  }>({ par: 3, themeName: 'meadow park', subtitle: 'fairway' });
  const [powerPct, setPowerPct] = useState(45);
  const [phase, setPhase] = useState<'AIM' | 'ROLLING' | 'SUNK' | 'TRACK_COMPLETE'>('AIM');
  const [notice, setNotice] = useState<string | null>(null);
  const [trackCard, setTrackCard] = useState<HoleScoreEntry[]>([]);
  const [bestTrack, setBestTrack] = useState(() => Math.max(1, readInt(GOLF_BEST_TRACK_KEY, 1)));
  const [holesSunk, setHolesSunk] = useState(() => readInt(GOLF_HOLES_SUNK_KEY, 0));
  const [holeInOnes, setHoleInOnes] = useState(() => readInt(GOLF_HOLE_IN_ONES_KEY, 0));
  const [touchDragMode, setTouchDragMode] = useState<'putt' | 'orbit'>('putt');

  const camModeRef = useRef<CamMode>(camMode);
  camModeRef.current = camMode;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const touchDragModeRef = useRef<'putt' | 'orbit'>(touchDragMode);
  touchDragModeRef.current = touchDragMode;

  // Imperative bridge so React buttons can trigger Three.js game actions safely
  const gameActionsRef = useRef<{
    loadHole: (t: number, h: number, extraSalt?: number) => void;
    shootPutt: (power01: number) => void;
    nudgeAim: (deltaRad: number) => void;
    nudgePower: (deltaPct: number) => void;
    setPower: (pct: number) => void;
    resetCamera: () => void;
  } | null>(null);

  const showTempNotice = useCallback((msg: string) => {
    setNotice(msg);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 2100);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Detect software WebGL cleanly without touching user agent
    const probeCanvas = document.createElement('canvas');
    const glProbe = probeCanvas.getContext('webgl2');
    if (!glProbe) {
      setWebglError('webgl2 is unavailable in this browser environment.');
      return;
    }
    const dbgExt = glProbe.getExtension('WEBGL_debug_renderer_info');
    const rendererString = String(
      glProbe.getParameter(dbgExt ? dbgExt.UNMASKED_RENDERER_WEBGL : glProbe.RENDERER)
    );
    glProbe.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererString
    );

    const width = Math.max(220, container.clientWidth || 720);
    const height = Math.max(200, container.clientHeight || 500);
    const initAspect = width / height;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'golf-three-canvas';
    renderer.domElement.tabIndex = 0;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3d graphics context was interrupted. reload or switch tabs to restore.');
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(initAspect < 0.9 ? 55 : 48, initAspect, 0.1, 180);

    // Mandatory studio PBR environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Three-point outdoor sun + cool hemisphere sky fill + rim light
    const hemiLight = new THREE.HemisphereLight(0xdaf0ff, 0x3b5c2e, 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e0, 2.25);
    sunLight.position.set(16, 26, 14);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 80;
    sunLight.shadow.camera.left = -24;
    sunLight.shadow.camera.right = 24;
    sunLight.shadow.camera.top = 24;
    sunLight.shadow.camera.bottom = -24;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xcbe8ff, 0.55);
    rimLight.position.set(-14, 10, -18);
    scene.add(rimLight);

    // Horizon-extending terrain skirt (natural outdoor environment, never floating walls)
    const surroundGeo = new THREE.PlaneGeometry(240, 240);
    surroundGeo.rotateX(-Math.PI / 2);

    const holeRoot = new THREE.Group();
    scene.add(holeRoot);

    const aimRig = createPutterAimRig();
    scene.add(aimRig.group);

    let mats: GolfMaterialBundle | null = null;
    let currentMatTrackThemeIdx = -1;
    let surroundMesh: THREE.Mesh | null = null;
    let ballGroup: THREE.Group | null = null;
    let ballSphere: THREE.Mesh | null = null;
    let flagBannerRef: THREE.Mesh | null = null;
    let poleAssemblyRef: THREE.Group | null = null;
    let waterMeshes: THREE.Mesh[] = [];

    // Simulation state stored cleanly in mutable refs
    let activeHole: GeneratedHole = generateGolfHole(1, 1);
    const ballPos = new THREE.Vector3(0, BALL_R, -0.9);
    const ballVel = new THREE.Vector3(0, 0, 0);
    const lastSafePos = new THREE.Vector3(0, BALL_R, -0.9);
    let simPhase: 'AIM' | 'ROLLING' | 'SUNK' | 'TRACK_COMPLETE' = 'AIM';
    let currentStrokes = 0;
    let aimYaw = 0; // 0 = -Z (North)
    let aimPowerPct = 45;
    let camYaw = 0;
    let camDistance = 7.4;
    let camPitchAngle = 0.62;
    const camPosCur = new THREE.Vector3(0, 5.2, 5.8);
    const camTargetCur = new THREE.Vector3(0, 0, -2);
    let sinkAnimTimer = 0;
    let restTimer = 0;

    const rebuildHoleScene = (t: number, h: number, extraSalt = 0) => {
      activeHole = generateGolfHole(t, h, extraSalt);
      const themeIdx = (Math.max(1, t) - 1) % 4;

      if (!mats || currentMatTrackThemeIdx !== themeIdx) {
        if (ballGroup) {
          scene.remove(ballGroup);
          ballGroup = null;
          ballSphere = null;
        }
        if (surroundMesh) {
          scene.remove(surroundMesh);
          surroundMesh = null;
        }
        disposeGroupResources(holeRoot, mats || createGolfMaterialBundle(activeHole.theme, 1, isSoftwareGl));
        mats?.dispose();
        mats = createGolfMaterialBundle(
          activeHole.theme,
          renderer.capabilities.getMaxAnisotropy(),
          isSoftwareGl
        );
        currentMatTrackThemeIdx = themeIdx;

        surroundMesh = new THREE.Mesh(surroundGeo, mats.groundSurroundMat);
        surroundMesh.position.y = -0.32;
        surroundMesh.receiveShadow = true;
        scene.add(surroundMesh);

        const ballBuilt = createGolfBallModel(mats, BALL_R);
        ballGroup = ballBuilt.group;
        ballSphere = ballBuilt.sphere;
        scene.add(ballGroup);
      }

      // Clear previous hole props & dispose their geometries cleanly
      disposeGroupResources(holeRoot, mats);
      while (holeRoot.children.length > 0) {
        holeRoot.remove(holeRoot.children[0]);
      }
      waterMeshes = [];

      scene.background = new THREE.Color(activeHole.theme.skyHex);
      scene.fog = new THREE.FogExp2(activeHole.theme.fogHex, 0.0145);

      // Build floors & ramps
      for (const f of activeHole.floors) {
        const w = f.maxX - f.minX;
        const d = f.maxZ - f.minZ;
        const cx = (f.minX + f.maxX) / 2;
        const cz = (f.minZ + f.maxZ) / 2;

        if (f.kind === 'ramp') {
          const isX = f.axis === 'x+' || f.axis === 'x-';
          const spanLen = isX ? w : d;
          const spanW = isX ? d : w;
          const rampGroup = createRampStructureModel(mats, spanW, spanLen, f.yStart, f.yEnd, 0.28);
          rampGroup.position.set(cx, 0, cz);
          if (f.axis === 'z-') rampGroup.rotation.y = 0;
          else if (f.axis === 'z+') rampGroup.rotation.y = Math.PI;
          else if (f.axis === 'x+') rampGroup.rotation.y = -Math.PI / 2;
          else if (f.axis === 'x-') rampGroup.rotation.y = Math.PI / 2;
          holeRoot.add(rampGroup);
        } else {
          // Flat turf slab or elevated bridge
          const slabThick = f.kind === 'bridge' ? 0.16 : 0.28;
          const baseUnder = new THREE.Mesh(
            new THREE.BoxGeometry(w, slabThick, d),
            mats.supportWoodMat
          );
          baseUnder.position.set(cx, f.yStart - slabThick / 2 - 0.01, cz);
          baseUnder.castShadow = true;
          baseUnder.receiveShadow = true;
          holeRoot.add(baseUnder);

          const turfTop = new THREE.Mesh(
            new THREE.BoxGeometry(w - 0.02, 0.03, d - 0.02),
            mats.turfMat
          );
          turfTop.position.set(cx, f.yStart - 0.015, cz);
          turfTop.receiveShadow = true;
          holeRoot.add(turfTop);

          if (f.kind === 'bridge' && f.yStart > 0.2) {
            for (const sx of [-w * 0.42, w * 0.42]) {
              for (const sz of [-d * 0.38, d * 0.38]) {
                const post = new THREE.Mesh(
                  new THREE.CylinderGeometry(0.08, 0.09, f.yStart + 0.2, 8),
                  mats.supportWoodMat
                );
                post.position.set(cx + sx, f.yStart / 2 - 0.15, cz + sz);
                post.castShadow = true;
                holeRoot.add(post);
              }
            }
          }
        }
      }

      // Build walls & 45-degree corner rails
      for (const wSeg of activeHole.walls) {
        const dx = wSeg.x2 - wSeg.x1;
        const dz = wSeg.z2 - wSeg.z1;
        const segLen = Math.hypot(dx, dz);
        if (segLen < 0.05) continue;
        const h = wSeg.yTop - wSeg.yBottom;
        const midX = (wSeg.x1 + wSeg.x2) / 2;
        const midZ = (wSeg.z1 + wSeg.z2) / 2;
        const angle = Math.atan2(dx, dz);

        const wallGroup = new THREE.Group();
        wallGroup.position.set(midX, wSeg.yBottom + h / 2 - 0.02, midZ);
        wallGroup.rotation.y = angle;

        const railBody = new THREE.Mesh(
          new THREE.BoxGeometry(wSeg.halfThick * 2, h, segLen + wSeg.halfThick * 1.6),
          mats.railWoodMat
        );
        railBody.castShadow = true;
        railBody.receiveShadow = true;
        wallGroup.add(railBody);

        const railCap = new THREE.Mesh(
          new THREE.BoxGeometry(wSeg.halfThick * 2.25, 0.048, segLen + wSeg.halfThick * 1.7),
          mats.railTrimMat
        );
        railCap.position.y = h / 2 + 0.02;
        railCap.castShadow = true;
        wallGroup.add(railCap);

        holeRoot.add(wallGroup);
      }

      // Build sand bunkers
      for (const sp of activeHole.sandPatches) {
        const bunkerGroup = new THREE.Group();
        bunkerGroup.position.set(sp.cx, sp.y, sp.cz);

        const rimMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(1.06, 1.09, 0.026, 24),
          mats.railTrimMat
        );
        rimMesh.scale.set(sp.rx, 1, sp.rz);
        rimMesh.position.y = -0.008;
        rimMesh.receiveShadow = true;
        bunkerGroup.add(rimMesh);

        const sandBed = new THREE.Mesh(
          new THREE.CylinderGeometry(0.98, 0.94, 0.032, 24),
          mats.sandMat
        );
        sandBed.scale.set(sp.rx, 1, sp.rz);
        sandBed.position.y = -0.002;
        sandBed.receiveShadow = true;
        bunkerGroup.add(sandBed);

        holeRoot.add(bunkerGroup);
      }

      // Build water hazards + shoreline banks
      for (const wb of activeHole.waterBasins) {
        const pondGroup = new THREE.Group();
        pondGroup.position.set(wb.cx, wb.y, wb.cz);

        const bankBed = new THREE.Mesh(
          new THREE.BoxGeometry(wb.width + 0.45, 0.14, wb.depth + 0.45),
          mats.stoneMat
        );
        bankBed.position.y = -0.1;
        bankBed.receiveShadow = true;
        pondGroup.add(bankBed);

        const waterSurface = new THREE.Mesh(
          new THREE.PlaneGeometry(wb.width, wb.depth, 1, 1),
          mats.waterMat
        );
        waterSurface.rotation.x = -Math.PI / 2;
        waterSurface.position.y = 0.02;
        waterSurface.receiveShadow = true;
        waterMeshes.push(waterSurface);
        pondGroup.add(waterSurface);

        holeRoot.add(pondGroup);
      }

      // Build Putt-Party bumpers
      for (const bp of activeHole.bumpers) {
        const bumperModel = createBumperPostModel(mats, bp.radius);
        bumperModel.position.set(bp.x, bp.y, bp.z);
        holeRoot.add(bumperModel);
      }

      // Tee box & Cup / Flag assembly
      const teePad = createTeeBoxModel(mats);
      teePad.position.set(activeHole.tee.x, activeHole.tee.y, activeHole.tee.z);
      holeRoot.add(teePad);

      const cupBuilt = createFlagCupModel(mats, CUP_R);
      cupBuilt.group.position.set(activeHole.cup.x, activeHole.cup.y, activeHole.cup.z);
      flagBannerRef = cupBuilt.flagBanner;
      poleAssemblyRef = cupBuilt.poleAssembly;
      holeRoot.add(cupBuilt.group);

      // Outsourced composite trees & rock clusters around park
      for (const tr of activeHole.trees) {
        const treeModel =
          tr.kind === 'pine'
            ? createPineTreeModel(mats, tr.scale, tr.tint)
            : createOakTreeModel(mats, tr.scale, tr.tint);
        treeModel.position.set(tr.x, tr.y, tr.z);
        treeModel.rotation.y = (tr.x * 1.7 + tr.z * 2.3) % (Math.PI * 2);
        holeRoot.add(treeModel);
      }
      for (const rk of activeHole.rocks) {
        const rockModel = createRockClusterModel(mats, rk.scale);
        rockModel.position.set(rk.x, rk.y, rk.z);
        rockModel.rotation.y = (rk.x + rk.z) % (Math.PI * 2);
        holeRoot.add(rockModel);
      }

      // Reset ball & aiming state
      ballPos.set(activeHole.tee.x, activeHole.tee.y + BALL_R, activeHole.tee.z);
      ballVel.set(0, 0, 0);
      lastSafePos.copy(ballPos);
      if (ballGroup) {
        ballGroup.position.copy(ballPos);
        ballGroup.visible = true;
      }

      // Aim generally toward cup or initial fairway direction
      aimYaw = 0; // -Z facing fairway entrance
      camYaw = 0;
      camDistance = 7.4;
      simPhase = 'AIM';
      currentStrokes = 0;
      sinkAnimTimer = 0;
      restTimer = 0;

      camPosCur.set(ballPos.x, ballPos.y + 4.5, ballPos.z + 6.4);
      camTargetCur.set(ballPos.x, ballPos.y + 0.1, ballPos.z - 2.0);
      camera.position.copy(camPosCur);
      camera.lookAt(camTargetCur);

      setTrack(activeHole.track);
      setHoleNum(activeHole.holeInTrack);
      setStrokes(0);
      setPhase('AIM');
      setPaused(false);
      setHoleInfo({
        par: activeHole.par,
        themeName: activeHole.theme.name,
        subtitle: activeHole.subtitle,
      });

      sunLight.position.set(
        activeHole.bounds.centerX + 16,
        26,
        activeHole.bounds.centerZ + 14
      );
      sunLight.target.position.set(activeHole.bounds.centerX, 0, activeHole.bounds.centerZ);
      sunLight.target.updateMatrixWorld();

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    };

    rebuildHoleScene(1, 1);

    const shootPutt = (power01: number) => {
      if (simPhase !== 'AIM') return;
      const clamped = Math.min(1, Math.max(0.08, power01));
      const speed = 1.6 + clamped * (MAX_PUTT_SPEED - 1.6);
      lastSafePos.copy(ballPos);
      const dirX = -Math.sin(aimYaw);
      const dirZ = -Math.cos(aimYaw);
      ballVel.set(dirX * speed, 0, dirZ * speed);
      currentStrokes += 1;
      setStrokes(currentStrokes);
      simPhase = 'ROLLING';
      setPhase('ROLLING');
      restTimer = 0;
      sfxRef.current.putt(clamped);
    };

    gameActionsRef.current = {
      loadHole: rebuildHoleScene,
      shootPutt,
      nudgeAim: (deltaRad: number) => {
        if (simPhase !== 'AIM') return;
        aimYaw += deltaRad;
      },
      nudgePower: (deltaPct: number) => {
        aimPowerPct = Math.min(100, Math.max(8, aimPowerPct + deltaPct));
        setPowerPct(Math.round(aimPowerPct));
      },
      setPower: (pct: number) => {
        aimPowerPct = Math.min(100, Math.max(8, pct));
        setPowerPct(Math.round(aimPowerPct));
      },
      resetCamera: () => {
        camYaw = aimYaw;
        camDistance = 7.4;
        camPitchAngle = 0.62;
      },
    };

    // Pointer controls: Putt-Party pull-back slingshot aim on left drag; Orbit camera on right drag or Shift+drag
    let dragMode: 'none' | 'putt' | 'orbit' = 'none';
    let dragStartX = 0;
    let dragStartY = 0;
    let dragLastX = 0;
    let dragLastY = 0;
    let dragStartYaw = 0;
    let dragPower01 = 0;

    const canvas = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (pausedRef.current) return;
      canvas.focus();
      if (e.button === 2 || e.shiftKey || (e.pointerType === 'touch' && touchDragModeRef.current === 'orbit')) {
        dragMode = 'orbit';
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
        return;
      }
      if (e.button === 0) {
        if (simPhase === 'AIM' && touchDragModeRef.current !== 'orbit') {
          dragMode = 'putt';
          dragStartX = e.clientX;
          dragStartY = e.clientY;
          dragLastX = e.clientX;
          dragLastY = e.clientY;
          dragStartYaw = aimYaw;
          dragPower01 = 0;
          canvas.setPointerCapture(e.pointerId);
        } else {
          // Allow rotating view while ball is rolling or when look mode is toggled
          dragMode = 'orbit';
          dragLastX = e.clientX;
          dragLastY = e.clientY;
          canvas.setPointerCapture(e.pointerId);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragMode === 'orbit') {
        const dx = e.clientX - dragLastX;
        const dy = e.clientY - dragLastY;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        camYaw -= dx * 0.008;
        camPitchAngle = THREE.MathUtils.clamp(camPitchAngle + dy * 0.006, 0.28, 1.32);
      } else if (dragMode === 'putt' && simPhase === 'AIM') {
        const totalDx = e.clientX - dragStartX;
        const totalDy = e.clientY - dragStartY;
        const pullDist = Math.hypot(totalDx, totalDy);
        if (pullDist > 12) {
          // True Putt-Party pull-back slingshot relative to current camera yaw:
          // pulling left aims right, pulling right aims left, pulling down shoots forward.
          const fwdX = -Math.sin(camYaw);
          const fwdZ = -Math.cos(camYaw);
          const rightX = Math.cos(camYaw);
          const rightZ = -Math.sin(camYaw);
          const shotX = -totalDx * rightX + totalDy * fwdX;
          const shotZ = -totalDx * rightZ + totalDy * fwdZ;
          aimYaw = Math.atan2(-shotX, -shotZ);
          dragPower01 = THREE.MathUtils.clamp(pullDist / 180, 0.08, 1);
          aimPowerPct = Math.round(dragPower01 * 100);
          setPowerPct(aimPowerPct);
        } else {
          aimYaw = dragStartYaw;
          dragPower01 = 0;
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragMode === 'putt') {
        if (!pausedRef.current && simPhase === 'AIM' && dragPower01 >= 0.09) {
          shootPutt(dragPower01);
        }
      }
      dragMode = 'none';
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (pausedRef.current) return;
      e.preventDefault();
      camDistance = THREE.MathUtils.clamp(camDistance + e.deltaY * 0.006, 3.6, 19);
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);

    // Keyboard fallback controls
    const keysDown = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target && (e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (simPhase !== 'SUNK' && simPhase !== 'TRACK_COMPLETE') {
          e.preventDefault();
          setPaused((v) => !v);
        }
        return;
      }
      if (pausedRef.current) return;
      keysDown.add(e.code);
      if (e.code === 'Space' || e.code === 'Enter') {
        if (simPhase === 'AIM') {
          e.preventDefault();
          shootPutt(aimPowerPct / 100);
        }
      } else if (e.code === 'KeyC') {
        setCamMode((prev) =>
          prev === 'follow' ? 'overview' : prev === 'overview' ? 'cup' : 'follow'
        );
      } else if (e.code === 'KeyR') {
        camYaw = aimYaw;
        camDistance = 7.4;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Physics step with wall + bumper + ramp + sand + water + cup simulation
    const stepPhysics = (dt: number) => {
      if (pausedRef.current) return;
      if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) {
        if (simPhase === 'AIM') aimYaw += dt * 1.9;
        else camYaw += dt * 1.9;
      }
      if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) {
        if (simPhase === 'AIM') aimYaw -= dt * 1.9;
        else camYaw -= dt * 1.9;
      }
      if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) {
        if (simPhase === 'AIM') {
          aimPowerPct = Math.min(100, aimPowerPct + dt * 52);
          setPowerPct(Math.round(aimPowerPct));
        }
      }
      if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) {
        if (simPhase === 'AIM') {
          aimPowerPct = Math.max(8, aimPowerPct - dt * 52);
          setPowerPct(Math.round(aimPowerPct));
        }
      }

      if (simPhase === 'SUNK') {
        sinkAnimTimer += dt;
        if (ballGroup) {
          ballPos.y = THREE.MathUtils.damp(
            ballPos.y,
            activeHole.cup.y - 0.06,
            10,
            dt
          );
          ballPos.x = THREE.MathUtils.damp(ballPos.x, activeHole.cup.x, 12, dt);
          ballPos.z = THREE.MathUtils.damp(ballPos.z, activeHole.cup.z, 12, dt);
          ballGroup.position.copy(ballPos);
          if (sinkAnimTimer > 0.45) ballGroup.visible = false;
        }
        return;
      }

      if (simPhase !== 'ROLLING') return;

      const subSteps = 4;
      const subDt = dt / subSteps;
      let hitWallSoundCooldown = false;

      for (let step = 0; step < subSteps; step++) {
        // Check floor underneath ball
        const floorInfo = sampleFloorAt(activeHole, ballPos.x, ballPos.z, ballPos.y - BALL_R);

        if (floorInfo) {
          const groundY = floorInfo.height + BALL_R - (floorInfo.inSand ? 0.015 : 0);
          const aboveGround = ballPos.y - groundY;

          if (aboveGround <= 0.03) {
            ballPos.y = groundY;
            if (ballVel.y < -0.6) {
              ballVel.y = -ballVel.y * 0.32;
            } else {
              ballVel.y = 0;
            }

            // Gravitational slope acceleration along ramps
            const slopeG = 9.4;
            ballVel.x -= slopeG * floorInfo.gradX * subDt;
            ballVel.z -= slopeG * floorInfo.gradZ * subDt;

            // Rolling drag (high friction in sand bunkers!)
            const dragCoeff = floorInfo.inSand ? 5.6 : 1.18;
            const factor = Math.exp(-dragCoeff * subDt);
            ballVel.x *= factor;
            ballVel.z *= factor;
          } else {
            // Ball airborne after cresting a ramp!
            ballVel.y -= 13.5 * subDt;
          }
        } else {
          // Off turf/bridge -> gravity pulls downward toward ground/water
          ballVel.y -= 15.5 * subDt;
        }

        ballPos.x += ballVel.x * subDt;
        ballPos.y += ballVel.y * subDt;
        ballPos.z += ballVel.z * subDt;

        // Water hazard check
        if (isPointInWater(activeHole, ballPos.x, ballPos.y - BALL_R, ballPos.z)) {
          sfxRef.current.splash();
          currentStrokes += 1;
          setStrokes(currentStrokes);
          ballPos.copy(lastSafePos);
          ballVel.set(0, 0, 0);
          simPhase = 'AIM';
          setPhase('AIM');
          showTempNotice('water hazard (+1 penalty)');
          break;
        }

        // Wall segment collision (rails & 45-degree corner bank walls)
        for (const w of activeHole.walls) {
          if (ballPos.y + BALL_R < w.yBottom || ballPos.y - BALL_R > w.yTop + 0.08) {
            continue;
          }
          const abX = w.x2 - w.x1;
          const abZ = w.z2 - w.z1;
          const abLenSq = abX * abX + abZ * abZ;
          if (abLenSq < 1e-6) continue;
          const tProj = THREE.MathUtils.clamp(
            ((ballPos.x - w.x1) * abX + (ballPos.z - w.z1) * abZ) / abLenSq,
            0,
            1
          );
          const closestX = w.x1 + abX * tProj;
          const closestZ = w.z1 + abZ * tProj;
          const dx = ballPos.x - closestX;
          const dz = ballPos.z - closestZ;
          const dist = Math.hypot(dx, dz);
          const minSep = BALL_R + w.halfThick;
          if (dist < minSep && dist > 1e-6) {
            const nx = dx / dist;
            const nz = dz / dist;
            ballPos.x += nx * (minSep - dist);
            ballPos.z += nz * (minSep - dist);
            const vn = ballVel.x * nx + ballVel.z * nz;
            if (vn < 0) {
              ballVel.x -= (1 + RAIL_RESTITUTION) * vn * nx;
              ballVel.z -= (1 + RAIL_RESTITUTION) * vn * nz;
              if (!hitWallSoundCooldown && Math.abs(vn) > 0.35) {
                sfxRef.current.wall();
                hitWallSoundCooldown = true;
              }
            }
          }
        }

        // Circular bumper post collision
        for (const bp of activeHole.bumpers) {
          if (Math.abs(ballPos.y - (bp.y + BALL_R)) > 0.35) continue;
          const dx = ballPos.x - bp.x;
          const dz = ballPos.z - bp.z;
          const dist = Math.hypot(dx, dz);
          const minSep = BALL_R + bp.radius;
          if (dist < minSep && dist > 1e-6) {
            const nx = dx / dist;
            const nz = dz / dist;
            ballPos.x += nx * (minSep - dist);
            ballPos.z += nz * (minSep - dist);
            const vn = ballVel.x * nx + ballVel.z * nz;
            if (vn < 0) {
              ballVel.x -= (1 + BUMPER_RESTITUTION) * vn * nx;
              ballVel.z -= (1 + BUMPER_RESTITUTION) * vn * nz;
              // Clamp extreme bumper boost
              const hSpd = Math.hypot(ballVel.x, ballVel.z);
              if (hSpd > MAX_PUTT_SPEED) {
                const s = MAX_PUTT_SPEED / hSpd;
                ballVel.x *= s;
                ballVel.z *= s;
              }
              sfxRef.current.bumper();
            }
          }
        }

        // Roll rotation visual sync
        if (ballSphere) {
          const speed = Math.hypot(ballVel.x, ballVel.z);
          if (speed > 0.03) {
            _rollAxis.set(ballVel.z, 0, -ballVel.x).normalize();
            _rollQuat.setFromAxisAngle(_rollAxis, (speed * subDt) / BALL_R);
            ballSphere.quaternion.premultiply(_rollQuat);
          }
        }

        // Cup sink capture check
        const cupDx = ballPos.x - activeHole.cup.x;
        const cupDz = ballPos.z - activeHole.cup.z;
        const cupDist = Math.hypot(cupDx, cupDz);
        const hSpeed = Math.hypot(ballVel.x, ballVel.z);
        if (
          cupDist < CUP_R * 0.88 &&
          Math.abs(ballPos.y - (activeHole.cup.y + BALL_R)) < 0.24
        ) {
          if (hSpeed < 6.4) {
            simPhase = 'SUNK';
            ballVel.set(0, 0, 0);
            sinkAnimTimer = 0;

            const sunkCount = readInt(GOLF_HOLES_SUNK_KEY, 0) + 1;
            writeInt(GOLF_HOLES_SUNK_KEY, sunkCount);
            setHolesSunk(sunkCount);

            if (currentStrokes === 1) {
              const hio = readInt(GOLF_HOLE_IN_ONES_KEY, 0) + 1;
              writeInt(GOLF_HOLE_IN_ONES_KEY, hio);
              setHoleInOnes(hio);
            }

            const newBestTrack = Math.max(readInt(GOLF_BEST_TRACK_KEY, 1), activeHole.track);
            writeInt(GOLF_BEST_TRACK_KEY, newBestTrack);
            setBestTrack(newBestTrack);

            setTrackCard((prev) => {
              const filtered = prev.filter((e) => e.hole !== activeHole.holeInTrack);
              return [
                ...filtered,
                { hole: activeHole.holeInTrack, par: activeHole.par, strokes: currentStrokes },
              ].sort((a, b) => a.hole - b.hole);
            });

            sfxRef.current.cup(currentStrokes <= activeHole.par);
            setPhase(activeHole.holeInTrack >= 10 ? 'TRACK_COMPLETE' : 'SUNK');
            break;
          } else {
            // Realistic lip-out deflection when hit far too fast
            ballVel.x *= 0.72;
            ballVel.z *= 0.72;
          }
        }
      }

      if (ballGroup) {
        ballGroup.position.copy(ballPos);
      }

      if (simPhase === 'ROLLING') {
        const floorNow = sampleFloorAt(activeHole, ballPos.x, ballPos.z, ballPos.y - BALL_R);
        const totalSpeed = Math.hypot(ballVel.x, ballVel.z);
        const slopePush = floorNow ? Math.hypot(floorNow.gradX, floorNow.gradZ) : 0;

        if (totalSpeed < 0.085 && slopePush < 0.02 && Math.abs(ballVel.y) < 0.05) {
          restTimer += dt;
          if (restTimer > 0.14) {
            ballVel.set(0, 0, 0);
            lastSafePos.copy(ballPos);
            // Auto-orient aim & camera once when ball stops so next shot faces the cup cleanly
            const toCupX = activeHole.cup.x - ballPos.x;
            const toCupZ = activeHole.cup.z - ballPos.z;
            if (Math.hypot(toCupX, toCupZ) > 0.25) {
              const toCupYaw = Math.atan2(-toCupX, -toCupZ);
              aimYaw = toCupYaw;
              camYaw = toCupYaw;
            }
            simPhase = 'AIM';
            setPhase('AIM');
          }
        } else {
          restTimer = 0;
        }
      }
    };

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(0.033, Math.max(0.001, rawDt));
      const elapsed = clock.getElapsedTime();

      stepPhysics(dt);

      // Animate waving checkered pennant & water ripples
      if (flagBannerRef) {
        flagBannerRef.rotation.y = Math.sin(elapsed * 3.8) * 0.14;
      }
      if (poleAssemblyRef) {
        const distCup = Math.hypot(
          ballPos.x - activeHole.cup.x,
          ballPos.z - activeHole.cup.z
        );
        const liftTarget = distCup < 1.15 && simPhase !== 'AIM' ? 0.55 : 0;
        poleAssemblyRef.position.y = THREE.MathUtils.damp(
          poleAssemblyRef.position.y,
          liftTarget,
          8,
          dt
        );
      }
      if (mats) {
        mats.waterTexture.offset.x = (elapsed * 0.035) % 1;
        mats.waterTexture.offset.y = (elapsed * 0.022) % 1;
      }
      for (let i = 0; i < waterMeshes.length; i++) {
        waterMeshes[i].position.y = 0.02 + Math.sin(elapsed * 2.1 + i) * 0.008;
      }

      // Update Putt-Party aim rig around ball
      const aimDirX = -Math.sin(aimYaw);
      const aimDirZ = -Math.cos(aimYaw);
      _ballOrigin.copy(ballPos);
      aimRig.update(
        _ballOrigin,
        aimDirX,
        aimDirZ,
        aimPowerPct / 100,
        simPhase === 'AIM'
      );

      // Smooth damped camera tracking across presets (independent of aimYaw while aiming)
      const mode = camModeRef.current;
      if (mode === 'overview') {
        const span = Math.max(
          activeHole.bounds.maxX - activeHole.bounds.minX,
          activeHole.bounds.maxZ - activeHole.bounds.minZ,
          10
        );
        _camDesiredTarget.set(activeHole.bounds.centerX, 0.2, activeHole.bounds.centerZ);
        _camDesiredPos.set(
          activeHole.bounds.centerX + Math.sin(camYaw) * span * 0.75,
          Math.max(10.5, span * 0.85),
          activeHole.bounds.centerZ + Math.cos(camYaw) * span * 0.75
        );
      } else if (mode === 'cup') {
        _camDesiredTarget.set(activeHole.cup.x, activeHole.cup.y + 0.25, activeHole.cup.z);
        _camDesiredPos.set(
          activeHole.cup.x + Math.sin(camYaw) * 4.4,
          activeHole.cup.y + 3.1,
          activeHole.cup.z + Math.cos(camYaw) * 4.4
        );
      } else {
        // Stationary chase view while aiming; tracks ball smoothly while rolling
        const horiz = Math.cos(camPitchAngle) * camDistance;
        const vert = Math.sin(camPitchAngle) * camDistance + 0.65;
        _camDesiredTarget.set(
          ballPos.x - Math.sin(camYaw) * 1.3,
          ballPos.y + 0.2,
          ballPos.z - Math.cos(camYaw) * 1.3
        );
        _camDesiredPos.set(
          ballPos.x + Math.sin(camYaw) * horiz,
          ballPos.y + vert,
          ballPos.z + Math.cos(camYaw) * horiz
        );
      }

      camPosCur.x = THREE.MathUtils.damp(camPosCur.x, _camDesiredPos.x, 7.5, dt);
      camPosCur.y = THREE.MathUtils.damp(camPosCur.y, _camDesiredPos.y, 7.5, dt);
      camPosCur.z = THREE.MathUtils.damp(camPosCur.z, _camDesiredPos.z, 7.5, dt);
      camTargetCur.x = THREE.MathUtils.damp(camTargetCur.x, _camDesiredTarget.x, 8.5, dt);
      camTargetCur.y = THREE.MathUtils.damp(camTargetCur.y, _camDesiredTarget.y, 8.5, dt);
      camTargetCur.z = THREE.MathUtils.damp(camTargetCur.z, _camDesiredTarget.z, 8.5, dt);

      camera.position.copy(camPosCur);
      camera.lookAt(camTargetCur);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(220, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      const aspect = w / h;
      camera.fov = aspect < 0.9 ? 55 : 48;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onContextMenu);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      if (mats) {
        disposeGroupResources(holeRoot, mats);
        mats.dispose();
      }
      surroundGeo.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [showTempNotice]);

  const totalTrackStrokes = trackCard.reduce((acc, e) => acc + e.strokes, 0);
  const totalTrackPar = trackCard.reduce((acc, e) => acc + e.par, 0);
  const trackRel = totalTrackStrokes - totalTrackPar;

  const advanceNextHole = () => {
    if (holeNum < 10) {
      gameActionsRef.current?.loadHole(track, holeNum + 1);
    } else {
      setTrackCard([]);
      gameActionsRef.current?.loadHole(track + 1, 1);
    }
  };

  return (
    <div className="golf-shell">
      <div className="golf-stage-card">
        {/* Compact corner HUD during active play */}
        {!paused && phase !== 'SUNK' && phase !== 'TRACK_COMPLETE' && (
          <>
            <div className="golf-hud-topleft mono-num" aria-label="hole status">
              <span>t{track} · h{holeNum}/10</span>
              <span>par {holeInfo.par}</span>
              <span>strokes {strokes}</span>
            </div>
            <div className="golf-hud-topright">
              <button
                type="button"
                className={`golf-hud-btn golf-mobile-only ${touchDragMode === 'orbit' ? 'is-active' : ''}`}
                onClick={() => setTouchDragMode((m) => (m === 'putt' ? 'orbit' : 'putt'))}
                title="Switch touch drag between putting and looking around"
              >
                drag: {touchDragMode === 'putt' ? 'putt' : 'look'}
              </button>
              <button
                type="button"
                className="golf-hud-btn golf-mobile-only"
                onClick={() =>
                  setCamMode((m) =>
                    m === 'follow' ? 'overview' : m === 'overview' ? 'cup' : 'follow'
                  )
                }
                title="Cycle camera angle (C)"
              >
                cam: {camMode}
              </button>
              <button
                type="button"
                className="golf-hud-btn"
                onClick={() => setPaused(true)}
                title="Open pause menu (P or Esc)"
              >
                pause
              </button>
            </div>
          </>
        )}

        {/* Transient water hazard / event notice */}
        {notice && <div className="golf-notice">{notice}</div>}

        {/* Dedicated isolated 3D Three.js mount node */}
        <div ref={mountRef} className="golf-three-mount" />

        {webglError && (
          <div className="game-overlay golf-solid-overlay">
            <p className="game-overlay-eyebrow">3d viewport notice</p>
            <h2 className="game-overlay-title">webgl unavailable</h2>
            <p className="game-overlay-copy">{webglError}</p>
          </div>
        )}

        {/* Pause Menu containing hole stats, par/strokes, records, power & camera controls */}
        {paused && phase !== 'SUNK' && phase !== 'TRACK_COMPLETE' && (
          <div className="game-overlay golf-solid-overlay golf-pause-overlay">
            <div className="golf-pause-inner">
              <p className="game-overlay-eyebrow">paused · track {track} · hole {holeNum}/10</p>
              <h2 className="game-overlay-title">{holeInfo.themeName}</h2>
              <p className="game-overlay-copy golf-pause-subtitle">
                {holeInfo.subtitle}
              </p>

              <div className="golf-pause-panel">
                <div className="golf-pause-stats">
                  <div className="golf-pause-stat">
                    <span>par</span>
                    <strong className="mono-num">{holeInfo.par}</strong>
                  </div>
                  <div className="golf-pause-stat">
                    <span>strokes</span>
                    <strong className="mono-num">{strokes}</strong>
                  </div>
                  <div className="golf-pause-stat">
                    <span>track total</span>
                    <strong className="mono-num">
                      {trackCard.length > 0 ? formatRelPar(trackRel) : 'E'}
                    </strong>
                  </div>
                  <div className="golf-pause-stat">
                    <span>best track</span>
                    <strong className="mono-num">{bestTrack}</strong>
                  </div>
                  <div className="golf-pause-stat">
                    <span>holes sunk</span>
                    <strong className="mono-num">{holesSunk}</strong>
                  </div>
                  <div className="golf-pause-stat">
                    <span>holes-in-one</span>
                    <strong className="mono-num">{holeInOnes}</strong>
                  </div>
                </div>

                <div className="golf-power-block">
                  <span className="golf-dock-label">
                    power <strong className="mono-num">{powerPct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={8}
                    max={100}
                    value={powerPct}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      gameActionsRef.current?.setPower(val);
                    }}
                    aria-label="putt power percentage"
                    className="golf-power-slider"
                  />
                </div>

                <div className="golf-pause-controls-row">
                  <button
                    type="button"
                    className="golf-hud-btn"
                    onClick={() => gameActionsRef.current?.nudgeAim(0.18)}
                  >
                    aim left
                  </button>
                  <button
                    type="button"
                    className="golf-hud-btn"
                    onClick={() => gameActionsRef.current?.nudgeAim(-0.18)}
                  >
                    aim right
                  </button>
                  <button
                    type="button"
                    className="golf-hud-btn"
                    onClick={() =>
                      setCamMode((m) =>
                        m === 'follow' ? 'overview' : m === 'overview' ? 'cup' : 'follow'
                      )
                    }
                  >
                    cam: {camMode}
                  </button>
                  <button
                    type="button"
                    className="golf-hud-btn"
                    onClick={() => gameActionsRef.current?.loadHole(track, holeNum)}
                  >
                    replay hole
                  </button>
                </div>

                {trackCard.length > 0 && (
                  <div className="golf-scorecard-grid" style={{ marginTop: 4 }}>
                    {trackCard.map((entry) => (
                      <div key={entry.hole} className="golf-scorecard-cell">
                        <span className="golf-sc-h">h{entry.hole}</span>
                        <strong className="mono-num">{entry.strokes}</strong>
                        <span className="golf-sc-p">p{entry.par}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="golf-controls-hint">
                  pull back &amp; release on the green to putt · right-drag or C for camera · scroll to zoom · P or Esc to pause
                </div>
              </div>

              <div className="game-overlay-actions" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => setPaused(false)}
                >
                  resume
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={phase !== 'AIM'}
                  onClick={() => {
                    setPaused(false);
                    gameActionsRef.current?.shootPutt(powerPct / 100);
                  }}
                >
                  putt ({powerPct}%)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hole Sunk Overlay */}
        {phase === 'SUNK' && (
          <div className="game-overlay golf-solid-overlay">
            <p className="game-overlay-eyebrow">
              track {track} · hole {holeNum} of 10
            </p>
            <h2 className="game-overlay-title">{scoreCallout(strokes, holeInfo.par)}</h2>
            <p className="game-overlay-copy">
              finished in {strokes} {strokes === 1 ? 'stroke' : 'strokes'} on par {holeInfo.par}.
            </p>
            <div className="game-overlay-actions">
              <button type="button" className="primary-button" onClick={advanceNextHole}>
                next hole ({holeNum + 1}/10)
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => gameActionsRef.current?.loadHole(track, holeNum)}
              >
                replay hole
              </button>
            </div>
          </div>
        )}

        {/* 10-Hole Track Complete Scorecard */}
        {phase === 'TRACK_COMPLETE' && (
          <div className="game-overlay golf-solid-overlay">
            <p className="game-overlay-eyebrow">track {track} complete · 10/10 holes</p>
            <h2 className="game-overlay-title">
              total {totalTrackStrokes} ({formatRelPar(trackRel)})
            </h2>
            <div className="golf-scorecard-grid">
              {trackCard.map((entry) => (
                <div key={entry.hole} className="golf-scorecard-cell">
                  <span className="golf-sc-h">h{entry.hole}</span>
                  <strong className="mono-num">{entry.strokes}</strong>
                  <span className="golf-sc-p">p{entry.par}</span>
                </div>
              ))}
            </div>
            <div className="game-overlay-actions" style={{ marginTop: 14 }}>
              <button type="button" className="primary-button" onClick={advanceNextHole}>
                start track {track + 1}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
