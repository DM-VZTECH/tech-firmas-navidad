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
  createNordicChristmasTree,
  createCrystalTechTree,
  createHoverGiftTray,
  createGlassCardBadge,
  createGiftBox,
  createStarMesh,
  createSleighAndReindeer,
  createDetailedSnowman,
  createWinterLandscape,
  createOdooHolostation,
  createSnowSystem,
} from './props_3d.js';

export const PROPOSAL_CONFIGS = {
  1: {
    id: 1,
    slug: 'propuesta_1_tecito_regalos',
    title: 'Propuesta 1 · Desfile Mágico de Regalos',
    subtitle: 'Tecito se desliza con su plataforma flotante de regalos, entrega al árbol nórdico y saluda',
    footerBrand: 'TECH',
    footerTag: 'TECHNOLOGY FOR ALL',
    bgGradient: 'linear-gradient(180deg, #ffffff 0%, #f4faf6 72%, #e8f4ed 100%)',
    bottomWaveFill: '#13221a',
    bottomAccent: '#65bb36',
    pillBg: '#143824',
    pillText: '#ffffff',
    sparkColor: '#65bb36',
    sparkColor2: '#14532d',
    greetingColor: '#16241d',
    subGreetingColor: '#2f4539',
  },
  2: {
    id: 2,
    slug: 'propuesta_2_codigo_odoo',
    title: 'Propuesta 2 · Arquitecto Código, IA & Odoo 19',
    subtitle: 'Tecito flota orquestando tarjetas holográficas de Odoo 19 hacia el árbol de cristal',
    footerBrand: 'TECH',
    footerTag: 'ODOO · IA · DEV',
    bgGradient: 'linear-gradient(180deg, #f9fcfa 0%, #eef7f2 72%, #e2f0e9 100%)',
    bottomWaveFill: '#111d17',
    bottomAccent: '#38bdf8',
    pillBg: '#65bb36',
    pillText: '#0b190d',
    sparkColor: '#65bb36',
    sparkColor2: '#0ea5e9',
    greetingColor: '#122019',
    subGreetingColor: '#294034',
  },
  3: {
    id: 3,
    slug: 'propuesta_3_magia_navidad',
    title: 'Propuesta 3 · Nochebuena Mágica TECH',
    subtitle: 'Tecito con bufanda camina, enciende el árbol nórdico con luz mágica y vuela el trineo',
    footerBrand: 'TECH',
    footerTag: 'FELICES FIESTAS 2027',
    bgGradient: 'linear-gradient(180deg, #ffffff 0%, #f5faf7 72%, #eaf3ee 100%)',
    bottomWaveFill: '#11251b',
    bottomAccent: '#86efac',
    pillBg: '#14452b',
    pillText: '#ffffff',
    sparkColor: '#65bb36',
    sparkColor2: '#14532d',
    greetingColor: '#15251c',
    subGreetingColor: '#31493c',
  },
};

function setupLights(scene, proposalId) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8ebe0, 1.44);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfffdf8, 2.22);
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
    0.98
  );
  rim.position.set(-14, 8, -10);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xe0f2fe, 0.58);
  fill.position.set(0, -4, 14);
  scene.add(fill);
}

function createFloorShadowCatcher(yFloor) {
  const geo = new THREE.PlaneGeometry(72, 12);
  const mat = new THREE.ShadowMaterial({ opacity: 0.14 });
  const plane = new THREE.Mesh(geo, mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(4, yFloor, 0);
  plane.receiveShadow = true;
  return plane;
}

function createSparklePool(count = 18, colors = [0x65bb36, 0xfff8dc, 0x86efac]) {
  const group = new THREE.Group();
  const items = [];
  for (let i = 0; i < count; i++) {
    const col = colors[i % colors.length];
    const star = createStarMesh(0.12, col, col);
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
 * PROPOSAL 1: Tecito Adorable Entregando Regalos — Calm, Grounded, Ultra-Smooth Pixar Motion!
 * Zero hover-dangling legs, zero IK snaps, zero frantic zipping:
 * Tecito stands/strolls gently on the snow holding a gift, smoothly lifts it onto a graceful
 * luminous wish-ribbon carrying wrapped TECH gifts across the banner to the Nordic Tree,
 * then turns warmly to the camera, winks, and gives a silky-smooth wave!
 */
function buildProposal1(scene) {
  const yFloor = -1.52;
  scene.add(createFloorShadowCatcher(yFloor));
  scene.add(createWinterLandscape(0xe6f2eb, false));

  const snow = createSnowSystem({
    count: 68,
    xRange: [-22, 31],
    yRange: [-1.45, 2.75],
    color: 0xcbe3f5,
    size: 0.072,
  });
  scene.add(snow.group);

  // Gorgeous smooth bell-tiered Nordic Christmas Tree on right
  const tree = createNordicChristmasTree({ height: 3.74 });
  tree.group.position.set(26.4, yFloor, -0.30);
  scene.add(tree.group);

  // Cozy grounded gift stack right beside Tecito (ready to deliver!)
  const leftGift1 = createGiftBox({ boxColor: 0x14532d, ribbonColor: 0xf8fafc, size: 0.48 });
  leftGift1.position.set(-8.6, yFloor, -0.22);
  leftGift1.rotation.y = 0.25;
  scene.add(leftGift1);

  const leftGift2 = createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0x65bb36, size: 0.38 });
  leftGift2.position.set(-7.8, yFloor, 0.22);
  leftGift2.rotation.y = -0.28;
  scene.add(leftGift2);

  // Extra waiting gifts gracefully nestled midway near the tree
  const rightGift1 = createGiftBox({ boxColor: 0x166534, ribbonColor: 0xf8fafc, size: 0.46 });
  rightGift1.position.set(21.4, yFloor, -0.26);
  rightGift1.rotation.y = -0.20;
  scene.add(rightGift1);

  const rightGift2 = createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0x65bb36, size: 0.38 });
  rightGift2.position.set(22.2, yFloor, 0.18);
  rightGift2.rotation.y = 0.24;
  scene.add(rightGift2);

  // Graceful gentle wish-ribbon arc guiding floating gifts smoothly from Tecito to the Tree!
  const giftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.6, -0.10, 0.40),
    new THREE.Vector3(4.2, 0.85, 0.25),
    new THREE.Vector3(11.8, 0.52, 0.18),
    new THREE.Vector3(18.6, 0.88, 0.12),
    new THREE.Vector3(24.0, -0.88, 0.24),
  ]);

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0x65bb36,
    emissive: new THREE.Color(0x86efac),
    emissiveIntensity: 0.72,
    transparent: true,
    opacity: 0.34,
  });
  const ribbonMesh = new THREE.Mesh(
    new THREE.TubeGeometry(giftCurve, 84, 0.032, 8, false),
    ribbonMat
  );
  scene.add(ribbonMesh);

  // Soft glowing stardust beads drifting smoothly along the ribbon
  const dustBeads = [];
  for (let i = 0; i < 12; i++) {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x65bb36 : 0xfff8dc,
        transparent: true,
        opacity: 0.75,
      })
    );
    scene.add(bead);
    dustBeads.push({ mesh: bead, offset: i / 12 });
  }

  // 3 beautifully wrapped gifts sailing serenely in continuous loop along the gift-wish arc!
  const floatingGifts = [
    { mesh: createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xf8fafc, size: 0.50 }), offset: 0.0 },
    { mesh: createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0x166534, size: 0.44 }), offset: 0.333 },
    { mesh: createGiftBox({ boxColor: 0x14532d, ribbonColor: 0x86efac, size: 0.46 }), offset: 0.666 },
  ];
  for (const fg of floatingGifts) {
    scene.add(fg.mesh);
  }

  // Gift held gently in Tecito's hands during the opening offer beat
  const heldGift = createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xf8fafc, size: 0.46 });
  scene.add(heldGift);

  // Grounded, expressive Tecito (NO awkward floating!)
  const tecito = new TecitoRig({ enableScarf: false, enableHoverGlow: false, scale: 0.88 });
  scene.add(tecito.root);

  const sparks = createSparklePool(18, [0x65bb36, 0xfff8dc, 0x86efac]);
  scene.add(sparks.group);

  // Reusable vectors for 100% continuous smooth pose blending (ZERO snaps!)
  const vLeft = new THREE.Vector3();
  const vRight = new THREE.Vector3();
  const vPoleL = new THREE.Vector3();
  const vPoleR = new THREE.Vector3();

  return {
    update(t) {
      snow.update(t);

      // Move stardust & floating gifts calmly along the wish arc (continuous seamless loop!)
      for (const b of dustBeads) {
        const u = (t * 1.0 + b.offset) % 1;
        b.mesh.position.copy(giftCurve.getPointAt(u));
        const vis = smoothstep(Math.min(u / 0.08, (1 - u) / 0.08));
        b.mesh.scale.setScalar(vis);
      }

      for (let i = 0; i < floatingGifts.length; i++) {
        const fg = floatingGifts[i];
        const u = (t + fg.offset) % 1;
        const pt = giftCurve.getPointAt(u);
        fg.mesh.position.set(pt.x, pt.y + Math.sin(u * TAU * 2 + i) * 0.06, pt.z);
        // Gentle calm float tilt (zero wild spinning!)
        fg.mesh.rotation.y = Math.sin(u * TAU + i) * 0.35;
        fg.mesh.rotation.z = Math.cos(u * TAU * 2 + i) * 0.07;
        const vis = smoothstep(Math.min(u / 0.08, (1 - u) / 0.08));
        fg.mesh.scale.setScalar(0.92 * vis);
      }

      // Smooth continuous blend weights (no hard if/else jumps anywhere!)
      // 0.00 -> 0.28: Holding gift warmly facing 3/4 right toward tree
      // 0.28 -> 0.44: Gently lifts & releases gift toward ribbon
      // 0.44 -> 0.84: Turns smoothly to camera, winks & waves calmly with right hand!
      // 0.84 -> 1.00: Smoothly returns hands to cradling pose as fresh gift fades in!
      const offerBlend = windowPulse(t, 0.16, 0.46);
      const waveBlend = smoothstep(clamp((t - 0.40) / 0.14, 0, 1)) * (1 - smoothstep(clamp((t - 0.78) / 0.16, 0, 1)));
      const holdGiftVis = 1 - smoothstep(clamp((t - 0.32) / 0.10, 0, 1)) + smoothstep(clamp((t - 0.86) / 0.12, 0, 1));

      // Gentle grounded breathing + tiny joyful step forward & back (smooth, natural!)
      const stepFactor = easeInOutSine(windowPulse(t, 0.0, 0.96));
      const posX = -5.6 + stepFactor * 1.1;
      const walkPhase = t * TAU * 2;
      const stride = Math.sin(walkPhase) * Math.sin(Math.PI * clamp(t / 0.96, 0, 1)) * 0.22;
      const breath = Math.sin(t * TAU * 2);

      tecito.root.position.set(posX, yFloor, 0.28);
      tecito.root.rotation.y = lerp(0.42, 0.06, waveBlend);

      const isWink = t >= 0.54 && t <= 0.70;
      const blink = isWink ? 0 : windowPulse(t, 0.18, 0.22) + windowPulse(t, 0.88, 0.92);
      tecito.setFace({
        mode: isWink ? 'wink' : 'happy',
        lookX: lerp(0.28, 0.0, waveBlend),
        lookY: offerBlend * 0.16,
        blink,
        scanPhase: t * 2,
      });

      tecito.setLowerBodyPose({
        leftHipX: stride,
        leftKneeX: Math.max(0, -stride) * 0.45,
        rightHipX: -stride,
        rightKneeX: Math.max(0, stride) * 0.45,
        pelvisY: 1.05 + breath * 0.018,
        squashY: 1.0 + breath * 0.015,
        spinePitch: lerp(0.05 + offerBlend * 0.06, -0.02, waveBlend),
        spineRoll: Math.sin(t * TAU) * 0.035,
        headPitch: breath * 0.03 + offerBlend * 0.04,
        headRoll: Math.sin(t * TAU * 2) * 0.055,
        hatBounce: breath * 0.18 + offerBlend * 0.15,
        hatLagX: -Math.cos(t * TAU) * 0.14,
      });

      // Continuous blended IK Arm Targets (zero teleports!)
      // Hold pose: both hands cradling gift cleanly at chest
      const holdL = new THREE.Vector3(-0.34, 0.28 + offerBlend * 0.24, 0.66 + offerBlend * 0.16);
      const holdR = new THREE.Vector3(0.34, 0.28 + offerBlend * 0.26, 0.66 + offerBlend * 0.16);

      // Wave pose: left hand relaxed warmly at side, right hand gently waving side-to-side!
      const relaxL = new THREE.Vector3(-0.76, 0.24 + breath * 0.05, 0.24);
      const waveSwing = Math.sin(t * TAU * 3.5);
      const waveR = new THREE.Vector3(
        0.96 + waveSwing * 0.16,
        0.98 + Math.cos(t * TAU * 3.5) * 0.05,
        0.38
      );

      vLeft.lerpVectors(holdL, relaxL, waveBlend);
      vRight.lerpVectors(holdR, waveR, waveBlend);
      vPoleL.set(-0.75, 0.10, -0.55);
      vPoleR.set(0.75, lerp(0.10, -0.45, waveBlend), -0.50);

      tecito.setArmTarget('left', vLeft, vPoleL, lerp(0.45, 0.22, waveBlend), 0.25);
      tecito.setArmTarget('right', vRight, vPoleR, lerp(0.45, 0.08, waveBlend), -0.25);

      // Position held gift cleanly in Tecito's hands while visible
      tecito.root.updateMatrixWorld(true);
      const localGift = new THREE.Vector3(0, 1.18 + offerBlend * 0.28, 0.72 + offerBlend * 0.18);
      heldGift.position.copy(localGift.applyMatrix4(tecito.root.matrixWorld));
      heldGift.rotation.set(0, tecito.root.rotation.y, 0);
      heldGift.scale.setScalar(0.92 * clamp(holdGiftVis, 0, 1));

      // Tree glows warmly every time a gift arrives (3 smooth soft pulses across loop!)
      const arriveCycle = (t * 3) % 1;
      const treeBoost = 0.80 + 0.20 * windowPulse(arriveCycle, 0.80, 1.0);
      tree.updateLights(t, treeBoost);
      sparks.update(new THREE.Vector3(24.0, yFloor + 0.45, 0.35), clamp((t - 0.45) / 0.26, 0, 1));
    },
  };
}

/**
 * PROPOSAL 2: Código, IA & Odoo 19 Navidad — Grounded, Sleek, Executive Motion Design!
 * Zero hovering/dangling legs, zero flailing arms, zero spaghetti curves:
 * Tecito stands stably beside his grounded Odoo 19 terminal typing gently & rhythmically,
 * sleek glassmorphic cards (Odoo 19, IA Agents, CRM·ERP) glide calmly on a refined horizontal
 * emerald-cyan circuit highway straight into the Crystal Tech Tree, and Tecito turns warmly
 * with sparkling star eyes to give a calm proud wave when deploy completes!
 */
function buildProposal2(scene) {
  const yFloor = -1.52;
  scene.add(createFloorShadowCatcher(yFloor));
  scene.add(createWinterLandscape(0xe3f0ea, false));

  const snow = createSnowSystem({
    count: 54,
    xRange: [-22, 31],
    yRange: [-1.45, 2.75],
    color: 0x86efac,
    size: 0.065,
    isHexCrystal: true,
  });
  scene.add(snow.group);

  // Grounded, poised Tecito (NO floating/dangling legs!)
  const tecito = new TecitoRig({ enableScarf: false, enableHoverGlow: false, scale: 0.88 });
  tecito.root.position.set(-6.0, yFloor, 0.26);
  scene.add(tecito.root);

  // Rock-steady Grounded Odoo 19 Holographic Workstation right next to Tecito!
  const holo = createOdooHolostation();
  holo.group.position.set(-1.5, yFloor, 0.24);
  holo.group.scale.setScalar(1.06);
  scene.add(holo.group);

  // Ultra-clean Sleek Horizontal Data Highway (gentle calm ±0.24 wave — zero wild rollercoaster!)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, 0.16, 0.12),
    new THREE.Vector3(6.8, 0.40, 0.10),
    new THREE.Vector3(13.2, -0.04, 0.08),
    new THREE.Vector3(19.6, 0.36, 0.02),
    new THREE.Vector3(25.2, 0.20, -0.10),
  ]);

  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 84, 0.042, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0x1ea338,
      emissive: new THREE.Color(0x65bb36),
      emissiveIntensity: 0.72,
      transparent: true,
      opacity: 0.78,
    })
  );
  scene.add(tube);

  const curve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, -0.34, 0.08),
    new THREE.Vector3(6.8, -0.14, 0.06),
    new THREE.Vector3(13.2, -0.44, 0.04),
    new THREE.Vector3(19.6, -0.12, -0.02),
    new THREE.Vector3(25.2, -0.22, -0.10),
  ]);
  const tube2 = new THREE.Mesh(
    new THREE.TubeGeometry(curve2, 84, 0.032, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.68,
    })
  );
  scene.add(tube2);

  // Subtle glowing fiber pulses flowing steadily left -> right
  const packets = [];
  for (let i = 0; i < 8; i++) {
    const useC1 = i % 2 === 0;
    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 10, 10),
      new THREE.MeshBasicMaterial({ color: useC1 ? 0x65bb36 : 0x38bdf8 })
    );
    scene.add(pkt);
    packets.push({ mesh: pkt, curve: useC1 ? curve : curve2, offset: i * 0.125 });
  }

  // 3 Razor-Sharp Glassmorphic Odoo Cards gliding smoothly & horizontally like a luxury keynote UI!
  const glassCards = [
    { mesh: createGlassCardBadge('Odoo 19', 'ENTERPRISE', '#714b67'), offset: 0.00, curve: curve },
    { mesh: createGlassCardBadge('IA Agents', 'AUTOMATION', '#65bb36'), offset: 0.333, curve: curve2 },
    { mesh: createGlassCardBadge('CRM · ERP', 'CLOUD SYNC', '#017e84'), offset: 0.666, curve: curve },
  ];
  for (const gc of glassCards) {
    scene.add(gc.mesh);
  }

  // Frosted Emerald Crystal Tech Tree on right
  const crystalTree = createCrystalTechTree({ height: 3.72 });
  crystalTree.group.position.set(26.4, yFloor, -0.22);
  scene.add(crystalTree.group);

  const treeSparks = createSparklePool(16, [0x65bb36, 0x38bdf8, 0xffffff]);
  scene.add(treeSparks.group);

  const vLeft = new THREE.Vector3();
  const vRight = new THREE.Vector3();
  const vPoleR = new THREE.Vector3();

  return {
    update(t) {
      snow.update(t);
      holo.drawCodeScreen(t);

      // Subtle living hover on keyboard only
      if (holo.kbGroup) {
        holo.kbGroup.position.y = 0.88 + Math.sin(t * TAU * 2) * 0.015;
      }

      // Steady smooth flow along the horizontal circuit highway
      for (const pk of packets) {
        const u = (t * 2 + pk.offset) % 1;
        pk.mesh.position.copy(pk.curve.getPointAt(u));
        const vis = smoothstep(Math.min(u / 0.08, (1 - u) / 0.08));
        pk.mesh.scale.setScalar(vis);
      }

      for (const gc of glassCards) {
        const u = (t + gc.offset) % 1;
        gc.mesh.position.copy(gc.curve.getPointAt(u));
        gc.mesh.position.z += 0.42;
        gc.mesh.rotation.y = Math.sin(u * TAU) * 0.07;
        gc.mesh.rotation.z = 0;
        const fade = smoothstep(Math.min(u / 0.09, (1 - u) / 0.09));
        gc.mesh.scale.setScalar(1.04 * fade);
      }

      const deployGlow = windowPulse(t, 0.50, 0.88);
      crystalTree.update(t, deployGlow);
      treeSparks.update(new THREE.Vector3(26.4, 1.90, -0.10), clamp((t - 0.54) / 0.24, 0, 1));

      // Smooth continuous blend between focused typing (0.0 -> 0.52) and calm proud wave (0.56 -> 0.88)
      const waveBlend = smoothstep(clamp((t - 0.52) / 0.12, 0, 1)) * (1 - smoothstep(clamp((t - 0.82) / 0.14, 0, 1)));
      const breath = Math.sin(t * TAU * 2);

      // Feet firmly grounded on the snow — calm, authoritative, zero awkward drifting!
      tecito.root.position.set(-6.0, yFloor, 0.26);
      tecito.root.rotation.y = lerp(0.46, 0.08, waveBlend);

      const isStars = t > 0.57 && t < 0.84;
      tecito.setFace({
        mode: isStars ? 'stars' : 'focus',
        lookX: lerp(0.28, 0.0, waveBlend),
        lookY: lerp(-0.08, 0.06, waveBlend),
        blink: isStars ? 0 : windowPulse(t, 0.24, 0.28),
        scanPhase: t * 3,
      });

      tecito.setLowerBodyPose({
        pelvisY: 1.05 + breath * 0.015,
        squashY: 1.0 + breath * 0.012,
        spinePitch: lerp(0.08, -0.02, waveBlend),
        spineRoll: Math.sin(t * TAU) * 0.028,
        headPitch: lerp(-0.06 + Math.sin(t * TAU * 4) * 0.03, 0.03, waveBlend),
        headYaw: lerp(0.14, 0.0, waveBlend),
        headRoll: Math.sin(t * TAU * 2) * 0.04,
        hatBounce: breath * 0.14 + waveBlend * 0.16,
      });

      // Tiny, realistic cute typing taps vs calm friendly right-hand wave!
      const tapL = Math.max(0, Math.sin(t * TAU * 8)) * 0.06;
      const tapR = Math.max(0, Math.cos(t * TAU * 8)) * 0.06;

      const typeL = new THREE.Vector3(-0.28, 0.24 + tapL, 0.68);
      const typeR = new THREE.Vector3(0.36, 0.24 + tapR, 0.68);

      const relaxL = new THREE.Vector3(-0.76, 0.24 + breath * 0.04, 0.24);
      const waveSwing = Math.sin(t * TAU * 3.5);
      const waveR = new THREE.Vector3(
        0.96 + waveSwing * 0.15,
        0.98 + Math.cos(t * TAU * 3.5) * 0.05,
        0.38
      );

      vLeft.lerpVectors(typeL, relaxL, waveBlend);
      vRight.lerpVectors(typeR, waveR, waveBlend);
      vPoleR.set(0.75, lerp(0.15, -0.45, waveBlend), -0.52);

      tecito.setArmTarget('left', vLeft, new THREE.Vector3(-0.75, 0.15, -0.55), lerp(0.38, 0.22, waveBlend), 0.2);
      tecito.setArmTarget('right', vRight, vPoleR, lerp(0.38, 0.08, waveBlend), -0.2);
    },
  };
}

/**
 * PROPOSAL 3: Nochebuena Mágica TECH — Elevated Flagship Christmas Scene!
 * Clean smooth Pixar Nordic Christmas tree, emerald & snow-white luxury palette,
 * Tecito walking playfully with emerald scarf & glowing star wand, waving snowman & emerald-silver sleigh!
 */
function buildProposal3(scene) {
  const yFloor = -1.52;
  scene.add(createFloorShadowCatcher(yFloor));
  scene.add(createWinterLandscape(0xe7f1ec, false));

  const snow = createSnowSystem({
    count: 74,
    xRange: [-22, 31],
    yRange: [-1.45, 2.75],
    color: 0xdbeafe,
    size: 0.076,
  });
  scene.add(snow.group);

  // Gorgeous Smooth Bell-Tiered Nordic Christmas Tree on right!
  const tree = createNordicChristmasTree({ height: 3.74 });
  tree.group.position.set(26.4, yFloor, -0.25);
  scene.add(tree.group);

  // Luxury emerald, deep-pine & snow-white gifts (zero garish red/yellow!)
  const gA = createGiftBox({ boxColor: 0x14532d, ribbonColor: 0xf8fafc, size: 0.54 });
  gA.position.set(5.4, yFloor, -0.35);
  gA.rotation.y = 0.22;
  scene.add(gA);
  const gB = createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0x65bb36, size: 0.44 });
  gB.position.set(6.3, yFloor, 0.16);
  gB.rotation.y = -0.32;
  scene.add(gB);
  const gC = createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xf8fafc, size: 0.46 });
  gC.position.set(18.6, yFloor, -0.24);
  gC.rotation.y = 0.18;
  scene.add(gC);

  // Cute Animated Waving Snowman with emerald scarf!
  const snowman = createDetailedSnowman();
  snowman.group.position.set(12.8, yFloor, -0.45);
  scene.add(snowman.group);

  // Refined Deep Emerald & Champagne-Silver Sleigh & Reindeer
  const sleigh = createSleighAndReindeer();
  scene.add(sleigh.group);

  // Tecito wearing festive animated emerald-and-white winter scarf!
  const tecito = new TecitoRig({ enableScarf: true, scarfColor: 0x15803d, scale: 0.88 });
  scene.add(tecito.root);

  // Magic Star Wand pointing cleanly outward (+X)
  const wandGroup = new THREE.Group();
  wandGroup.position.set(0.06, -0.14, 0.05);
  wandGroup.rotation.z = 1.38;
  wandGroup.rotation.x = 0.22;
  const wandStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.028, 0.88, 10),
    new THREE.MeshStandardMaterial({ color: 0x78502e, roughness: 0.48 })
  );
  wandStick.position.y = -0.38;
  wandGroup.add(wandStick);
  const wandStar = createStarMesh(0.24, 0xfffbeb, 0xfef08a);
  wandStar.position.y = -0.84;
  wandGroup.add(wandStar);
  tecito.handAttach.add(wandGroup);

  // Luminous Emerald & Warm-Starlight magic ribbon soaring cleanly over the waving snowman!
  const magicCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.4, 0.42, 0.52),
    new THREE.Vector3(4.8, 1.40, 0.34),
    new THREE.Vector3(12.8, 1.44, 0.20),
    new THREE.Vector3(19.8, 0.92, 0.05),
    new THREE.Vector3(26.4, 1.94, -0.10),
  ]);

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0x65bb36,
    emissive: new THREE.Color(0x86efac),
    emissiveIntensity: 0.82,
    transparent: true,
    opacity: 0.32,
  });
  const ribbonTube = new THREE.Mesh(
    new THREE.TubeGeometry(magicCurve, 90, 0.04, 8, false),
    ribbonMat
  );
  scene.add(ribbonTube);

  const magicBeads = [];
  const beadColors = [0x65bb36, 0xfffbeb, 0x86efac];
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

  const treeBurst = createSparklePool(22, [0xfffbeb, 0x65bb36, 0x86efac]);
  scene.add(treeBurst.group);

  return {
    update(t) {
      snow.update(t);
      sleigh.animate(t);
      snowman.animate(t);
      tecito.updateScarf(t, 1.4);

      // Sleigh glides smoothly across upper open sky
      const su = t;
      const sx = lerp(-1.2, 22.8, su);
      const sy = 1.54 + Math.sin(su * TAU * 1.2) * 0.20;
      sleigh.group.position.set(sx, sy, -1.25);
      sleigh.group.rotation.z = Math.cos(su * TAU * 1.2) * 0.05;
      const sVis = smoothstep(Math.min(su / 0.14, (1 - su) / 0.14));
      sleigh.group.scale.setScalar(0.95 * sVis);

      // Fluid joyful walk/skip for Tecito: steps forward to cast magic -> celebrates -> strolls gracefully back!
      const moveX = -6.8 + easeInOutSine(windowPulse(t, 0.0, 0.92)) * 3.2;
      const moveVel = Math.cos(Math.PI * clamp(t / 0.92, 0, 1)) * 0.6;
      const walkCycles = t * TAU * 4;
      const stride = Math.sin(walkCycles) * Math.abs(moveVel) * 0.65;
      const stepBounce = Math.abs(Math.cos(walkCycles)) * Math.abs(moveVel) * 0.08;

      const castPhase = windowPulse(t, 0.04, 0.48);
      const wavePhase = windowPulse(t, 0.50, 0.88);
      const yaw = lerp(0.42, 0.06, wavePhase);

      tecito.root.position.set(
        moveX,
        yFloor + stepBounce + wavePhase * Math.abs(Math.sin(t * TAU * 4)) * 0.10,
        0.25
      );
      tecito.root.rotation.y = yaw;

      tecito.setFace({
        mode: t > 0.55 && t < 0.74 ? 'stars' : 'happy',
        lookX: lerp(0.28, 0.0, wavePhase),
        lookY: castPhase * 0.20,
        blink: windowPulse(t, 0.34, 0.38) + windowPulse(t, 0.86, 0.90),
        scanPhase: t * 2.5,
      });

      tecito.setLowerBodyPose({
        leftHipX: stride * 0.55,
        leftKneeX: Math.max(0, -stride) * 0.45,
        rightHipX: -stride * 0.55,
        rightKneeX: Math.max(0, stride) * 0.45,
        pelvisY: 1.05 - stepBounce * 0.2,
        squashY: 1.0 + Math.sin(t * TAU * 2) * 0.02,
        spinePitch: -0.04 * castPhase + Math.abs(moveVel) * 0.05,
        spineRoll: Math.sin(t * TAU) * 0.045,
        headRoll: Math.sin(t * TAU * 2) * 0.06,
        hatBounce: stepBounce * 2.2 + Math.sin(t * TAU * 2) * 0.22,
        hatLagX: -moveVel * 0.45,
      });

      // Right arm sweeps magic star wand in grand graceful flourish!
      const rCastX = 1.04 + Math.sin(t * TAU * 1.5) * 0.18;
      const rCastY = 0.48 + castPhase * 0.40 + wavePhase * 0.24 + Math.cos(t * TAU * 3) * 0.07 * wavePhase;
      tecito.setArmTarget(
        'right',
        new THREE.Vector3(rCastX, rCastY, 0.50),
        new THREE.Vector3(0.75, -0.35, -0.55),
        0.65,
        -0.15
      );

      // Left arm cheerful open greeting wave
      const lWave = wavePhase * Math.sin(t * TAU * 3) * 0.16;
      tecito.setArmTarget(
        'left',
        new THREE.Vector3(-0.88, 0.32 + wavePhase * 0.42 + lWave, 0.34),
        new THREE.Vector3(-0.7, 0.1, -0.6),
        0.18,
        0.2
      );

      ribbonMat.opacity = 0.16 + 0.56 * windowPulse(t, 0.08, 0.66);

      const streamHead = clamp((t - 0.04) / 0.46, 0, 1.35);
      for (let i = 0; i < magicBeads.length; i++) {
        const b = magicBeads[i];
        const lag = i * 0.026;
        const u = streamHead - lag;
        if (u > 0 && u < 1) {
          const pt = magicCurve.getPointAt(u);
          b.mesh.position.copy(pt);
          b.mesh.position.y += Math.sin(u * 18 + i) * 0.09;
          b.mesh.position.z += Math.cos(u * 14 + i) * 0.09;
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
          ? 0.30
          : t < 0.55
          ? lerp(0.30, 1.0, smoothstep((t - 0.28) / 0.27))
          : t < 0.88
          ? 1.0
          : lerp(1.0, 0.30, smoothstep((t - 0.88) / 0.12));

      tree.updateLights(t, cascade);
      treeBurst.update(new THREE.Vector3(26.4, 1.94, -0.15), clamp((t - 0.48) / 0.24, 0, 1));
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
