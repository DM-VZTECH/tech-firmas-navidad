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
 * PROPOSAL 1: Desfile Mágico de Regalos — Ultra-Fluid Hover-Glide Choreography!
 * Tecito glides effortlessly on emerald hover-boots guiding his levitating holiday gift tray
 * to the smooth Nordic Christmas Tree, delivers a glowing gift, winks & waves, and sweeps smoothly back!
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

  // Sleek Floating TECH Hover Gift-Tray gliding smoothly ahead of Tecito!
  const hoverTray = createHoverGiftTray();
  scene.add(hoverTray.group);

  // Soft trailing emerald light dust orbs behind hover tray
  const trailOrbs = [];
  for (let i = 0; i < 10; i++) {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x65bb36 : 0xfff8dc,
        transparent: true,
        opacity: 0.55,
      })
    );
    scene.add(orb);
    trailOrbs.push(orb);
  }

  // Hero gift delivered smoothly from Tecito's hands / hover tray to tree base!
  const heroGift = createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xf8fafc, size: 0.50 });
  scene.add(heroGift);

  // Tecito gliding smoothly on subtle emerald hover-boots!
  const tecito = new TecitoRig({ enableScarf: false, enableHoverGlow: true, scale: 0.88 });
  scene.add(tecito.root);

  const sparks = createSparklePool(20, [0x65bb36, 0xfff8dc, 0x86efac]);
  scene.add(sparks.group);

  // Smooth periodic glide position function X(t) with continuous velocity V(t)
  const getGlideX = (t) => {
    // 0.0 -> 0.42: smooth glide from -6.2 -> +12.4
    // 0.42 -> 0.72: gentle hovering float around +12.4 .. +13.2 while delivering & waving
    // 0.72 -> 1.00: silky sweeping return glide back to -6.2
    const w = ((t % 1) + 1) % 1;
    if (w < 0.42) {
      return lerp(-6.2, 12.6, easeInOutSine(w / 0.42));
    } else if (w < 0.72) {
      const u = (w - 0.42) / 0.30;
      return 12.6 + Math.sin(u * Math.PI) * 0.65;
    } else {
      return lerp(12.6, -6.2, easeInOutSine((w - 0.72) / 0.28));
    }
  };

  return {
    update(t) {
      snow.update(t);

      // Finite-difference velocity for natural fluid banking, lean & hat inertia!
      const eps = 0.002;
      const xNow = getGlideX(t);
      const xNext = getGlideX(t + eps);
      const velX = clamp((xNext - xNow) / (eps * 32), -1.0, 1.0);
      const speedAbs = Math.abs(velX);

      // Continuous effortless hover-bob + joyful hop when waving
      const waveWindow = windowPulse(t, 0.54, 0.73);
      const hoverBob = 0.14 + Math.sin(t * TAU * 3) * 0.075 + waveWindow * Math.abs(Math.sin(t * TAU * 6)) * 0.16;

      tecito.root.position.set(xNow, yFloor + hoverBob, 0.26);

      // Smooth yaw turning gently into direction of travel, facing camera warmly when waving!
      const travelYaw = clamp(velX * 0.55, -0.45, 0.48);
      const yaw = lerp(travelYaw, 0.08, waveWindow);
      tecito.root.rotation.y = yaw;

      // Subtle hover ring shimmer
      if (tecito.hoverRing) {
        tecito.hoverRing.scale.setScalar(0.92 + Math.sin(t * TAU * 6) * 0.12);
        tecito.hoverRing.material.opacity = 0.38 + speedAbs * 0.35;
      }

      // Hover Gift Tray floats smoothly right beside/ahead of Tecito (+3.2 offset, slightly lagging for organic feel!)
      const trayX = getGlideX(t - 0.025) + 3.45;
      const trayY = yFloor + 0.08 + Math.sin(t * TAU * 3 - 0.9) * 0.08;
      hoverTray.group.position.set(trayX, trayY, 0.05);
      hoverTray.group.rotation.z = -velX * 0.09;
      hoverTray.group.rotation.y = Math.sin(t * TAU * 2) * 0.14;
      hoverTray.thrust.material.opacity = 0.45 + 0.28 * Math.sin(t * TAU * 6);

      // Trailing light dust orbs following the hover tray path smoothly!
      for (let i = 0; i < trailOrbs.length; i++) {
        const lagT = t - 0.025 - (i + 1) * 0.012;
        const ox = getGlideX(lagT) + 2.8 - i * 0.12;
        const oy = yFloor + 0.36 + Math.sin(lagT * TAU * 5 + i) * 0.14;
        trailOrbs[i].position.set(ox, oy, -0.05);
        const fade = (1 - i / trailOrbs.length) * (0.35 + speedAbs * 0.65);
        trailOrbs[i].material.opacity = fade;
        trailOrbs[i].scale.setScalar(0.55 + fade * 0.75);
      }

      // Facial expressions: joyful happy glide -> adorable wink during wave!
      const isWink = t >= 0.57 && t <= 0.70;
      const blink = isWink ? 0 : windowPulse(t, 0.18, 0.22) + windowPulse(t, 0.85, 0.89);
      tecito.setFace({
        mode: isWink ? 'wink' : 'happy',
        lookX: lerp(clamp(velX * 0.4, -0.3, 0.35), 0, waveWindow),
        lookY: windowPulse(t, 0.38, 0.54) * 0.22,
        blink,
        scanPhase: t * 2.5,
      });

      // Fluid hovering leg tuck & banking spine roll (zero clunky walking wobble!)
      const legFloat = Math.sin(t * TAU * 3) * 0.12;
      tecito.setLowerBodyPose({
        leftHipX: -0.18 - speedAbs * 0.16 + legFloat,
        leftKneeX: 0.24 + speedAbs * 0.22,
        rightHipX: -0.10 - speedAbs * 0.12 - legFloat,
        rightKneeX: 0.18 + speedAbs * 0.18,
        pelvisY: 1.05,
        pelvisRoll: -velX * 0.10,
        squashY: 1.0 + Math.cos(t * TAU * 3) * 0.022,
        spinePitch: 0.06 + speedAbs * 0.10,
        spineRoll: -velX * 0.08 + Math.sin(t * TAU * 2) * 0.03,
        headPitch: -0.05 - speedAbs * 0.06,
        headRoll: velX * 0.08 + Math.sin(t * TAU * 2) * 0.05,
        hatBounce: Math.cos(t * TAU * 3) * 0.35,
        hatLagX: -velX * 0.85,
      });

      // Fluid IK Arm Choreography:
      // 0.00 -> 0.38: Guiding hover tray gracefully with forward right arm + buoyant left balance arm
      // 0.38 -> 0.54: Both arms sweep gracefully upward-forward launching the hero gift in a smooth arc to tree!
      // 0.54 -> 0.74: Joyful expressive right-hand wave + cute tucked left hand
      // 0.74 -> 1.00: Graceful return glide arms!
      const deliverPulse = windowPulse(t, 0.37, 0.54);
      if (waveWindow > 0.05) {
        const wu = (t - 0.54) / 0.19;
        const wX = 1.02 + Math.sin(wu * TAU * 2.5) * 0.22 * waveWindow;
        const wY = lerp(0.50, 1.12, waveWindow) + Math.cos(wu * TAU * 2.5) * 0.10 * waveWindow;
        tecito.setArmTarget(
          'left',
          new THREE.Vector3(-0.76, 0.34 + Math.sin(t * TAU * 3) * 0.08, 0.32),
          new THREE.Vector3(-0.75, 0.1, -0.55),
          0.22,
          0.2
        );
        tecito.setArmTarget(
          'right',
          new THREE.Vector3(wX, wY, 0.44),
          new THREE.Vector3(0.75, -0.45, -0.45),
          0.08,
          -0.25
        );
      } else {
        const swing = Math.sin(t * TAU * 3) * 0.10;
        const rX = lerp(0.84, 0.96, deliverPulse);
        const rY = 0.44 + swing + deliverPulse * 0.52;
        const rZ = 0.56 + deliverPulse * 0.24;
        const lX = -0.78 + deliverPulse * 0.22;
        const lY = 0.32 - swing + deliverPulse * 0.38;
        tecito.setArmTarget('left', new THREE.Vector3(lX, lY, 0.34 + deliverPulse * 0.28), new THREE.Vector3(-0.75, 0.1, -0.55), 0.25, 0.2);
        tecito.setArmTarget('right', new THREE.Vector3(rX, rY, rZ), new THREE.Vector3(0.75, -0.15, -0.55), lerp(0.35, 0.1, deliverPulse), -0.2);
      }

      // Hero gift floats smoothly on top of hover tray -> arcs gracefully to tree -> shimmers -> loops back!
      const trayTopPos = new THREE.Vector3(trayX, trayY + 0.90, 0.06);
      const treeDropPos = new THREE.Vector3(23.5, yFloor, 0.24);
      if (t < 0.38) {
        heroGift.position.copy(trayTopPos);
        heroGift.rotation.set(0, t * TAU * 0.5, 0);
        heroGift.scale.setScalar(0.95);
      } else if (t < 0.54) {
        const u = easeInOutSine((t - 0.38) / 0.16);
        heroGift.position.lerpVectors(trayTopPos, treeDropPos, u);
        heroGift.position.y += Math.sin(Math.PI * u) * 1.55;
        heroGift.rotation.set(0, u * TAU, Math.sin(Math.PI * u) * 0.18);
        heroGift.scale.setScalar(0.95);
      } else if (t < 0.86) {
        const landBounce = Math.sin(clamp((t - 0.54) / 0.07, 0, 1) * Math.PI) * 0.12;
        const fadeOut = t > 0.78 ? 1 - smoothstep((t - 0.78) / 0.08) : 1;
        heroGift.position.set(treeDropPos.x, treeDropPos.y + landBounce, treeDropPos.z);
        heroGift.rotation.set(0, 0.24, 0);
        heroGift.scale.setScalar(0.95 * fadeOut);
      } else {
        const fadeIn = smoothstep((t - 0.86) / 0.10);
        heroGift.position.copy(trayTopPos);
        heroGift.rotation.set(0, t * TAU * 0.5, 0);
        heroGift.scale.setScalar(0.95 * fadeIn);
      }

      // Tree lights shimmer warmly on gift arrival!
      const treeBoost = 0.78 + 0.22 * windowPulse(t, 0.50, 0.82);
      tree.updateLights(t, treeBoost);
      sparks.update(new THREE.Vector3(23.5, yFloor + 0.45, 0.35), clamp((t - 0.52) / 0.24, 0, 1));
    },
  };
}

/**
 * PROPOSAL 2: Arquitecto Código, IA & Odoo 19 — Ultra-Fluid Hovering Motion Design!
 * Tecito glides smoothly along a figure-S floating path, conducting his holographic Odoo 19 terminal
 * and sleek glassmorphic Odoo cards along emerald-cyan fiber splines into the Crystal Tech Tree!
 */
function buildProposal2(scene) {
  const yFloor = -1.52;
  scene.add(createFloorShadowCatcher(yFloor));
  scene.add(createWinterLandscape(0xe3f0ea, false));

  const snow = createSnowSystem({
    count: 58,
    xRange: [-22, 31],
    yRange: [-1.45, 2.75],
    color: 0x86efac,
    size: 0.068,
    isHexCrystal: true,
  });
  scene.add(snow.group);

  // Tecito hovering gracefully with emerald jet-ring
  const tecito = new TecitoRig({ enableScarf: false, enableHoverGlow: true, scale: 0.88 });
  scene.add(tecito.root);

  // Floating holographic Odoo 19 terminal gliding smoothly in concert with Tecito!
  const holo = createOdooHolostation();
  holo.group.scale.setScalar(1.06);
  scene.add(holo.group);

  // Sleek Emerald & Ice-Cyan dual-helix data curves flowing right into the Crystal Tree!
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.5, -0.15, 0.30),
    new THREE.Vector3(7.6, 0.92, 0.18),
    new THREE.Vector3(14.0, -0.35, 0.10),
    new THREE.Vector3(20.4, 0.80, -0.05),
    new THREE.Vector3(25.2, 0.35, -0.18),
  ]);

  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 84, 0.048, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0x1ea338,
      emissive: new THREE.Color(0x65bb36),
      emissiveIntensity: 0.76,
      transparent: true,
      opacity: 0.82,
    })
  );
  scene.add(tube);

  const curve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.5, -0.42, 0.22),
    new THREE.Vector3(7.8, -0.74, 0.06),
    new THREE.Vector3(14.2, 0.86, -0.04),
    new THREE.Vector3(20.6, -0.48, -0.12),
    new THREE.Vector3(25.2, 0.65, -0.18),
  ]);
  const tube2 = new THREE.Mesh(
    new THREE.TubeGeometry(curve2, 84, 0.036, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.68,
      transparent: true,
      opacity: 0.72,
    })
  );
  scene.add(tube2);

  // Fast glowing data pulses zipping along both fibers
  const packets = [];
  for (let i = 0; i < 10; i++) {
    const useC1 = i % 2 === 0;
    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 10),
      new THREE.MeshBasicMaterial({ color: useC1 ? 0x65bb36 : 0x38bdf8 })
    );
    scene.add(pkt);
    packets.push({ mesh: pkt, curve: useC1 ? curve : curve2, offset: i * 0.1 });
  }

  // Sleek Glassmorphic 3D Odoo Cards gliding cleanly facing viewer!
  const glassCards = [
    { mesh: createGlassCardBadge('Odoo 19', 'ENTERPRISE', '#714b67'), offset: 0.02, curve: curve },
    { mesh: createGlassCardBadge('IA Agents', 'AUTOMATION', '#65bb36'), offset: 0.35, curve: curve2 },
    { mesh: createGlassCardBadge('CRM · ERP', 'CLOUD SYNC', '#017e84'), offset: 0.68, curve: curve },
  ];
  for (const gc of glassCards) {
    scene.add(gc.mesh);
  }

  // Gorgeous Frosted Emerald Crystal Tech Tree on right!
  const crystalTree = createCrystalTechTree({ height: 3.72 });
  crystalTree.group.position.set(26.4, yFloor, -0.22);
  scene.add(crystalTree.group);

  const treeSparks = createSparklePool(16, [0x65bb36, 0x38bdf8, 0xffffff]);
  scene.add(treeSparks.group);

  return {
    update(t) {
      snow.update(t);
      holo.drawCodeScreen(t);

      // Fluid continuous hovering sweep for Tecito (smooth figure-S, NEVER frozen!)
      const sweepX = -5.6 + Math.sin(t * TAU) * 2.1;
      const sweepY = yFloor + 0.16 + Math.sin(t * TAU * 2) * 0.11;
      const velX = Math.cos(t * TAU) * 0.85;

      const celebrate = windowRamp(t, 0.54, 0.64) * (1 - windowRamp(t, 0.84, 0.96));
      tecito.root.position.set(sweepX, sweepY + celebrate * Math.abs(Math.sin(t * TAU * 6)) * 0.10, 0.24);
      tecito.root.rotation.y = lerp(0.42 + velX * 0.12, 0.08, celebrate);

      if (tecito.hoverRing) {
        tecito.hoverRing.scale.setScalar(0.95 + Math.sin(t * TAU * 6) * 0.12);
        tecito.hoverRing.material.opacity = 0.45 + 0.25 * Math.sin(t * TAU * 4);
      }

      // Holographic terminal orbits smoothly alongside Tecito with gentle float!
      holo.group.position.set(
        -0.4 + Math.sin(t * TAU - 0.5) * 0.75,
        yFloor + Math.sin(t * TAU * 2 - 0.6) * 0.09,
        0.34
      );
      holo.group.rotation.y = -0.14 + Math.sin(t * TAU) * 0.08;

      // Data pulses & Glassmorphic cards flow smoothly into the Crystal Tree
      for (const pk of packets) {
        const u = (t * 2 + pk.offset) % 1;
        pk.mesh.position.copy(pk.curve.getPointAt(u));
        const vis = smoothstep(Math.min(u / 0.08, (1 - u) / 0.08));
        pk.mesh.scale.setScalar(vis);
      }

      for (const gc of glassCards) {
        const u = (t + gc.offset) % 1;
        gc.mesh.position.copy(gc.curve.getPointAt(u));
        gc.mesh.position.z += 0.40;
        // Gentle floating tilt while remaining 100% readable facing camera!
        gc.mesh.rotation.y = Math.sin(u * TAU * 1.5) * 0.12;
        gc.mesh.rotation.z = Math.cos(u * TAU * 1.5) * 0.04;
        const fade = smoothstep(Math.min(u / 0.09, (1 - u) / 0.09));
        gc.mesh.scale.setScalar(1.04 * fade);
      }

      const deployGlow = windowPulse(t, 0.50, 0.88);
      crystalTree.update(t, deployGlow);
      treeSparks.update(new THREE.Vector3(26.4, 1.90, -0.10), clamp((t - 0.54) / 0.24, 0, 1));

      // Expressive face & fluid orchestrating IK arms
      const isStars = t > 0.58 && t < 0.84;
      tecito.setFace({
        mode: isStars ? 'stars' : 'focus',
        lookX: isStars ? 0 : 0.28,
        lookY: isStars ? 0.10 : 0.02,
        blink: windowPulse(t, 0.26, 0.30),
        scanPhase: t * 3,
      });

      const legWave = Math.sin(t * TAU * 2) * 0.12;
      tecito.setLowerBodyPose({
        leftHipX: -0.18 + legWave,
        leftKneeX: 0.26,
        rightHipX: -0.12 - legWave,
        rightKneeX: 0.20,
        pelvisY: 1.05,
        pelvisRoll: -velX * 0.08,
        squashY: 1.0 + Math.cos(t * TAU * 2) * 0.02,
        spinePitch: lerp(0.08, -0.04, celebrate),
        spineRoll: -velX * 0.06,
        headRoll: Math.sin(t * TAU * 2) * 0.055,
        hatBounce: Math.cos(t * TAU * 2) * 0.28 + celebrate * 0.35,
        hatLagX: -velX * 0.55,
      });

      // Fluid conducting gestures (guiding code streams -> wide joyful celebrate!)
      const condL = new THREE.Vector3(
        -0.72 + Math.sin(t * TAU * 2) * 0.16,
        0.42 + Math.cos(t * TAU * 2) * 0.18,
        0.54
      );
      const condR = new THREE.Vector3(
        0.92 + Math.cos(t * TAU * 3) * 0.18,
        0.56 + Math.sin(t * TAU * 3) * 0.22,
        0.58
      );

      const cheerL = new THREE.Vector3(-1.12, 1.04 + Math.sin(t * TAU * 6) * 0.08, 0.42);
      const cheerR = new THREE.Vector3(1.12, 1.08 + Math.cos(t * TAU * 6) * 0.08, 0.42);

      tecito.setArmTarget(
        'left',
        condL.lerp(cheerL, celebrate),
        new THREE.Vector3(-0.78, 0.15 - celebrate * 0.55, -0.55),
        lerp(0.28, 0.12, celebrate),
        0.2
      );
      tecito.setArmTarget(
        'right',
        condR.lerp(cheerR, celebrate),
        new THREE.Vector3(0.78, 0.15 - celebrate * 0.55, -0.55),
        lerp(0.22, 0.12, celebrate),
        -0.2
      );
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
