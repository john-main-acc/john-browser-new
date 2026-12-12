import * as THREE from 'three';

export interface TrackThemePalette {
  name: string;
  skyHex: number;
  fogHex: number;
  groundHex: number;
  turfPrimary: string;
  turfSecondary: string;
  turfRoughHex: number;
  railHex: number;
  railTrimHex: number;
  sandHex: string;
  sandDarkHex: string;
  waterHex: number;
  foliageHex: number;
  foliageAltHex: number;
  flagPrimary: string;
  flagSecondary: string;
}

export const TRACK_THEMES: TrackThemePalette[] = [
  {
    name: 'meadow park',
    skyHex: 0xcbe7f7,
    fogHex: 0xd6ecf8,
    groundHex: 0x5c8b45,
    turfPrimary: '#63b946',
    turfSecondary: '#54a63a',
    turfRoughHex: 0x457d32,
    railHex: 0xdfd3be,
    railTrimHex: 0xc49a6c,
    sandHex: '#f1d59c',
    sandDarkHex: '#dfc07e',
    waterHex: 0x2692c8,
    foliageHex: 0x3b8c3b,
    foliageAltHex: 0x56a342,
    flagPrimary: '#e63946',
    flagSecondary: '#ffffff',
  },
  {
    name: 'pinecrest dunes',
    skyHex: 0xdcecf5,
    fogHex: 0xe3eff6,
    groundHex: 0x678548,
    turfPrimary: '#71bf4e',
    turfSecondary: '#5fa93f',
    turfRoughHex: 0x4e7434,
    railHex: 0xc98850,
    railTrimHex: 0x8f5629,
    sandHex: '#f4cf8b',
    sandDarkHex: '#d9af68',
    waterHex: 0x1e88b8,
    foliageHex: 0x2e6f3d,
    foliageAltHex: 0x46894b,
    flagPrimary: '#f59e0b',
    flagSecondary: '#fffbeb',
  },
  {
    name: 'lakeside timber',
    skyHex: 0xc5e3f6,
    fogHex: 0xd4eaf7,
    groundHex: 0x4f8449,
    turfPrimary: '#52b869',
    turfSecondary: '#44a359',
    turfRoughHex: 0x3a6f45,
    railHex: 0xe5e0d3,
    railTrimHex: 0x74885a,
    sandHex: '#edd39e',
    sandDarkHex: '#d5b77c',
    waterHex: 0x1680b8,
    foliageHex: 0x2f7d4d,
    foliageAltHex: 0x4f9959,
    flagPrimary: '#2563eb',
    flagSecondary: '#ffffff',
  },
  {
    name: 'sunset links',
    skyHex: 0xf5d6bf,
    fogHex: 0xf4decb,
    groundHex: 0x69823f,
    turfPrimary: '#78ba47',
    turfSecondary: '#67a63a',
    turfRoughHex: 0x526b32,
    railHex: 0xd8b48c,
    railTrimHex: 0x8d5b34,
    sandHex: '#f2ca85',
    sandDarkHex: '#d6a963',
    waterHex: 0x257da8,
    foliageHex: 0x4a7b36,
    foliageAltHex: 0x6b983f,
    flagPrimary: '#d946ef',
    flagSecondary: '#fdf4ff',
  },
];

export function pickTrackTheme(trackNumber: number): TrackThemePalette {
  const idx = Math.abs(trackNumber - 1) % TRACK_THEMES.length;
  return TRACK_THEMES[idx];
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export interface GolfMaterialBundle {
  turfMat: THREE.MeshStandardMaterial;
  rampTurfMat: THREE.MeshStandardMaterial;
  sandMat: THREE.MeshStandardMaterial;
  waterMat: THREE.MeshPhysicalMaterial;
  waterTexture: THREE.CanvasTexture;
  railWoodMat: THREE.MeshStandardMaterial;
  railTrimMat: THREE.MeshStandardMaterial;
  supportWoodMat: THREE.MeshStandardMaterial;
  stoneMat: THREE.MeshStandardMaterial;
  ballMat: THREE.MeshPhysicalMaterial;
  barkMat: THREE.MeshStandardMaterial;
  foliagePineMat: THREE.MeshStandardMaterial;
  foliageOakMat: THREE.MeshStandardMaterial;
  cupInnerMat: THREE.MeshStandardMaterial;
  cupRimMat: THREE.MeshStandardMaterial;
  flagClothMat: THREE.MeshStandardMaterial;
  poleMat: THREE.MeshStandardMaterial;
  bumperMat: THREE.MeshStandardMaterial;
  groundSurroundMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createGolfMaterialBundle(
  theme: TrackThemePalette,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): GolfMaterialBundle {
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const registerTex = (tex: THREE.CanvasTexture, srgb: boolean, repeatX = 1, repeatY = 1) => {
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
    tex.needsUpdate = true;
    textures.push(tex);
    return tex;
  };

  // 1. Mowed checkerboard / striped fairway turf texture
  const [turfCanvas, turfCtx] = makeCanvas(256, 256);
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      const even = ((x / 64) + (y / 64)) % 2 === 0;
      turfCtx.fillStyle = even ? theme.turfPrimary : theme.turfSecondary;
      turfCtx.fillRect(x, y, 64, 64);
    }
  }
  for (let i = 0; i < 2400; i++) {
    const gx = Math.random() * 256;
    const gy = Math.random() * 256;
    turfCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,45,10,0.08)';
    turfCtx.fillRect(gx, gy, 2, 2);
  }
  const turfTex = registerTex(new THREE.CanvasTexture(turfCanvas), true, 1.5, 1.5);

  const turfMat = new THREE.MeshStandardMaterial({
    map: turfTex,
    roughness: 0.86,
    metalness: 0.02,
  });

  // Slightly brighter chevron-striped ramp turf
  const [rampCanvas, rampCtx] = makeCanvas(256, 256);
  rampCtx.fillStyle = theme.turfPrimary;
  rampCtx.fillRect(0, 0, 256, 256);
  rampCtx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let y = 0; y < 256; y += 32) {
    rampCtx.beginPath();
    rampCtx.moveTo(24, y + 26);
    rampCtx.lineTo(128, y + 6);
    rampCtx.lineTo(232, y + 26);
    rampCtx.lineTo(232, y + 18);
    rampCtx.lineTo(128, y - 2);
    rampCtx.lineTo(24, y + 18);
    rampCtx.closePath();
    rampCtx.fill();
  }
  const rampTex = registerTex(new THREE.CanvasTexture(rampCanvas), true, 1, 2);
  const rampTurfMat = new THREE.MeshStandardMaterial({
    map: rampTex,
    roughness: 0.78,
    metalness: 0.04,
  });

  // 2. Rippled sand bunker texture
  const [sandCanvas, sandCtx] = makeCanvas(256, 256);
  sandCtx.fillStyle = theme.sandHex;
  sandCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    sandCtx.strokeStyle = theme.sandDarkHex;
    sandCtx.globalAlpha = 0.28;
    sandCtx.lineWidth = 3;
    sandCtx.beginPath();
    for (let x = 0; x <= 256; x += 8) {
      const yy = y + Math.sin((x / 256) * Math.PI * 4) * 3;
      if (x === 0) sandCtx.moveTo(x, yy);
      else sandCtx.lineTo(x, yy);
    }
    sandCtx.stroke();
  }
  sandCtx.globalAlpha = 1;
  for (let i = 0; i < 2000; i++) {
    sandCtx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.15)' : 'rgba(130,90,30,0.12)';
    sandCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const sandTex = registerTex(new THREE.CanvasTexture(sandCanvas), true, 2, 2);
  const sandMat = new THREE.MeshStandardMaterial({
    map: sandTex,
    roughness: 0.96,
    metalness: 0.0,
  });

  // 3. Water caustic / ripple canvas texture
  const [waterCanvas, waterCtx] = makeCanvas(256, 256);
  waterCtx.fillStyle = '#1b88bf';
  waterCtx.fillRect(0, 0, 256, 256);
  waterCtx.strokeStyle = 'rgba(215, 246, 255, 0.34)';
  waterCtx.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const cx = (i * 47) % 256;
    const cy = (i * 73) % 256;
    waterCtx.beginPath();
    waterCtx.arc(cx, cy, 12 + (i % 4) * 7, 0, Math.PI * 2);
    waterCtx.stroke();
  }
  const waterTexture = registerTex(new THREE.CanvasTexture(waterCanvas), true, 3, 3);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: theme.waterHex,
    map: waterTexture,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: isSoftwareGl ? 0.88 : 0.82,
  });

  // 4. Wood plank grain texture for rails & bridge posts
  const [woodCanvas, woodCtx] = makeCanvas(256, 128);
  woodCtx.fillStyle = '#d8c5aa';
  woodCtx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 40; i++) {
    woodCtx.fillStyle = i % 2 === 0 ? 'rgba(110, 74, 38, 0.12)' : 'rgba(255, 255, 255, 0.1)';
    woodCtx.fillRect(0, i * 3.2, 256, 1.5);
  }
  const woodTex = registerTex(new THREE.CanvasTexture(woodCanvas), true, 2, 1);

  const railWoodMat = new THREE.MeshStandardMaterial({
    color: theme.railHex,
    map: woodTex,
    roughness: 0.56,
    metalness: 0.04,
  });

  const railTrimMat = new THREE.MeshStandardMaterial({
    color: theme.railTrimHex,
    map: woodTex,
    roughness: 0.45,
    metalness: 0.08,
  });

  const supportWoodMat = new THREE.MeshStandardMaterial({
    color: 0x7b5636,
    roughness: 0.82,
    metalness: 0.02,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x8e938a,
    roughness: 0.9,
    metalness: 0.05,
    flatShading: true,
  });

  // 5. Dimpled golf ball normal map
  const [dimpleCanvas, dimpleCtx] = makeCanvas(256, 128);
  dimpleCtx.fillStyle = '#8080ff';
  dimpleCtx.fillRect(0, 0, 256, 128);
  for (let row = 0; row < 12; row++) {
    const y = (row + 0.5) * (128 / 12);
    const offset = (row % 2) * 8;
    for (let col = 0; col < 20; col++) {
      const x = (col * 13 + offset) % 256;
      const grad = dimpleCtx.createRadialGradient(x, y, 0.5, x, y, 4.4);
      grad.addColorStop(0, '#8080c0');
      grad.addColorStop(0.65, '#9292ff');
      grad.addColorStop(1, '#8080ff');
      dimpleCtx.fillStyle = grad;
      dimpleCtx.beginPath();
      dimpleCtx.arc(x, y, 4.4, 0, Math.PI * 2);
      dimpleCtx.fill();
    }
  }
  const dimpleNormal = registerTex(new THREE.CanvasTexture(dimpleCanvas), false, 1, 1);

  const ballMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.16,
    metalness: 0.02,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    normalMap: dimpleNormal,
    normalScale: new THREE.Vector2(0.42, 0.42),
  });

  // 6. Bark & foliage materials
  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x5c3e27,
    roughness: 0.94,
    metalness: 0.0,
  });
  const foliagePineMat = new THREE.MeshStandardMaterial({
    color: theme.foliageHex,
    roughness: 0.78,
    metalness: 0.02,
    flatShading: true,
  });
  const foliageOakMat = new THREE.MeshStandardMaterial({
    color: theme.foliageAltHex,
    roughness: 0.82,
    metalness: 0.02,
  });

  // 7. Cup, Flag & Bumper materials
  const cupInnerMat = new THREE.MeshStandardMaterial({
    color: 0x161915,
    roughness: 0.9,
    metalness: 0.1,
  });
  const cupRimMat = new THREE.MeshStandardMaterial({
    color: 0xf1f4ec,
    roughness: 0.25,
    metalness: 0.72,
  });

  const [flagCanvas, flagCtx] = makeCanvas(128, 80);
  flagCtx.fillStyle = theme.flagPrimary;
  flagCtx.fillRect(0, 0, 128, 80);
  flagCtx.fillStyle = theme.flagSecondary;
  flagCtx.fillRect(0, 26, 128, 28);
  const flagTex = registerTex(new THREE.CanvasTexture(flagCanvas), true, 1, 1);
  const flagClothMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    roughness: 0.65,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xf2c94c,
    roughness: 0.22,
    metalness: 0.85,
  });

  const bumperMat = new THREE.MeshStandardMaterial({
    color: 0xff6b35,
    roughness: 0.32,
    metalness: 0.18,
  });

  const groundSurroundMat = new THREE.MeshStandardMaterial({
    color: theme.groundHex,
    roughness: 0.95,
    metalness: 0.0,
  });

  materials.push(
    turfMat,
    rampTurfMat,
    sandMat,
    waterMat,
    railWoodMat,
    railTrimMat,
    supportWoodMat,
    stoneMat,
    ballMat,
    barkMat,
    foliagePineMat,
    foliageOakMat,
    cupInnerMat,
    cupRimMat,
    flagClothMat,
    poleMat,
    bumperMat,
    groundSurroundMat
  );

  return {
    turfMat,
    rampTurfMat,
    sandMat,
    waterMat,
    waterTexture,
    railWoodMat,
    railTrimMat,
    supportWoodMat,
    stoneMat,
    ballMat,
    barkMat,
    foliagePineMat,
    foliageOakMat,
    cupInnerMat,
    cupRimMat,
    flagClothMat,
    poleMat,
    bumperMat,
    groundSurroundMat,
    dispose: () => {
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
