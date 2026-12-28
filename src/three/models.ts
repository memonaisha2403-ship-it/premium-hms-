import * as THREE from 'three';
import { createBrushedMetalRoughnessTexture, createFloorGridTexture } from './uiTextures';

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function createPremiumLaptop(
  screenTexture: THREE.Texture,
  isSoftwareGl = false
): THREE.Group {
  const group = new THREE.Group();
  const roughMap = createBrushedMetalRoughnessTexture();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#16213d'),
    metalness: 0.9,
    roughness: 0.28,
    roughnessMap: roughMap,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#090f24'),
    metalness: 0.35,
    roughness: 0.55,
  });

  const rimGlowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#12D9FF'),
    emissive: new THREE.Color('#12D9FF'),
    emissiveIntensity: 1.0,
    roughness: 0.2,
    metalness: 0.5,
  });

  // 1. Chamfered aluminum unibody base
  const baseGeo = new THREE.ExtrudeGeometry(roundedRectShape(3.2, 2.15, 0.14), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  baseGeo.rotateX(Math.PI / 2);
  const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
  baseMesh.position.set(0, 0.02, 0);
  baseMesh.castShadow = !isSoftwareGl;
  baseMesh.receiveShadow = !isSoftwareGl;
  group.add(baseMesh);

  // Subtle cyan edge light along front chassis lip
  const frontLipGeo = new THREE.BoxGeometry(2.6, 0.014, 0.014);
  const frontLip = new THREE.Mesh(frontLipGeo, rimGlowMat);
  frontLip.position.set(0, -0.01, 1.08);
  group.add(frontLip);

  // 2. Recessed keyboard tray
  const trayGeo = new THREE.BoxGeometry(2.86, 0.016, 1.05);
  const tray = new THREE.Mesh(trayGeo, darkTrimMat);
  tray.position.set(0, 0.045, -0.25);
  group.add(tray);

  // Instanced keycaps (5 rows × 14 cols = 70 keys)
  const keyGeo = new THREE.BoxGeometry(0.16, 0.018, 0.14);
  const keyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#121a33'),
    metalness: 0.2,
    roughness: 0.6,
  });
  const rows = 5;
  const cols = 14;
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, rows * cols);
  const dummy = new THREE.Object3D();
  let ki = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dummy.position.set(-1.24 + c * 0.19, 0.06, -0.64 + r * 0.19);
      dummy.updateMatrix();
      keys.setMatrixAt(ki++, dummy.matrix);
    }
  }
  keys.instanceMatrix.needsUpdate = true;
  keys.computeBoundingSphere();
  group.add(keys);

  // 3. Glass trackpad
  const padGeo = new THREE.BoxGeometry(1.05, 0.01, 0.62);
  const padMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0f1a36'),
    metalness: 0.5,
    roughness: 0.18,
    clearcoat: 0.85,
  });
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.position.set(0, 0.046, 0.64);
  group.add(pad);

  // 4. Hinge cylinder
  const hingeGeo = new THREE.CylinderGeometry(0.045, 0.045, 2.35, 16);
  hingeGeo.rotateZ(Math.PI / 2);
  const hinge = new THREE.Mesh(hingeGeo, darkTrimMat);
  hinge.position.set(0, 0.06, -1.03);
  group.add(hinge);

  // 5. Lid assembly (pivoted at hinge)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.06, -1.03);
  lidGroup.rotation.x = -0.24; // ~14 deg open past 90°

  const lidGeo = new THREE.ExtrudeGeometry(roundedRectShape(3.2, 2.08, 0.12), {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  const lidMesh = new THREE.Mesh(lidGeo, bodyMat);
  lidMesh.position.set(0, 1.04, -0.04);
  lidMesh.castShadow = !isSoftwareGl;
  lidGroup.add(lidMesh);

  // Glossy glass bezel face
  const bezelGeo = new THREE.PlaneGeometry(3.08, 1.96);
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#04091a'),
    metalness: 0.1,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.position.set(0, 1.04, 0.025);
  lidGroup.add(bezel);

  // Luminous crisp dashboard display
  const screenGeo = new THREE.PlaneGeometry(2.94, 1.82);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.88,
    roughness: 0.12,
    metalness: 0.04,
  });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.name = 'laptop-screen';
  screen.position.set(0, 1.04, 0.029);
  lidGroup.add(screen);

  // Thin cyan illuminated perimeter around lid bezel
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.012, 0.012), rimGlowMat);
  topTrim.position.set(0, 2.02, 0.028);
  lidGroup.add(topTrim);

  // Subtle camera notch dot
  const camDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#12D9FF', emissive: '#12D9FF', emissiveIntensity: 1.2 })
  );
  camDot.position.set(0, 1.98, 0.032);
  lidGroup.add(camDot);

  group.add(lidGroup);
  return group;
}

export function createTabletDevice(screenTexture: THREE.Texture, isSoftwareGl = false): THREE.Group {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#192544'),
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.45,
  });
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.58, 2.12, 0.11), {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
  });
  const body = new THREE.Mesh(bodyGeo, frameMat);
  body.position.z = -0.022;
  body.castShadow = !isSoftwareGl;
  group.add(body);

  const screenGeo = new THREE.PlaneGeometry(1.44, 1.96);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.86,
    roughness: 0.1,
    metalness: 0.05,
  });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.z = 0.042;
  group.add(screen);

  const borderMat = new THREE.MeshBasicMaterial({
    color: '#12D9FF',
    transparent: true,
    opacity: 0.55,
  });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.6, 2.14, 0.06)), borderMat);
  group.add(edges);
  return group;
}

export function createSmartphoneDevice(screenTexture: THREE.Texture, isSoftwareGl = false): THREE.Group {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1c2a4d'),
    metalness: 0.95,
    roughness: 0.18,
    clearcoat: 0.7,
  });
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.76, 1.54, 0.12), {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
  });
  const body = new THREE.Mesh(bodyGeo, frameMat);
  body.position.z = -0.025;
  body.castShadow = !isSoftwareGl;
  group.add(body);

  const screenGeo = new THREE.PlaneGeometry(0.68, 1.42);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.9,
    roughness: 0.08,
    metalness: 0.05,
  });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.z = 0.042;
  group.add(screen);

  // Subtle dynamic island bar
  const notch = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.036, 0.01),
    new THREE.MeshStandardMaterial({ color: '#020612', roughness: 0.2, metalness: 0.5 })
  );
  notch.position.set(0, 0.63, 0.046);
  group.add(notch);

  return group;
}

export function createGlassPanel(
  texture: THREE.Texture,
  width = 1.42,
  height = 0.9,
  isSoftwareGl = false
): THREE.Group {
  const group = new THREE.Group();

  // Frosted glass slab backing
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#081740'),
    metalness: 0.1,
    roughness: 0.16,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    depthWrite: false,
  });
  const backGeo = new THREE.BoxGeometry(width, height, 0.028);
  const back = new THREE.Mesh(backGeo, glassMat);
  back.renderOrder = 2;
  group.add(back);

  // UI layer
  const uiMat = new THREE.MeshStandardMaterial({
    map: texture,
    emissive: new THREE.Color('#E8FCFF'),
    emissiveMap: texture,
    emissiveIntensity: 0.72,
    transparent: true,
    opacity: 0.96,
    roughness: 0.2,
    metalness: 0.02,
  });
  const uiPlane = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.06, height - 0.06), uiMat);
  uiPlane.position.z = 0.018;
  uiPlane.renderOrder = 3;
  group.add(uiPlane);

  // Thin cyan illuminated border
  const borderMat = new THREE.LineBasicMaterial({
    color: '#12D9FF',
    transparent: true,
    opacity: 0.72,
  });
  const border = new THREE.LineSegments(new THREE.EdgesGeometry(backGeo), borderMat);
  border.renderOrder = 4;
  group.add(border);

  return group;
}

export function createMicroscope(): THREE.Group {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({
    color: '#c9d6e8',
    metalness: 0.85,
    roughness: 0.25,
  });
  const body = new THREE.MeshStandardMaterial({
    color: '#10204a',
    metalness: 0.3,
    roughness: 0.45,
  });
  const accent = new THREE.MeshStandardMaterial({
    color: '#12D9FF',
    emissive: '#12D9FF',
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });

  // Base plate
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.8), body);
  base.position.y = 0.04;
  group.add(base);

  // Vertical pillar arm
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 0.14), metal);
  arm.position.set(0, 0.48, -0.26);
  arm.rotation.x = 0.12;
  group.add(arm);

  // Stage plate
  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.46), body);
  stage.position.set(0, 0.38, 0.04);
  group.add(stage);

  // Optical barrel & eyepiece
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.56, 16), metal);
  barrel.position.set(0, 0.82, 0.02);
  barrel.rotation.x = -0.32;
  group.add(barrel);

  // Objective nosepiece glow ring
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.12, 14), accent);
  lens.position.set(0, 0.52, 0.05);
  group.add(lens);

  // Focus knob
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 14), metal);
  knob.rotation.z = Math.PI / 2;
  knob.position.set(0, 0.34, -0.26);
  group.add(knob);

  return group;
}

export function createHospitalBed(): THREE.Group {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#9fb4cf',
    metalness: 0.78,
    roughness: 0.32,
  });
  const mattressMat = new THREE.MeshStandardMaterial({
    color: '#d8e6f3',
    metalness: 0.05,
    roughness: 0.78,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: '#12D9FF',
    emissive: '#12D9FF',
    emissiveIntensity: 0.5,
  });

  // Base chassis
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.62), frameMat);
  deck.position.y = 0.28;
  group.add(deck);

  // Mattress
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.56), mattressMat);
  mattress.position.y = 0.38;
  group.add(mattress);

  // Pillow
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.42), mattressMat);
  pillow.position.set(-0.38, 0.46, 0);
  group.add(pillow);

  // Headboard / footboard
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.64), frameMat);
  head.position.set(-0.59, 0.38, 0);
  group.add(head);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.64), frameMat);
  foot.position.set(0.59, 0.32, 0);
  group.add(foot);

  // Side accent rail
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.025), accentMat);
  rail.position.set(0, 0.5, 0.31);
  group.add(rail);

  // Legs
  [
    [-0.5, -0.25],
    [0.5, -0.25],
    [-0.5, 0.25],
    [0.5, 0.25],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 10), frameMat);
    leg.position.set(lx, 0.14, lz);
    group.add(leg);
  });

  return group;
}

export function createMedicinePack(): THREE.Group {
  const group = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#c9f3ff',
    metalness: 0.1,
    roughness: 0.12,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1,
  });
  const cap = new THREE.MeshStandardMaterial({
    color: '#12D9FF',
    emissive: '#12D9FF',
    emissiveIntensity: 0.4,
    metalness: 0.5,
    roughness: 0.25,
  });
  const boxMat = new THREE.MeshStandardMaterial({
    color: '#132450',
    metalness: 0.25,
    roughness: 0.45,
  });

  // Tray
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.54), boxMat);
  tray.position.y = 0.03;
  group.add(tray);

  [-0.24, 0, 0.24].forEach((x, i) => {
    const h = i === 1 ? 0.52 : 0.38;
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, h, 18), glass);
    bottle.position.set(x, h / 2 + 0.06, 0);
    group.add(bottle);

    const bottleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.09, 16), cap);
    bottleCap.position.set(x, h + 0.1, 0);
    group.add(bottleCap);
  });

  return group;
}

export function createAnalyticsSculpture(): THREE.Group {
  const group = new THREE.Group();
  const plinthMat = new THREE.MeshStandardMaterial({
    color: '#0e1d42',
    metalness: 0.75,
    roughness: 0.28,
  });
  const barMat = new THREE.MeshStandardMaterial({
    color: '#12D9FF',
    emissive: '#12D9FF',
    emissiveIntensity: 0.58,
    roughness: 0.2,
    metalness: 0.4,
  });
  const paleBarMat = new THREE.MeshStandardMaterial({
    color: '#E8FCFF',
    emissive: '#12D9FF',
    emissiveIntensity: 0.25,
    roughness: 0.18,
    metalness: 0.2,
  });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.42), plinthMat);
  plinth.position.y = 0.03;
  group.add(plinth);

  [0.24, 0.42, 0.34, 0.62, 0.52].forEach((h, i) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, h, 0.14),
      i % 2 === 1 ? paleBarMat : barMat
    );
    bar.position.set(-0.32 + i * 0.16, h / 2 + 0.06, 0);
    group.add(bar);
  });

  return group;
}

export function createTelemedicineCamera(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#18264d',
    metalness: 0.85,
    roughness: 0.25,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: '#12D9FF',
    emissive: '#00E5FF',
    emissiveIntensity: 0.9,
    roughness: 0.05,
    metalness: 0.2,
    clearcoat: 1,
  });

  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.05, 18), bodyMat);
  stand.position.y = 0.025;
  group.add(stand);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 12), bodyMat);
  neck.position.y = 0.17;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.26), bodyMat);
  head.position.y = 0.36;
  group.add(head);

  const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 20), lensMat);
  lensRing.rotation.x = Math.PI / 2;
  lensRing.position.set(0, 0.36, 0.14);
  group.add(lensRing);

  return group;
}

export function createFolderModule(accentColor = '#12D9FF'): THREE.Group {
  const group = new THREE.Group();
  const sheetMat = new THREE.MeshPhysicalMaterial({
    color: '#0e1d46',
    metalness: 0.3,
    roughness: 0.32,
    clearcoat: 0.5,
  });
  const cardMat = new THREE.MeshStandardMaterial({
    color: '#E8FCFF',
    emissive: accentColor,
    emissiveIntensity: 0.18,
    roughness: 0.3,
  });

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.82, 0.03), sheetMat);
  back.position.z = -0.04;
  group.add(back);

  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.025), cardMat);
  paper.position.set(0.02, 0.02, 0);
  paper.rotation.z = -0.04;
  group.add(paper);

  const front = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 0.03), sheetMat);
  front.position.set(0, -0.12, 0.05);
  group.add(front);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.035, 0.015),
    new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.75 })
  );
  stripe.position.set(-0.1, 0.02, 0.07);
  group.add(stripe);

  return group;
}

export function createCorridorEnvironment(
  scene: THREE.Scene,
  anisotropy: number,
  isSoftwareGl: boolean,
  particleCount = 180
): { particles: THREE.Points; disposables: THREE.Object3D[] } {
  const disposables: THREE.Object3D[] = [];

  scene.background = new THREE.Color('#020B2D');
  scene.fog = new THREE.FogExp2('#020B2D', 0.052);

  // Reflective tiled floor
  const floorTex = createFloorGridTexture(anisotropy);
  const floorGeo = new THREE.PlaneGeometry(32, 40);
  const floorMat = new THREE.MeshPhysicalMaterial({
    map: floorTex,
    color: new THREE.Color('#071742'),
    metalness: 0.72,
    roughness: 0.28,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -1.65, -4);
  floor.receiveShadow = !isSoftwareGl;
  scene.add(floor);
  disposables.push(floor);

  // Floor cyan guide rails
  const railMat = new THREE.MeshBasicMaterial({
    color: '#12D9FF',
    transparent: true,
    opacity: 0.55,
  });
  [-4.6, 4.6].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 34), railMat);
    rail.position.set(x, -1.635, -6);
    scene.add(rail);
    disposables.push(rail);
  });

  // Corridor structural glass arches / ribs (InstancedMesh)
  const archCount = 7;
  const ribGeo = new THREE.BoxGeometry(0.18, 6.8, 0.28);
  const ribMat = new THREE.MeshStandardMaterial({
    color: '#0e1d4a',
    metalness: 0.85,
    roughness: 0.26,
  });
  const ribs = new THREE.InstancedMesh(ribGeo, ribMat, archCount * 2);
  const lightStripGeo = new THREE.BoxGeometry(0.05, 5.4, 0.05);
  const lightStripMat = new THREE.MeshBasicMaterial({
    color: '#12D9FF',
    transparent: true,
    opacity: 0.5,
  });
  const lightStrips = new THREE.InstancedMesh(lightStripGeo, lightStripMat, archCount * 2);

  const beamGeo = new THREE.BoxGeometry(11.6, 0.14, 0.24);
  const beams = new THREE.InstancedMesh(beamGeo, ribMat, archCount);

  const dummy = new THREE.Object3D();
  let ri = 0;
  for (let i = 0; i < archCount; i++) {
    const z = 4 - i * 3.8;
    [-5.8, 5.8].forEach((side) => {
      dummy.position.set(side, 1.75, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      ribs.setMatrixAt(ri, dummy.matrix);

      dummy.position.set(side > 0 ? side - 0.12 : side + 0.12, 1.2, z);
      dummy.updateMatrix();
      lightStrips.setMatrixAt(ri, dummy.matrix);
      ri++;
    });

    dummy.position.set(0, 5.0, z);
    dummy.updateMatrix();
    beams.setMatrixAt(i, dummy.matrix);
  }
  ribs.instanceMatrix.needsUpdate = true;
  ribs.computeBoundingSphere();
  lightStrips.instanceMatrix.needsUpdate = true;
  lightStrips.computeBoundingSphere();
  beams.instanceMatrix.needsUpdate = true;
  beams.computeBoundingSphere();

  scene.add(ribs, lightStrips, beams);
  disposables.push(ribs, lightStrips, beams);

  // Subtle side frosted glass corridor walls
  const wallGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#091f52',
    metalness: 0.12,
    roughness: 0.18,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const wallGeo = new THREE.PlaneGeometry(34, 6.8);
  [-6.2, 6.2].forEach((x) => {
    const wall = new THREE.Mesh(wallGeo, wallGlassMat);
    wall.position.set(x, 1.75, -6);
    wall.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    scene.add(wall);
    disposables.push(wall);
  });

  // Fine drifting dust particles (subtle, atmospheric, never gaming-style)
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 1] = (Math.random() - 0.2) * 6;
    positions[i * 3 + 2] = (Math.random() - 0.7) * 16;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: '#7CEAFF',
    size: 0.036,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(pGeo, pMat);
  particles.frustumCulled = false;
  scene.add(particles);
  disposables.push(particles);

  return { particles, disposables };
}
