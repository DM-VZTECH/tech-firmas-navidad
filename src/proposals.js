import * as THREE from 'three';
import {
  TAU,
  clamp,
  lerp,
  smoothstep,
  easeInOutSine,
  windowPulse,
  windowRamp,
} from './math_ik.js';
import { TecitoRig } from './tecito_rig.js';
import {
  createChristmasTree,
  createGiftBox,
  createStarMesh,
  createSleighAndReindeer,
  createTechGiftDrone,
  createDetailedSnowman,
  createSnowHorizonHills,
  createOdooHolostation,
  createOdooCubeBadge,
  createSnowSystem,
} from './props_3d.js';

export const PROPOSAL_CONFIGS = {
  1: {
    id: 1,
    slug: 'propuesta_1_tecito_regalos',
    title: 'Propuesta 1 · Entrega Adorable de Regalos',
    subtitle: 'Tecito camina, entrega regalos al árbol y saluda junto al dron navideño TECH',
    footerBrand: 'TECH',
    footerTag: 'TECHNOLOGY FOR ALL',
    bgGradient: 'linear-gradient(180deg, #ffffff 0%, #f5faf7 72%, #e9f4ee 100%)',
    bottomWaveFill: '#18221e',
    bottomAccent: '#65bb36',
    pillBg: '#c81624',
    pillText: '#ffffff',
    sparkColor: '#65bb36',
    sparkColor2: '#c81624',
    greetingColor: '#1a2420',
    subGreetingColor: '#33453d',
  },
  2: {
    id: 2,
    slug: 'propuesta_2_codigo_odoo',
    title: 'Propuesta 2 · Código, IA & Odoo Navidad',
    subtitle: 'Tecito programa módulos Odoo 19 conectados por vectores al árbol de cristal',
    footerBrand: 'TECH',
    footerTag: 'ODOO · IA · DEV',
    bgGradient: 'linear-gradient(180deg, #f9fcfa 0%, #eef6f2 72%, #e3f0ea 100%)',
    bottomWaveFill: '#131d19',
    bottomAccent: '#38bdf8',
    pillBg: '#65bb36',
    pillText: '#0b190c',
    sparkColor: '#65bb36',
    sparkColor2: '#0ea5e9',
    greetingColor: '#132019',
    subGreetingColor: '#2b4236',
  },
  3: {
    id: 3,
    slug: 'propuesta_3_magia_navidad',
    title: 'Propuesta 3 · Nochebuena Mágica TECH',
    subtitle: 'Tecito con bufanda enciende el árbol nevado con destellos mientras vuela el trineo',
    footerBrand: 'TECH',
    footerTag: 'FELICES FIESTAS 2027',
    bgGradient: 'linear-gradient(180deg, #ffffff 0%, #f7f9f7 72%, #edf2ee 100%)',
    bottomWaveFill: '#12261c',
    bottomAccent: '#c81624',
    pillBg: '#14532d',
    pillText: '#ffffff',
    sparkColor: '#c81624',
    sparkColor2: '#65bb36',
    greetingColor: '#17261d',
    subGreetingColor: '#364d3f',
  },
};

function setupLights(scene, proposalId) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8e8dd, 1.42);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfffcf5, 2.25);
  key.position.set(8, 16, 18);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 256);
  key.shadow.camera.left = -22;
  key.shadow.camera.right = 32;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -4;
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 45;
  key.shadow.bias = -0.0008;
  scene.add(key);

  const rim = new THREE.DirectionalLight(
    proposalId === 2 ? 0x7dd3fc : 0x86efac,
    0.95
  );
  rim.position.set(-14, 8, -10);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xe0f2fe, 0.60);
  fill.position.set(0, -4, 14);
  scene.add(fill);
}

function createFloorShadowCatcher(yFloor) {
  const geo = new THREE.PlaneGeometry(72, 12);
  const mat = new THREE.ShadowMaterial({ opacity: 0.16 });
  const plane = new THREE.Mesh(geo, mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(4, yFloor, 0);
  plane.receiveShadow = true;
  return plane;
}

function createSparklePool(count = 16, colors = [0x65bb36, 0xc81624, 0xffffff]) {
  const group = new THREE.Group();
  const items = [];
  for (let i = 0; i < count; i++) {
    const col = colors[i % colors.length];
    const star = createStarMesh(0.125, col, col);
    star.material = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0,
    });
    group.add(star);
    const a = (i / count) * TAU;
    items.push({
      mesh: star,
      dirX: Math.cos(a) * (0.9 + (i % 3) * 0.45),
      dirY: 0.65 + Math.abs(Math.sin(a)) * 1.35,
      dirZ: Math.sin(a * 2) * 0.4,
    });
  }
  return {
    group,
    update(origin, progress) {
      const active = progress > 0.01 && progress < 0.99;
      group.visible = active;
      if (!active) return;
      const alpha = Math.sin(Math.PI * progress);
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        it.mesh.position.set(
          origin.x + it.dirX * progress * 2.1,
          origin.y + it.dirY * progress * 1.75 - progress * progress * 0.95,
          origin.z + it.dirZ * progress
        );
        it.mesh.rotation.z = progress * Math.PI * 2 + i;
        it.mesh.scale.setScalar(alpha * (0.8 + (i % 2) * 0.35));
        it.mesh.material.opacity = alpha;
      }
    },
  };
}

/**
 * PROPOSAL 1: Tecito Adorable Dando Regalos (NO boat, NO yellow — pure TECH + Christmas!)
 */
function buildProposal1(scene) {
  const yFloor = -1.52;
  scene.add(createFloorShadowCatcher(yFloor));
  scene.add(createSnowHorizonHills(0xe8f3ec));

  const snow = createSnowSystem({
    count: 66,
    xRange: [-22, 31],
    yRange: [-1.45, 2.75],
    color: 0xcbe3f5,
    size: 0.075,
  });
  scene.add(snow.group);

  // Lush Snow-Dusted Christmas Tree on far right
  const tree = createChristmasTree({ style: 'lush', height: 3.72 });
  tree.group.position.set(26.6, yFloor, -0.35);
  scene.add(tree.group);

  // Extra luxury gift stacks (Crimson & Snow-White & TECH Green) bridging mid-right stage
  const gStack1 = createGiftBox({ boxColor: 0xc81624, ribbonColor: 0xf8fafc, size: 0.56 });
  gStack1.position.set(19.8, yFloor, -0.28);
  gStack1.rotation.y = -0.24;
  scene.add(gStack1);

  const gStack2 = createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0x65bb36, size: 0.42 });
  gStack2.position.set(20.6, yFloor, 0.22);
  gStack2.rotation.y = 0.32;
  scene.add(gStack2);

  // Small cozy mini gift left near Tecito's starting zone so left-mid isn't empty
  const gStart = createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xc81624, size: 0.44 });
  gStart.position.set(-1.5, yFloor, -0.45);
  gStart.rotation.y = 0.28;
  scene.add(gStart);

  // Cute TECH Holiday Gift-Delivery Drone hovering gracefully in upper sky!
  const drone = createTechGiftDrone();
  scene.add(drone.group);

  // Tecito Hero Rig
  const tecito = new TecitoRig({ enableScarf: false, scale: 0.88 });
  tecito.root.position.set(-7.0, yFloor, 0.28);
  scene.add(tecito.root);

  // Carried gifts (TECH green + Crimson red with crisp white ribbons!)
  const carriedGiftBottom = createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xf8fafc, size: 0.54 });
  const carriedGiftTop = createGiftBox({ boxColor: 0xc81624, ribbonColor: 0xf8fafc, size: 0.46 });
  scene.add(carriedGiftBottom);
  scene.add(carriedGiftTop);

  const sparks = createSparklePool(18, [0x65bb36, 0xc81624, 0xfff3c4]);
  scene.add(sparks.group);

  const getBlink = (t) => windowPulse(t, 0.21, 0.25) + windowPulse(t, 0.86, 0.90);

  return {
    update(t) {
      snow.update(t);
      tree.updateLights(t, 1.0);
      drone.animate(t);

      // TECH Gift Drone glides gracefully across open mid-right sky
      const droneU = (t + 0.32) % 1;
      const dx = lerp(-1.2, 22.0, droneU);
      const dy = 1.48 + Math.sin(droneU * TAU * 2) * 0.22;
      drone.group.position.set(dx, dy, -0.95);
      drone.group.rotation.z = -0.08 + Math.cos(droneU * TAU * 2) * 0.06;
      const dVis = smoothstep(Math.min(droneU / 0.08, (1 - droneU) / 0.08));
      drone.group.scale.setScalar(1.12 * dVis);

      // Tecito choreography: walk -> toss gift -> wink & wave -> skip back
      let posX = -7.0;
      let yaw = 0.42;
      let walkPhase = 0;
      let walkAmp = 0;
      let hopY = 0;
      let squashY = 1.0;

      if (t < 0.34) {
        const u = easeInOutSine(t / 0.34);
        posX = lerp(-7.0, 10.6, u);
        yaw = lerp(0.42, 0.52, u);
        walkPhase = (t / 0.34) * TAU * 4;
        walkAmp = Math.sin(Math.PI * (t / 0.34)) * 0.95;
      } else if (t < 0.56) {
        const u = (t - 0.34) / 0.22;
        posX = 10.6;
        yaw = lerp(0.52, 0.58, Math.sin(Math.PI * Math.min(1, u * 1.4)));
        hopY = Math.sin(Math.PI * clamp(u / 0.55, 0, 1)) * 0.36;
        squashY = 1.0 + Math.sin(Math.PI * u) * 0.045;
      } else if (t < 0.76) {
        const u = (t - 0.56) / 0.20;
        posX = 10.6;
        yaw = lerp(0.58, 0.10, smoothstep(Math.min(1, u * 2.2)));
        hopY = Math.abs(Math.sin(u * Math.PI * 2)) * 0.13;
      } else {
        const u = easeInOutSine((t - 0.76) / 0.24);
        posX = lerp(10.6, -7.0, u);
        yaw = u < 0.20
          ? lerp(0.10, -0.44, u / 0.20)
          : u > 0.80
          ? lerp(-0.44, 0.42, (u - 0.80) / 0.20)
          : -0.44;
        walkPhase = ((t - 0.76) / 0.24) * TAU * 4;
        walkAmp = Math.sin(Math.PI * ((t - 0.76) / 0.24)) * 0.95;
      }

      const stride = Math.sin(walkPhase) * walkAmp;
      const bounce = Math.abs(Math.cos(walkPhase)) * 0.09 * walkAmp;

      tecito.root.position.set(posX, yFloor + hopY + bounce, 0.28);
      tecito.root.rotation.y = yaw;

      let faceMode = 'happy';
      if (t >= 0.58 && t <= 0.74) faceMode = 'wink';
      tecito.setFace({
        mode: faceMode,
        lookX: t >= 0.56 && t <= 0.78 ? 0 : 0.28,
        lookY: t >= 0.38 && t <= 0.56 ? 0.22 : 0,
        blink: faceMode === 'wink' ? 0 : getBlink(t),
        scanPhase: t * 2,
      });

      tecito.setLowerBodyPose({
        leftHipX: stride * 0.62,
        leftKneeX: Math.max(0, -stride) * 0.55,
        rightHipX: -stride * 0.62,
        rightKneeX: Math.max(0, stride) * 0.55,
        pelvisY: 1.05 - bounce * 0.22,
        squashY: squashY - bounce * 0.16,
        spinePitch: walkAmp * 0.08 + (t >= 0.36 && t <= 0.52 ? 0.12 : 0),
        headPitch: -bounce * 0.18,
        headRoll: Math.sin(t * TAU * 2) * 0.055,
        hatBounce: bounce * 2.0 + hopY * 1.1,
        hatLagX: -walkAmp * 0.38,
      });

      const holdLeft = new THREE.Vector3(-0.35, 0.33, 0.68);

      if (t < 0.36) {
        const sway = Math.sin(walkPhase) * 0.04 * walkAmp;
        tecito.setArmTarget('left', new THREE.Vector3(-0.34, 0.32 + sway, 0.68), new THREE.Vector3(-0.8, 0.1, -0.5), 0.5, 0.3);
        tecito.setArmTarget('right', new THREE.Vector3(0.34, 0.34 - sway, 0.68), new THREE.Vector3(0.8, 0.1, -0.5), 0.5, -0.3);
      } else if (t < 0.56) {
        const push = Math.sin(Math.PI * clamp((t - 0.36) / 0.16, 0, 1));
        tecito.setArmTarget(
          'left',
          new THREE.Vector3(-0.34, 0.38 + push * 0.32, 0.68 + push * 0.26),
          new THREE.Vector3(-0.7, 0.2, -0.6),
          lerp(0.5, 0.15, push),
          0.2
        );
        tecito.setArmTarget(
          'right',
          new THREE.Vector3(0.34, 0.42 + push * 0.38, 0.68 + push * 0.28),
          new THREE.Vector3(0.7, 0.2, -0.6),
          lerp(0.5, 0.1, push),
          -0.2
        );
      } else if (t < 0.78) {
        const wu = (t - 0.56) / 0.22;
        const fade = Math.sin(Math.PI * wu);
        const waveX = 1.05 + Math.sin(wu * TAU * 2.5) * 0.20 * fade;
        const waveY = lerp(0.45, 1.08, fade) + Math.cos(wu * TAU * 2.5) * 0.09 * fade;
        tecito.setArmTarget('left', holdLeft, new THREE.Vector3(-0.8, 0.1, -0.5), 0.5, 0.3);
        tecito.setArmTarget(
          'right',
          new THREE.Vector3(waveX, waveY, 0.42),
          new THREE.Vector3(0.75, -0.45, -0.45),
          0.1,
          -0.25
        );
      } else {
        const sway = Math.sin(walkPhase) * 0.04 * walkAmp;
        tecito.setArmTarget('left', new THREE.Vector3(-0.34, 0.32 + sway, 0.68), new THREE.Vector3(-0.8, 0.1, -0.5), 0.5, 0.3);
        tecito.setArmTarget('right', new THREE.Vector3(0.34, 0.34 - sway, 0.68), new THREE.Vector3(0.8, 0.1, -0.5), 0.5, -0.3);
      }

      tecito.root.updateMatrixWorld(true);
      const localCarry = new THREE.Vector3(0, 1.24, 0.72);
      const worldCarry = localCarry.clone().applyMatrix4(tecito.root.matrixWorld);
      carriedGiftBottom.position.copy(worldCarry);
      carriedGiftBottom.rotation.y = tecito.root.rotation.y;
      carriedGiftBottom.scale.setScalar(0.92);

      if (t < 0.40) {
        carriedGiftTop.position.set(worldCarry.x, worldCarry.y + 0.48, worldCarry.z);
        carriedGiftTop.rotation.set(0, tecito.root.rotation.y + 0.15, 0);
        carriedGiftTop.scale.setScalar(0.92);
      } else if (t < 0.56) {
        const arc = (t - 0.40) / 0.16;
        const startP = new THREE.Vector3(worldCarry.x, worldCarry.y + 0.48, worldCarry.z);
        const endP = new THREE.Vector3(23.2, yFloor, 0.25);
        carriedGiftTop.position.lerpVectors(startP, endP, arc);
        carriedGiftTop.position.y += Math.sin(Math.PI * arc) * 1.45;
        carriedGiftTop.rotation.set(arc * 0.25, tecito.root.rotation.y + arc * Math.PI, 0);
        carriedGiftTop.scale.setScalar(0.92);
      } else if (t < 0.88) {
        const pop = smoothstep(clamp((t - 0.56) / 0.06, 0, 1));
        const fade = t > 0.78 ? 1 - smoothstep((t - 0.78) / 0.10) : 1;
        carriedGiftTop.position.set(23.2, yFloor + Math.sin(pop * Math.PI) * 0.08, 0.25);
        carriedGiftTop.rotation.set(0, 0.3, 0);
        carriedGiftTop.scale.setScalar(0.92 * fade);
      } else {
        const appear = smoothstep((t - 0.88) / 0.10);
        carriedGiftTop.position.set(worldCarry.x, worldCarry.y + 0.48, worldCarry.z);
        carriedGiftTop.rotation.set(0, tecito.root.rotation.y + 0.15, 0);
        carriedGiftTop.scale.setScalar(0.92 * appear);
      }

      const sparkProg = clamp((t - 0.54) / 0.22, 0, 1);
      sparks.update(new THREE.Vector3(23.2, yFloor + 0.35, 0.35), sparkProg);
    },
  };
}

/**
 * PROPOSAL 2: Código & Odoo Navidad (TECH Green + Ice Cyan + Odoo Plum + Glass Tree)
 */
function buildProposal2(scene) {
  const yFloor = -1.52;
  scene.add(createFloorShadowCatcher(yFloor));
  scene.add(createSnowHorizonHills(0xe2f0e8));

  const snow = createSnowSystem({
    count: 54,
    xRange: [-22, 31],
    yRange: [-1.45, 2.75],
    color: 0x86efac,
    size: 0.072,
    isHexCrystal: true,
  });
  scene.add(snow.group);

  const tecito = new TecitoRig({ enableScarf: false, scale: 0.88 });
  tecito.root.position.set(-6.4, yFloor, 0.22);
  tecito.root.rotation.y = 0.52;
  scene.add(tecito.root);

  const holo = createOdooHolostation();
  holo.group.position.set(-1.3, yFloor, 0.35);
  holo.group.scale.setScalar(1.14);
  scene.add(holo.group);

  // TECH Green + Ice Cyan fiber splines (NO yellow!)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, -0.20, 0.35),
    new THREE.Vector3(6.6, 0.92, 0.18),
    new THREE.Vector3(13.6, -0.40, 0.10),
    new THREE.Vector3(20.2, 0.82, -0.10),
    new THREE.Vector3(25.2, 0.30, -0.20),
  ]);

  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 84, 0.055, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0x1ea338,
      emissive: new THREE.Color(0x65bb36),
      emissiveIntensity: 0.72,
      roughness: 0.25,
      transparent: true,
      opacity: 0.84,
    })
  );
  scene.add(tube);

  const curve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, -0.45, 0.25),
    new THREE.Vector3(7.0, -0.78, 0.05),
    new THREE.Vector3(14.0, 0.90, -0.05),
    new THREE.Vector3(20.6, -0.52, -0.15),
    new THREE.Vector3(25.2, 0.62, -0.20),
  ]);
  const tube2 = new THREE.Mesh(
    new THREE.TubeGeometry(curve2, 84, 0.042, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.76,
    })
  );
  scene.add(tube2);

  // Glowing data packets traveling along both splines
  const packets = [];
  for (let i = 0; i < 8; i++) {
    const useC1 = i % 2 === 0;
    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshBasicMaterial({ color: useC1 ? 0x65bb36 : 0x38bdf8 })
    );
    scene.add(pkt);
    packets.push({ mesh: pkt, curve: useC1 ? curve : curve2, offset: i * 0.125 });
  }

  const odooBadges = [
    { mesh: createOdooCubeBadge('CRM', '#017E84'), offset: 0.02, curve: curve },
    { mesh: createOdooCubeBadge('IA', '#54AD22'), offset: 0.35, curve: curve2 },
    { mesh: createOdooCubeBadge('ERP', '#714B67'), offset: 0.68, curve: curve },
  ];
  for (const b of odooBadges) {
    scene.add(b.mesh);
  }

  // Sleek Emerald Glass + Circuit Vector Christmas Tree on right!
  const digitalTree = new THREE.Group();
  digitalTree.position.set(26.4, yFloor, -0.25);
  scene.add(digitalTree);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x15803d,
    emissive: new THREE.Color(0x0f4d28),
    emissiveIntensity: 0.32,
    roughness: 0.15,
    metalness: 0.12,
    transparent: true,
    opacity: 0.62,
    clearcoat: 0.9,
  });

  for (const gt of [
    { r: 1.25, h: 1.15, y: 0.85 },
    { r: 0.95, h: 1.05, y: 1.60 },
    { r: 0.65, h: 0.95, y: 2.30 },
    { r: 0.38, h: 0.78, y: 2.95 },
  ]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(gt.r, gt.h, 8), glassMat);
    cone.position.y = gt.y;
    digitalTree.add(cone);
  }

  const nodePositions = [];
  const treeLayers = [
    { y: 0.45, r: 1.28, n: 6 },
    { y: 1.22, r: 0.98, n: 5 },
    { y: 1.98, r: 0.68, n: 4 },
    { y: 2.68, r: 0.38, n: 3 },
    { y: 3.28, r: 0.0, n: 1 },
  ];
  const nodeColors = [0x65bb36, 0x38bdf8, 0xc81624, 0xffffff];
  const treeNodes = [];

  treeLayers.forEach((layer, li) => {
    for (let k = 0; k < layer.n; k++) {
      const a = (k / Math.max(1, layer.n)) * TAU + li * 0.4;
      const p = new THREE.Vector3(
        Math.cos(a) * layer.r,
        layer.y,
        Math.sin(a) * layer.r * 0.7
      );
      nodePositions.push({ p, li });
      const col = nodeColors[(li + k) % nodeColors.length];
      const nMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.85,
        roughness: 0.2,
      });
      const nMesh = new THREE.Mesh(
        li === 4 ? new THREE.OctahedronGeometry(0.15, 0) : new THREE.SphereGeometry(0.12, 12, 10),
        nMat
      );
      nMesh.position.copy(p);
      digitalTree.add(nMesh);
      treeNodes.push({ mesh: nMesh, mat: nMat, li, phase: k * 0.8 + li });
    }
  });

  const edgePts = [];
  for (let i = 0; i < nodePositions.length; i++) {
    for (let j = i + 1; j < nodePositions.length; j++) {
      const d = nodePositions[i].p.distanceTo(nodePositions[j].p);
      if (d < 1.38) {
        edgePts.push(nodePositions[i].p, nodePositions[j].p);
      }
    }
  }
  const edgeGeo = new THREE.BufferGeometry().setFromPoints(edgePts);
  const edgeLine = new THREE.LineSegments(
    edgeGeo,
    new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.9 })
  );
  digitalTree.add(edgeLine);

  const treeStar = createStarMesh(0.30, 0xe0f2fe, 0x7dd3fc);
  treeStar.position.y = 3.55;
  digitalTree.add(treeStar);

  const dg1 = createGiftBox({ boxColor: 0x017e84, ribbonColor: 0xf8fafc, size: 0.46 });
  dg1.position.set(-0.95, 0, 0.35);
  digitalTree.add(dg1);
  const dg2 = createGiftBox({ boxColor: 0x714b67, ribbonColor: 0x65bb36, size: 0.42 });
  dg2.position.set(0.85, 0, 0.35);
  digitalTree.add(dg2);

  return {
    update(t) {
      snow.update(t);
      holo.drawCodeScreen(t);
      holo.kbGroup.position.y = 0.86 + Math.sin(t * TAU * 2) * 0.03;

      for (const pk of packets) {
        const u = (t * 2 + pk.offset) % 1;
        pk.mesh.position.copy(pk.curve.getPointAt(u));
        const vis = smoothstep(Math.min(u / 0.08, (1 - u) / 0.08));
        pk.mesh.scale.setScalar(vis);
      }

      for (const b of odooBadges) {
        const u = (t + b.offset) % 1;
        b.mesh.position.copy(b.curve.getPointAt(u));
        b.mesh.rotation.y = Math.sin(u * TAU * 2) * 0.32;
        b.mesh.rotation.z = Math.cos(u * TAU * 2) * 0.12;
        const fadeScale = smoothstep(Math.min(u / 0.08, (1 - u) / 0.08));
        b.mesh.scale.setScalar(1.18 * fadeScale);
      }

      digitalTree.rotation.y = Math.sin(t * TAU) * 0.25;
      const buildDone = windowRamp(t, 0.48, 0.65) * (1 - windowRamp(t, 0.88, 1.0));
      treeStar.rotation.y = t * TAU;
      treeStar.material.emissiveIntensity = 0.55 + buildDone * 0.95;
      treeStar.scale.setScalar(0.9 + buildDone * 0.22);

      for (const n of treeNodes) {
        const pulse = 0.55 + 0.45 * Math.sin(TAU * 4 * t + n.phase);
        n.mat.emissiveIntensity = 0.4 + (0.65 + buildDone * 0.7) * pulse;
      }

      const celebrate = windowRamp(t, 0.54, 0.64) * (1 - windowRamp(t, 0.82, 0.96));
      const yaw = lerp(0.55, 0.10, celebrate);
      const hop = celebrate * Math.abs(Math.sin(t * TAU * 4)) * 0.18;

      tecito.root.position.set(-6.4, yFloor + hop, 0.22);
      tecito.root.rotation.y = yaw;

      const isStars = t > 0.58 && t < 0.85;
      tecito.setFace({
        mode: isStars ? 'stars' : 'focus',
        lookX: isStars ? 0 : 0.32,
        lookY: isStars ? 0.1 : -0.1,
        blink: windowPulse(t, 0.26, 0.30),
        scanPhase: t * 3,
      });

      const typeFast = Math.sin(t * TAU * 10);
      const typeAlt = Math.cos(t * TAU * 10);

      tecito.setLowerBodyPose({
        pelvisY: 1.05,
        squashY: 1.0 - Math.abs(typeFast) * 0.015 * (1 - celebrate) + celebrate * 0.025,
        spinePitch: lerp(0.14, -0.04, celebrate),
        headPitch: lerp(-0.08 + Math.sin(t * TAU * 4) * 0.04, 0.05, celebrate),
        headYaw: lerp(0.16, 0, celebrate),
        headRoll: Math.sin(t * TAU * 2) * 0.055,
        hatBounce: celebrate * 0.65 + Math.sin(t * TAU * 4) * 0.15,
      });

      const typeLeft = new THREE.Vector3(-0.34, 0.24 + Math.max(0, typeFast) * 0.14, 0.72);
      const typeRight = new THREE.Vector3(0.38, 0.24 + Math.max(0, typeAlt) * 0.14, 0.72);

      const cheerLeft = new THREE.Vector3(-1.14, 1.02 + Math.sin(t * TAU * 6) * 0.08, 0.42);
      const cheerRight = new THREE.Vector3(1.14, 1.06 + Math.cos(t * TAU * 6) * 0.08, 0.42);

      tecito.setArmTarget(
        'left',
        typeLeft.clone().lerp(cheerLeft, celebrate),
        new THREE.Vector3(-0.78, 0.15 - celebrate * 0.55, -0.55),
        lerp(0.45, 0.15, celebrate),
        0.2
      );
      tecito.setArmTarget(
        'right',
        typeRight.clone().lerp(cheerRight, celebrate),
        new THREE.Vector3(0.78, 0.15 - celebrate * 0.55, -0.55),
        lerp(0.45, 0.15, celebrate),
        -0.2
      );
    },
  };
}

/**
 * PROPOSAL 3: Nochebuena Mágica TECH (Pure Luxury Christmas — Lush Tree, Snowman, Scarf & Sleigh)
 */
function buildProposal3(scene) {
  const yFloor = -1.52;
  scene.add(createFloorShadowCatcher(yFloor));
  scene.add(createSnowHorizonHills(0xeaf0ec));

  const snow = createSnowSystem({
    count: 72,
    xRange: [-22, 31],
    yRange: [-1.45, 2.75],
    color: 0xdbeafe,
    size: 0.078,
  });
  scene.add(snow.group);

  // Lush Snow-Dusted Ornate Christmas Tree on right
  const tree = createChristmasTree({ style: 'lush', height: 3.74 });
  tree.group.position.set(26.5, yFloor, -0.25);
  scene.add(tree.group);

  // Festive crimson, snow-white & TECH green gifts (NO yellow boxes!)
  const gA = createGiftBox({ boxColor: 0xc41624, ribbonColor: 0xf8fafc, size: 0.56 });
  gA.position.set(4.6, yFloor, -0.35);
  gA.rotation.y = 0.22;
  scene.add(gA);
  const gB = createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0x65bb36, size: 0.44 });
  gB.position.set(5.5, yFloor, 0.15);
  gB.rotation.y = -0.32;
  scene.add(gB);
  const gC = createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xc41624, size: 0.48 });
  gC.position.set(18.6, yFloor, -0.25);
  gC.rotation.y = 0.18;
  scene.add(gC);

  // Detailed 3D Snowman with coal eyes, carrot nose, scarf & twig arms!
  const snowman = createDetailedSnowman();
  snowman.position.set(12.8, yFloor, -0.45);
  scene.add(snowman);

  // Refined Crimson & Silver Sleigh + Reindeer
  const sleigh = createSleighAndReindeer();
  scene.add(sleigh.group);

  // Tecito wearing festive animated red/white Christmas scarf
  const tecito = new TecitoRig({ enableScarf: true, scale: 0.88 });
  tecito.root.position.set(-6.0, yFloor, 0.25);
  scene.add(tecito.root);

  // Magic Star Wand pointing clearly OUTWARD to viewer's right
  const wandGroup = new THREE.Group();
  wandGroup.position.set(0.06, -0.14, 0.05);
  wandGroup.rotation.z = 1.38;
  wandGroup.rotation.x = 0.22;
  const wandStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.028, 0.88, 10),
    new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.5 })
  );
  wandStick.position.y = -0.38;
  wandGroup.add(wandStick);
  const wandStar = createStarMesh(0.25, 0xfff8dc, 0xfde68a);
  wandStar.position.y = -0.84;
  wandGroup.add(wandStar);
  tecito.handAttach.add(wandGroup);

  // Sweeping Emerald + Crimson + Ice-White holiday star stream (soars cleanly above snowman!)
  const magicCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.3, 0.35, 0.55),
    new THREE.Vector3(3.8, 1.38, 0.35),
    new THREE.Vector3(12.6, 1.32, 0.20),
    new THREE.Vector3(19.5, 0.85, 0.05),
    new THREE.Vector3(26.5, 1.98, -0.10),
  ]);

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0x65bb36,
    emissive: new THREE.Color(0x86efac),
    emissiveIntensity: 0.78,
    transparent: true,
    opacity: 0.32,
  });
  const ribbonTube = new THREE.Mesh(
    new THREE.TubeGeometry(magicCurve, 90, 0.042, 8, false),
    ribbonMat
  );
  scene.add(ribbonTube);

  const magicBeads = [];
  const beadColors = [0x65bb36, 0xe11d48, 0xfff8dc];
  for (let i = 0; i < 24; i++) {
    const col = beadColors[i % beadColors.length];
    const starBead = createStarMesh(0.115, col, col);
    starBead.material = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0,
    });
    scene.add(starBead);
    magicBeads.push({ mesh: starBead, mat: starBead.material, idx: i });
  }

  const treeBurst = createSparklePool(20, [0xfff8dc, 0x65bb36, 0xe11d48]);
  scene.add(treeBurst.group);

  return {
    update(t) {
      snow.update(t);
      sleigh.animate(t);
      tecito.updateScarf(t, 1.35);

      snowman.rotation.z = Math.sin(t * TAU * 2) * 0.045;
      snowman.rotation.y = -0.18 + Math.sin(t * TAU) * 0.15;

      const su = t;
      const sx = lerp(-1.2, 22.8, su);
      const sy = 1.54 + Math.sin(su * TAU * 1.2) * 0.22;
      sleigh.group.position.set(sx, sy, -1.25);
      sleigh.group.rotation.z = Math.cos(su * TAU * 1.2) * 0.05;
      const sVis = smoothstep(Math.min(su / 0.14, (1 - su) / 0.14));
      sleigh.group.scale.setScalar(0.96 * sVis);

      const castPhase = windowPulse(t, 0.02, 0.46);
      const wavePhase = windowPulse(t, 0.50, 0.88);
      const yaw = lerp(0.42, 0.08, wavePhase);

      tecito.root.position.set(
        -6.0,
        yFloor + Math.sin(t * TAU * 2) * 0.055,
        0.25
      );
      tecito.root.rotation.y = yaw;

      tecito.setFace({
        mode: t > 0.56 && t < 0.72 ? 'stars' : 'happy',
        lookX: lerp(0.28, 0.0, wavePhase),
        lookY: castPhase * 0.18,
        blink: windowPulse(t, 0.34, 0.38) + windowPulse(t, 0.86, 0.90),
        scanPhase: t * 2.5,
      });

      tecito.setLowerBodyPose({
        pelvisY: 1.05,
        squashY: 1.0 + Math.sin(t * TAU * 2) * 0.02,
        spinePitch: -0.04 * castPhase,
        spineRoll: Math.sin(t * TAU) * 0.045,
        headRoll: Math.sin(t * TAU * 2) * 0.06,
        hatBounce: Math.sin(t * TAU * 2) * 0.24,
      });

      const rCastX = 1.05 + Math.sin(t * TAU * 1.5) * 0.16;
      const rCastY = 0.46 + castPhase * 0.34 + wavePhase * 0.22 + Math.cos(t * TAU * 3) * 0.06 * wavePhase;
      tecito.setArmTarget(
        'right',
        new THREE.Vector3(rCastX, rCastY, 0.50),
        new THREE.Vector3(0.75, -0.35, -0.55),
        0.65,
        -0.15
      );

      const lWave = wavePhase * Math.sin(t * TAU * 2) * 0.12;
      tecito.setArmTarget(
        'left',
        new THREE.Vector3(-0.84, 0.28 + wavePhase * 0.28 + lWave, 0.30),
        new THREE.Vector3(-0.7, 0.1, -0.6),
        0.2,
        0.2
      );

      ribbonMat.opacity = 0.18 + 0.52 * windowPulse(t, 0.08, 0.65);

      const streamHead = clamp((t - 0.04) / 0.46, 0, 1.35);
      for (let i = 0; i < magicBeads.length; i++) {
        const b = magicBeads[i];
        const lag = i * 0.026;
        const u = streamHead - lag;
        if (u > 0 && u < 1) {
          const pt = magicCurve.getPointAt(u);
          b.mesh.position.copy(pt);
          b.mesh.position.y += Math.sin(u * 18 + i) * 0.10;
          b.mesh.position.z += Math.cos(u * 14 + i) * 0.10;
          b.mesh.rotation.z = t * TAU * 2 + i;
          const alpha = Math.sin(Math.PI * u) * (1 - clamp((t - 0.54) / 0.18, 0, 1));
          b.mat.opacity = alpha * 0.95;
          b.mesh.scale.setScalar(0.75 + 0.65 * alpha);
        } else {
          b.mat.opacity = 0;
        }
      }

      const cascade =
        t < 0.28
          ? 0.28
          : t < 0.55
          ? lerp(0.28, 1.0, smoothstep((t - 0.28) / 0.27))
          : t < 0.88
          ? 1.0
          : lerp(1.0, 0.28, smoothstep((t - 0.88) / 0.12));

      tree.updateLights(t, cascade);
      treeBurst.update(new THREE.Vector3(26.5, 1.98, -0.15), clamp((t - 0.48) / 0.24, 0, 1));
    },
  };
}

export function createProposalScene(proposalId) {
  const scene = new THREE.Scene();
  setupLights(scene, proposalId);

  const camera = new THREE.PerspectiveCamera(17, 1222 / 100, 0.1, 100);
  camera.position.set(0, 0.28, 17);
  camera.lookAt(0, 0.28, 0);

  let controller;
  if (proposalId === 1) controller = buildProposal1(scene);
  else if (proposalId === 2) controller = buildProposal2(scene);
  else controller = buildProposal3(scene);

  return { scene, camera, controller };
}
