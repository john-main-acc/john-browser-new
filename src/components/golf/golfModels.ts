import * as THREE from 'three';
import type { GolfMaterialBundle } from './golfMaterials';

/**
 * Outsourced modular multi-part 3D model builders (`THREE.Group`).
 * Every prop uses 3–10 distinct silhouette parts, contrasted roughness/metalness,
 * and a bottom-center pivot (local y = 0 sits flush on terrain).
 */

export function createPineTreeModel(
  mats: GolfMaterialBundle,
  scale = 1,
  tintFactor = 1
): THREE.Group {
  const group = new THREE.Group();

  // Part 1: flared root collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 0.24, 7),
    mats.barkMat
  );
  collar.position.y = 0.12;
  collar.castShadow = true;
  collar.receiveShadow = true;
  group.add(collar);

  // Part 2: main trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.17, 1.15, 7),
    mats.barkMat
  );
  trunk.position.y = 0.72;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Parts 3–6: 4 stacked evergreen canopy tiers with slight tint/rotation offsets
  const crownMat =
    tintFactor === 1
      ? mats.foliagePineMat
      : mats.foliagePineMat.clone();
  if (tintFactor !== 1) {
    crownMat.color.multiplyScalar(tintFactor);
  }

  const tiers = [
    { radius: 0.96, height: 1.05, y: 1.38, rot: 0.1 },
    { radius: 0.78, height: 0.92, y: 1.98, rot: 0.55 },
    { radius: 0.58, height: 0.78, y: 2.52, rot: 1.05 },
    { radius: 0.36, height: 0.62, y: 2.98, rot: 1.4 },
  ];
  for (const tier of tiers) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(tier.radius, tier.height, 7),
      crownMat
    );
    cone.position.y = tier.y;
    cone.rotation.y = tier.rot;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
  }

  group.scale.setScalar(scale);
  return group;
}

export function createOakTreeModel(
  mats: GolfMaterialBundle,
  scale = 1,
  tintFactor = 1
): THREE.Group {
  const group = new THREE.Group();

  // Part 1: root base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.31, 0.28, 8),
    mats.barkMat
  );
  base.position.y = 0.14;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Part 2: trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.2, 1.25, 8),
    mats.barkMat
  );
  trunk.position.y = 0.85;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Part 3: angled branch arm
  const branch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.1, 0.7, 6),
    mats.barkMat
  );
  branch.position.set(0.24, 1.32, 0.08);
  branch.rotation.z = -0.65;
  branch.rotation.x = 0.2;
  branch.castShadow = true;
  group.add(branch);

  // Parts 4–8: clustered rounded leafy crown
  const leafMat =
    tintFactor === 1 ? mats.foliageOakMat : mats.foliageOakMat.clone();
  if (tintFactor !== 1) {
    leafMat.color.multiplyScalar(tintFactor);
  }

  const puffs = [
    { x: 0, y: 2.05, z: 0, r: 0.82 },
    { x: 0.52, y: 1.78, z: 0.22, r: 0.56 },
    { x: -0.48, y: 1.82, z: -0.18, r: 0.6 },
    { x: 0.14, y: 1.86, z: -0.52, r: 0.54 },
    { x: -0.12, y: 2.48, z: 0.15, r: 0.52 },
  ];
  for (const puff of puffs) {
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(puff.r, 1), leafMat);
    sphere.position.set(puff.x, puff.y, puff.z);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    group.add(sphere);
  }

  group.scale.setScalar(scale);
  return group;
}

export function createRockClusterModel(mats: GolfMaterialBundle, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const specs = [
    { r: 0.46, x: 0, y: 0.24, z: 0, sx: 1.25, sy: 0.85, sz: 1.05, ry: 0.2 },
    { r: 0.31, x: 0.42, y: 0.16, z: 0.22, sx: 1.05, sy: 0.72, sz: 0.95, ry: 1.1 },
    { r: 0.26, x: -0.35, y: 0.13, z: -0.18, sx: 0.9, sy: 0.68, sz: 1.1, ry: 2.1 },
  ];
  for (const s of specs) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s.r, 0), mats.stoneMat);
    rock.position.set(s.x, s.y, s.z);
    rock.scale.set(s.sx, s.sy, s.sz);
    rock.rotation.y = s.ry;
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }
  group.scale.setScalar(scale);
  return group;
}

export function createGolfBallModel(mats: GolfMaterialBundle, radius: number): {
  group: THREE.Group;
  sphere: THREE.Mesh;
} {
  const group = new THREE.Group();

  // Dimpled clearcoated golf sphere
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 18),
    mats.ballMat
  );
  sphere.castShadow = true;
  sphere.receiveShadow = true;
  group.add(sphere);

  // Subtle decorative alignment stripe collar on equatorial equator band
  const ringBand = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.99, radius * 0.045, 8, 28),
    mats.cupRimMat
  );
  ringBand.rotation.x = Math.PI / 2;
  sphere.add(ringBand);

  return { group, sphere };
}

export function createFlagCupModel(
  mats: GolfMaterialBundle,
  cupRadius: number
): {
  group: THREE.Group;
  flagBanner: THREE.Mesh;
  poleAssembly: THREE.Group;
} {
  const group = new THREE.Group();

  // Part 1: dark recessed interior cup cylinder
  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(cupRadius * 0.98, cupRadius * 0.92, 0.14, 24),
    mats.cupInnerMat
  );
  inner.position.y = -0.055;
  inner.receiveShadow = true;
  group.add(inner);

  // Part 2: machined metallic cup collar ring flush at turf height
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(cupRadius * 0.92, cupRadius * 1.15, 28),
    mats.cupRimMat
  );
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.012;
  group.add(rim);

  // Part 3: bottom target disc inside cup
  const bottomDisc = new THREE.Mesh(
    new THREE.CircleGeometry(cupRadius * 0.94, 24),
    mats.cupInnerMat
  );
  bottomDisc.rotation.x = -Math.PI / 2;
  bottomDisc.position.y = 0.004;
  group.add(bottomDisc);

  // Pole + flag assembly (lifts slightly upward automatically when ball gets close!)
  const poleAssembly = new THREE.Group();

  // Part 4: brass ferrule base
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.045, 0.08, 12),
    mats.poleMat
  );
  ferrule.position.y = 0.04;
  poleAssembly.add(ferrule);

  // Part 5: tall flagstick shaft
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.026, 1.95, 12),
    mats.poleMat
  );
  shaft.position.y = 0.98;
  shaft.castShadow = true;
  poleAssembly.add(shaft);

  // Part 6: spherical gold finial cap
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 12, 10),
    mats.poleMat
  );
  finial.position.y = 1.97;
  poleAssembly.add(finial);

  // Part 7: fluttering triangular-cut pennant flag
  const flagGeo = new THREE.PlaneGeometry(0.72, 0.42, 10, 2);
  flagGeo.translate(0.36, 0, 0);
  const flagBanner = new THREE.Mesh(flagGeo, mats.flagClothMat);
  flagBanner.position.set(0.015, 1.72, 0);
  flagBanner.castShadow = true;
  poleAssembly.add(flagBanner);

  group.add(poleAssembly);
  return { group, flagBanner, poleAssembly };
}

export function createTeeBoxModel(mats: GolfMaterialBundle): THREE.Group {
  const group = new THREE.Group();

  // Tee mat rubber base + two Putt-Party tee pegs
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.022, 0.44),
    mats.railTrimMat
  );
  matMesh.position.y = 0.011;
  matMesh.receiveShadow = true;
  group.add(matMesh);

  for (const offsetX of [-0.52, 0.52]) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 0.08, 10),
      mats.cupRimMat
    );
    stem.position.set(offsetX, 0.04, 0);
    group.add(stem);

    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 10),
      mats.flagClothMat
    );
    knob.position.set(offsetX, 0.095, 0);
    knob.castShadow = true;
    group.add(knob);
  }

  return group;
}

export function createBumperPostModel(mats: GolfMaterialBundle, radius: number): THREE.Group {
  const group = new THREE.Group();

  // Part 1: recessed brass base collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.08, radius * 1.16, 0.06, 18),
    mats.cupRimMat
  );
  collar.position.y = 0.03;
  collar.receiveShadow = true;
  group.add(collar);

  // Part 2: springy bright orange rubber bumper ring body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.24, 20),
    mats.bumperMat
  );
  body.position.y = 0.16;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Part 3: beveled metallic dome cap
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.96, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.cupRimMat
  );
  dome.position.y = 0.28;
  dome.castShadow = true;
  group.add(dome);

  return group;
}

export function createRampStructureModel(
  mats: GolfMaterialBundle,
  width: number,
  length: number,
  yStart: number,
  yEnd: number,
  railHeight: number
): THREE.Group {
  const group = new THREE.Group();
  const dy = yEnd - yStart;
  const slopeLen = Math.hypot(length, dy);
  const pitch = Math.atan2(dy, length);

  // Sloped deck group centered horizontally at local origin along Z
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, (yStart + yEnd) / 2, 0);
  deckGroup.rotation.x = pitch;

  // Part 1: wooden under-deck plank frame
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.16, slopeLen),
    mats.supportWoodMat
  );
  slab.position.y = -0.09;
  slab.castShadow = true;
  slab.receiveShadow = true;
  deckGroup.add(slab);

  // Part 2: turf top deck surface
  const turfDeck = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.14, 0.04, slopeLen),
    mats.rampTurfMat
  );
  turfDeck.position.y = -0.015;
  turfDeck.receiveShadow = true;
  deckGroup.add(turfDeck);

  // Parts 3 & 4: side wooden guard rails
  const railThick = 0.14;
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(railThick, railHeight + 0.12, slopeLen),
      mats.railWoodMat
    );
    rail.position.set(side * (width / 2 - railThick / 2), railHeight / 2 - 0.02, 0);
    rail.castShadow = true;
    rail.receiveShadow = true;
    deckGroup.add(rail);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(railThick + 0.03, 0.05, slopeLen),
      mats.railTrimMat
    );
    trim.position.set(side * (width / 2 - railThick / 2), railHeight + 0.05, 0);
    deckGroup.add(trim);
  }

  group.add(deckGroup);

  // Parts 5+: timber support legs reaching ground level when elevated
  const maxEndH = Math.max(yStart, yEnd);
  if (maxEndH > 0.25) {
    const legH = Math.max(0.25, maxEndH);
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.09, legH, 8),
        mats.supportWoodMat
      );
      const zLeg = dy >= 0 ? length * 0.38 : -length * 0.38;
      post.position.set(side * (width / 2 - 0.18), legH / 2 - 0.15, zLeg);
      post.castShadow = true;
      post.receiveShadow = true;
      group.add(post);
    }
  }

  return group;
}

export function createPutterAimRig(): {
  group: THREE.Group;
  update: (
    origin: THREE.Vector3,
    dirX: number,
    dirZ: number,
    power01: number,
    visible: boolean
  ) => void;
} {
  const group = new THREE.Group();

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xb7df4c,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const baseRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.24, 32), ringMat);
  baseRing.rotation.x = -Math.PI / 2;
  group.add(baseRing);

  const dots: THREE.Mesh[] = [];
  const dotGeo = new THREE.SphereGeometry(0.045, 10, 8);
  for (let i = 0; i < 8; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i < 4 ? 0xd9f99d : i < 6 ? 0xfacc15 : 0xf97316,
      transparent: true,
      opacity: 0.95 - i * 0.08,
    });
    const dot = new THREE.Mesh(dotGeo, mat);
    dots.push(dot);
    group.add(dot);
  }

  const arrowHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.24, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  arrowHead.rotation.x = Math.PI / 2;
  group.add(arrowHead);

  group.visible = false;

  return {
    group,
    update: (origin, dirX, dirZ, power01, visible) => {
      group.visible = visible;
      if (!visible) return;
      group.position.set(origin.x, origin.y + 0.03, origin.z);
      const len = 0.65 + power01 * 3.1;
      for (let i = 0; i < dots.length; i++) {
        const t = (i + 1) / (dots.length + 1);
        dots[i].position.set(dirX * len * t, 0.02, dirZ * len * t);
        const s = 0.7 + power01 * 0.6;
        dots[i].scale.setScalar(s);
      }
      arrowHead.position.set(dirX * len, 0.03, dirZ * len);
      arrowHead.rotation.y = Math.atan2(dirX, dirZ);
      const pulseScale = 1 + power01 * 0.45;
      baseRing.scale.setScalar(pulseScale);
    },
  };
}
