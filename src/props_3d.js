import * as THREE from 'three';
import { TAU, clamp, loopWave } from './math_ik.js';

export function createGiftBox({
  boxColor = 0xc81624,
  ribbonColor = 0xf8fafc,
  size = 0.65,
} = {}) {
  const g = new THREE.Group();

  const matBox = new THREE.MeshPhysicalMaterial({
    color: boxColor,
    roughness: 0.30,
    metalness: 0.05,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
  });

  const matRibbon = new THREE.MeshPhysicalMaterial({
    color: ribbonColor,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 0.5,
  });

  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.84, size), matBox);
  box.position.y = size * 0.42;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(size * 1.07, size * 0.18, size * 1.07),
    matBox
  );
  lid.position.y = size * 0.80;
  lid.castShadow = true;
  g.add(lid);

  const rib1 = new THREE.Mesh(
    new THREE.BoxGeometry(size * 1.09, size * 0.92, size * 0.16),
    matRibbon
  );
  rib1.position.y = size * 0.46;
  g.add(rib1);

  const rib2 = new THREE.Mesh(
    new THREE.BoxGeometry(size * 0.16, size * 0.92, size * 1.09),
    matRibbon
  );
  rib2.position.y = size * 0.46;
  g.add(rib2);

  const bowGroup = new THREE.Group();
  bowGroup.position.y = size * 0.92;
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(size * 0.13, size * 0.036, 10, 18),
      matRibbon
    );
    const angle = (i / 4) * TAU + Math.PI / 4;
    loop.rotation.y = angle;
    loop.rotation.x = 0.55;
    loop.position.set(Math.cos(angle) * size * 0.10, 0.04, Math.sin(angle) * size * 0.10);
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.075, 10, 10), matRibbon);
  bowGroup.add(knot);
  g.add(bowGroup);

  return g;
}

export function createStarMesh(radius = 0.34, color = 0xfff3c4, emissive = 0xfde68a) {
  const shape = new THREE.Shape();
  const points = 5;
  const outer = radius;
  const inner = radius * 0.44;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: radius * 0.28,
    bevelEnabled: true,
    bevelThickness: radius * 0.09,
    bevelSize: radius * 0.07,
    bevelSegments: 3,
  });
  geo.center();

  const mat = new THREE.MeshPhysicalMaterial({
    color,
    emissive: new THREE.Color(emissive),
    emissiveIntensity: 0.72,
    roughness: 0.16,
    metalness: 0.72,
    clearcoat: 0.8,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Builds an organic scalloped pine-bough cone tier (wavy branch lobes + soft flared lip)
 * so the Christmas tree looks sculpted and lush instead of flat cones!
 */
function createScallopedBoughGeo(radius, height, lobes = 10, radialSegs = 40, heightSegs = 6) {
  const geo = new THREE.ConeGeometry(radius, height, radialSegs, heightSegs, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.02) {
      const u = (height * 0.5 - y) / height; // 0 at apex, 1 at base skirt
      const theta = Math.atan2(z, x);
      const lobeWave = 1 + 0.13 * Math.sin(theta * lobes) * Math.pow(u, 0.8);
      const flare = 1 + 0.08 * u * u;
      const droop = -0.14 * Math.pow(u, 2.0) * (0.65 + 0.35 * Math.sin(theta * lobes));
      pos.setXYZ(i, x * lobeWave * flare, y + droop, z * lobeWave * flare);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * High-craft Snow-Dusted Christmas Tree with organic pine tiers, ornaments, fairy lights & gifts.
 */
export function createChristmasTree({
  style = 'lush', // 'lush' | 'tech'
  height = 3.75,
} = {}) {
  const g = new THREE.Group();
  const scaleFactor = height / 3.75;
  g.scale.setScalar(scaleFactor);

  // Trunk
  const matTrunk = new THREE.MeshStandardMaterial({ color: 0x4b2e1e, roughness: 0.88 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.55, 16), matTrunk);
  trunk.position.y = 0.27;
  trunk.castShadow = true;
  g.add(trunk);

  // Subtle snowy base skirt under tree
  const snowSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.48, 0.12, 28),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.82 })
  );
  snowSkirt.position.y = 0.06;
  snowSkirt.receiveShadow = true;
  g.add(snowSkirt);

  const foliageDeep = style === 'tech' ? 0x134e35 : 0x0f4c29;
  const foliageMid = style === 'tech' ? 0x1c6b48 : 0x166534;
  const matDeep = new THREE.MeshPhysicalMaterial({
    color: foliageDeep,
    roughness: 0.58,
    metalness: 0.04,
    clearcoat: 0.18,
  });
  const matMid = new THREE.MeshPhysicalMaterial({
    color: foliageMid,
    roughness: 0.54,
    metalness: 0.04,
    clearcoat: 0.22,
  });
  const matSnowTip = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.86,
  });

  // 5 lush overlapping scalloped pine tiers
  const tiers = [
    { r: 1.32, h: 1.15, y: 0.96, lobes: 11, rot: 0.0, mat: matDeep },
    { r: 1.12, h: 1.05, y: 1.48, lobes: 10, rot: 0.28, mat: matMid },
    { r: 0.90, h: 0.95, y: 1.98, lobes: 9, rot: 0.56, mat: matDeep },
    { r: 0.68, h: 0.84, y: 2.46, lobes: 8, rot: 0.18, mat: matMid },
    { r: 0.45, h: 0.72, y: 2.92, lobes: 7, rot: 0.45, mat: matDeep },
  ];

  for (const t of tiers) {
    const tierGeo = createScallopedBoughGeo(t.r, t.h, t.lobes);
    const tierMesh = new THREE.Mesh(tierGeo, t.mat);
    tierMesh.position.y = t.y;
    tierMesh.rotation.y = t.rot;
    tierMesh.castShadow = true;
    tierMesh.receiveShadow = true;
    g.add(tierMesh);

    // Subtle frosted snow caps on branch lobe tips
    for (let k = 0; k < t.lobes; k++) {
      if (k % 2 === 0) {
        const a = (k / t.lobes) * TAU + t.rot;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085 * (t.r / 1.1), 8, 8), matSnowTip);
        cap.scale.set(1.4, 0.55, 1.1);
        cap.position.set(
          Math.cos(a) * t.r * 1.04,
          t.y - t.h * 0.48,
          Math.sin(a) * t.r * 1.04
        );
        g.add(cap);
      }
    }
  }

  // Glossy metallic Christmas ornaments (Crimson, Pearl White, TECH Lime Green, Ice Silver)
  const ornColors = [0xd11626, 0xf8fafc, 0x65bb36, 0xe2e8f0];
  for (let i = 0; i < 16; i++) {
    const u = 0.12 + (i / 16) * 0.76;
    const a = i * 2.25;
    const r = (1.28 * (1 - u * 0.74)) + 0.08;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 16, 14),
      new THREE.MeshPhysicalMaterial({
        color: ornColors[i % ornColors.length],
        roughness: 0.12,
        metalness: 0.65,
        clearcoat: 1.0,
      })
    );
    orb.position.set(Math.cos(a) * r, 0.65 + u * 2.38, Math.sin(a) * r);
    orb.castShadow = true;
    g.add(orb);
  }

  // Delicate warm candlelight & emerald/ruby fairy lights spiraled through branches
  const lightBulbs = [];
  const spiralPts = [];
  const bulbColors = [0xfff3c4, 0xff4d5a, 0x86efac, 0xffffff];
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const y = 0.56 + u * 2.58;
    const rad = (1.30 * (1 - u * 0.77)) + 0.08;
    const angle = u * TAU * 3.4;
    spiralPts.push(new THREE.Vector3(Math.cos(angle) * rad, y, Math.sin(angle) * rad));
  }

  const wireCurve = new THREE.CatmullRomCurve3(spiralPts);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 72, 0.015, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35, metalness: 0.6 })
  );
  g.add(wireMesh);

  for (let i = 1; i < steps; i += 2) {
    const pt = spiralPts[i];
    const col = bulbColors[i % bulbColors.length];
    const matBulb = new THREE.MeshStandardMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: 1.15,
      roughness: 0.15,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), matBulb);
    bulb.position.copy(pt);
    g.add(bulb);
    lightBulbs.push({ mesh: bulb, mat: matBulb, u: i / steps, phase: i * 0.45 });
  }

  // Top luminous platinum-champagne star
  const star = createStarMesh(0.30, 0xfff8dc, 0xfde68a);
  star.position.y = 3.48;
  g.add(star);

  // Luxury wrapped gifts around base (Crimson + Snow White + TECH Emerald — NO yellow!)
  const giftSpecs = [
    { x: -0.98, z: 0.38, size: 0.50, box: 0xc81624, rib: 0xf8fafc },
    { x: -0.40, z: 0.68, size: 0.42, box: 0xf8fafc, rib: 0xc81624 },
    { x: 0.68, z: 0.50, size: 0.48, box: 0x65bb36, rib: 0xf8fafc },
  ];
  for (const gs of giftSpecs) {
    const gift = createGiftBox({ boxColor: gs.box, ribbonColor: gs.rib, size: gs.size });
    gift.position.set(gs.x, 0, gs.z);
    gift.rotation.y = gs.x * 0.35;
    g.add(gift);
  }

  return {
    group: g,
    star,
    lightBulbs,
    updateLights(t, cascadeLevel = 1.0) {
      star.rotation.y = loopWave(t, 1) * 0.32;
      const starGlow = 0.6 + 0.4 * Math.sin(TAU * 3 * t);
      star.material.emissiveIntensity = 0.45 + 0.75 * cascadeLevel * starGlow;

      for (const b of lightBulbs) {
        const active = b.u <= cascadeLevel ? 1.0 : 0.15;
        const twinkle = 0.55 + 0.45 * Math.sin(TAU * 4 * t + b.phase);
        b.mat.emissiveIntensity = active * (0.55 + 1.1 * twinkle);
        b.mesh.scale.setScalar(0.88 + 0.26 * twinkle * active);
      }
    },
  };
}

/**
 * Cute TECH Holiday Gift-Delivery Drone (replaces boat in Proposal 1!)
 */
export function createTechGiftDrone() {
  const g = new THREE.Group();

  const matWhite = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.25, clearcoat: 0.6 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x1a221e, roughness: 0.4, metalness: 0.35 });
  const matGreenGlow = new THREE.MeshStandardMaterial({
    color: 0x65bb36,
    emissive: new THREE.Color(0x65bb36),
    emissiveIntensity: 1.1,
  });

  // Central rounded body pod
  const pod = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), matWhite);
  pod.scale.set(1.35, 0.72, 1.0);
  pod.castShadow = true;
  g.add(pod);

  const visorRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 10, 24), matGreenGlow);
  visorRing.rotation.x = Math.PI / 2;
  visorRing.scale.set(1.35, 1.0, 1.0);
  g.add(visorRing);

  // 2 rotor arms + spinning glowing green rings
  const rotors = [];
  for (const sx of [-0.46, 0.46]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.055), matDark);
    arm.position.set(sx * 0.7, 0.05, 0);
    g.add(arm);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 8, 22), matGreenGlow);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(sx, 0.12, 0);
    g.add(ring);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.015, 0.035), matDark);
    blade.position.set(sx, 0.12, 0);
    g.add(blade);
    rotors.push(blade);
  }

  // Cute Santa bow accent on top of drone
  const hatDot = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.22, 14),
    new THREE.MeshStandardMaterial({ color: 0xc81624, roughness: 0.75 })
  );
  hatDot.position.set(0, 0.27, 0);
  hatDot.rotation.z = -0.22;
  g.add(hatDot);

  // Suspended crimson-white Christmas gift box underneath
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 6), matDark);
  cable.position.y = -0.26;
  g.add(cable);

  const gift = createGiftBox({ boxColor: 0xc81624, ribbonColor: 0xf8fafc, size: 0.36 });
  gift.position.y = -0.72;
  g.add(gift);

  return {
    group: g,
    animate(t) {
      for (const r of rotors) {
        r.rotation.y = t * TAU * 16;
      }
      gift.rotation.z = Math.sin(t * TAU * 3) * 0.08;
    },
  };
}

/**
 * Refined Sculpted Christmas Sleigh & Reindeer (Crimson + Champagne Silver + Warm Reindeer)
 */
export function createSleighAndReindeer() {
  const g = new THREE.Group();

  const matRed = new THREE.MeshPhysicalMaterial({
    color: 0xc41422,
    roughness: 0.28,
    clearcoat: 0.65,
  });
  const matSilver = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.20,
    metalness: 0.75,
    emissive: new THREE.Color(0x94a3b8),
    emissiveIntensity: 0.18,
  });
  const matDeer = new THREE.MeshStandardMaterial({
    color: 0x6b4c35,
    roughness: 0.58,
    metalness: 0.1,
  });

  // Curved sleigh silhouette via ExtrudeGeometry
  const sleighShape = new THREE.Shape();
  sleighShape.moveTo(-0.62, 0.20);
  sleighShape.quadraticCurveTo(-0.68, 0.68, -0.40, 0.76);
  sleighShape.quadraticCurveTo(-0.28, 0.45, 0.10, 0.42);
  sleighShape.lineTo(0.55, 0.48);
  sleighShape.quadraticCurveTo(0.62, 0.22, 0.44, 0.18);
  sleighShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(sleighShape, {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  hullGeo.translate(0, 0, -0.24);
  const hull = new THREE.Mesh(hullGeo, matRed);
  hull.castShadow = true;
  g.add(hull);

  // Curved silver runners
  for (const rz of [-0.22, 0.22]) {
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.72, 0.10, rz),
      new THREE.Vector3(-0.20, 0.05, rz),
      new THREE.Vector3(0.45, 0.06, rz),
      new THREE.Vector3(0.75, 0.24, rz),
    ]);
    const runner = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 16, 0.028, 8, false), matSilver);
    g.add(runner);
  }

  // Gifts tucked neatly inside sleigh
  const g1 = createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xf8fafc, size: 0.34 });
  g1.position.set(-0.18, 0.42, 0.04);
  g.add(g1);
  const g2 = createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0xc41422, size: 0.28 });
  g2.position.set(0.18, 0.42, -0.05);
  g.add(g2);

  // Two sleek leaping reindeer
  const deers = [];
  for (let d = 0; d < 2; d++) {
    const deer = new THREE.Group();
    deer.position.set(1.38 + d * 0.78, 0.14 + d * 0.06, d === 0 ? 0.12 : -0.10);

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.34, 6, 12), matDeer);
    body.rotation.z = Math.PI / 2;
    body.position.y = 0.30;
    deer.add(body);

    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.025, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0xc41422 })
    );
    collar.rotation.y = Math.PI / 2;
    collar.position.set(0.16, 0.34, 0);
    deer.add(collar);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 0.28, 10), matDeer);
    neck.position.set(0.22, 0.46, 0);
    neck.rotation.z = -0.45;
    deer.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), matDeer);
    head.scale.set(1.35, 0.88, 0.85);
    head.position.set(0.33, 0.60, 0);
    deer.add(head);

    for (const az of [-0.065, 0.065]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.26, 6), matSilver);
      ant.position.set(0.29, 0.78, az);
      ant.rotation.z = 0.22;
      ant.rotation.x = az * 2.2;
      deer.add(ant);
    }

    if (d === 1) {
      const nose = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0xff2233,
          emissive: new THREE.Color(0xff1e2d),
          emissiveIntensity: 1.9,
        })
      );
      nose.position.set(0.48, 0.60, 0);
      deer.add(nose);
    }

    const legs = [];
    for (const lx of [-0.14, 0.14]) {
      for (const lz of [-0.065, 0.065]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.26, 6), matDeer);
        leg.position.set(lx, 0.15, lz);
        deer.add(leg);
        legs.push({ mesh: leg, isFront: lx > 0 });
      }
    }
    g.add(deer);
    deers.push({ deer, legs });
  }

  const reinCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 0.48, 0),
    new THREE.Vector3(2.35, 0.55, -0.05),
  ]);
  const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 12, 0.014, 6, false), matSilver);
  g.add(rein);

  return {
    group: g,
    animate(t) {
      for (let i = 0; i < deers.length; i++) {
        const { deer, legs } = deers[i];
        const phase = i * 0.9;
        deer.position.y = 0.14 + i * 0.06 + loopWave(t, 4, phase) * 0.05;
        deer.rotation.z = loopWave(t, 4, phase + 0.6) * 0.08;
        for (const l of legs) {
          l.mesh.rotation.z = loopWave(t, 4, phase + (l.isFront ? 0 : Math.PI)) * 0.42;
        }
      }
    },
  };
}

/**
 * Cute Detailed 3D Snowman with coal eyes, smile, carrot nose, scarf, twig arms & top hat
 */
export function createDetailedSnowman() {
  const snowman = new THREE.Group();
  const snowMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.72, clearcoat: 0.25 });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
  const twigMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });

  const smBottom = new THREE.Mesh(new THREE.SphereGeometry(0.60, 22, 18), snowMat);
  smBottom.position.y = 0.50;
  smBottom.castShadow = true;
  snowman.add(smBottom);

  const smMid = new THREE.Mesh(new THREE.SphereGeometry(0.44, 22, 18), snowMat);
  smMid.position.y = 1.22;
  smMid.castShadow = true;
  snowman.add(smMid);

  const smHead = new THREE.Mesh(new THREE.SphereGeometry(0.33, 22, 18), snowMat);
  smHead.position.y = 1.80;
  smHead.castShadow = true;
  snowman.add(smHead);

  // Coat coal buttons
  for (const by of [1.10, 1.32]) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), coalMat);
    btn.position.set(0, by, 0.43);
    snowman.add(btn);
  }

  // Coal eyes
  for (const ex of [-0.11, 0.11]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), coalMat);
    eye.position.set(ex, 1.87, 0.30);
    snowman.add(eye);
  }

  // Smiling coal dots
  for (let i = -2; i <= 2; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), coalMat);
    dot.position.set(i * 0.055, 1.70 + (i * i) * 0.008, 0.31);
    snowman.add(dot);
  }

  // Carrot nose
  const smCarrot = new THREE.Mesh(
    new THREE.ConeGeometry(0.052, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
  );
  smCarrot.rotation.x = Math.PI / 2;
  smCarrot.position.set(0, 1.80, 0.38);
  snowman.add(smCarrot);

  // Cozy crimson scarf + tail
  const smScarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.29, 0.078, 12, 22),
    new THREE.MeshStandardMaterial({ color: 0xc41624, roughness: 0.72 })
  );
  smScarf.rotation.x = Math.PI / 2;
  smScarf.position.y = 1.54;
  snowman.add(smScarf);

  const smTail = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.32, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xc41624, roughness: 0.72 })
  );
  smTail.position.set(0.24, 1.38, 0.22);
  smTail.rotation.z = 0.25;
  snowman.add(smTail);

  // Cute twig arms with red mittens
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.48, 8), twigMat);
    arm.position.set(side * 0.56, 1.32, 0.05);
    arm.rotation.z = side * -0.95;
    snowman.add(arm);

    const mitten = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x65bb36, roughness: 0.65 })
    );
    mitten.position.set(side * 0.76, 1.44, 0.05);
    snowman.add(mitten);
  }

  // Top hat with crimson & green holiday band
  const smHatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.055, 20), coalMat);
  smHatBrim.position.y = 2.08;
  snowman.add(smHatBrim);
  const smHatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.38, 20), coalMat);
  smHatTop.position.y = 2.29;
  snowman.add(smHatTop);
  const smHatBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.265, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0xc41624, roughness: 0.45 })
  );
  smHatBand.position.y = 2.14;
  snowman.add(smHatBand);

  return snowman;
}

/**
 * Soft 3D rolling snow mounds strictly above yFloor (-1.50) so they NEVER bleed over the dark footer bar.
 */
export function createSnowHorizonHills(tint = 0xe9f3ed) {
  const g = new THREE.Group();
  const matHill = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 0.92,
    metalness: 0.0,
  });

  const shape = new THREE.Shape();
  shape.moveTo(-24, -1.50);
  shape.lineTo(-24, -1.25);
  shape.quadraticCurveTo(-15, -0.78, -6, -1.28);
  shape.quadraticCurveTo(4, -0.68, 14, -1.26);
  shape.quadraticCurveTo(23, -0.74, 33, -1.22);
  shape.lineTo(33, -1.50);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.4,
    bevelEnabled: false,
    curveSegments: 24,
  });
  const ridge = new THREE.Mesh(geo, matHill);
  ridge.position.z = -2.6;
  g.add(ridge);

  // Second softer distant ridge slightly taller & lighter
  const shape2 = new THREE.Shape();
  shape2.moveTo(-24, -1.50);
  shape2.lineTo(-24, -1.10);
  shape2.quadraticCurveTo(-9, -0.58, 2, -1.16);
  shape2.quadraticCurveTo(15, -0.52, 33, -1.14);
  shape2.lineTo(33, -1.50);
  shape2.closePath();

  const matHillBack = new THREE.MeshStandardMaterial({
    color: 0xf1f7f4,
    roughness: 0.95,
  });
  const ridge2 = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape2, { depth: 0.3, bevelEnabled: false, curveSegments: 24 }),
    matHillBack
  );
  ridge2.position.z = -3.4;
  g.add(ridge2);

  return g;
}

/**
 * Odoo 19 Curved Holographic Terminal (TECH Green + Ice Cyan + Odoo Plum, zero garish yellow!)
 */
export function createOdooHolostation() {
  const group = new THREE.Group();

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const drawCodeScreen = (t) => {
    ctx.fillStyle = '#0b1813';
    ctx.fillRect(0, 0, 640, 360);

    ctx.fillStyle = '#12281e';
    ctx.fillRect(0, 0, 640, 62);

    const dots = ['#ef4444', '#e2e8f0', '#65bb36'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = dots[i];
      ctx.beginPath();
      ctx.arc(28 + i * 26, 31, 9, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = '#714b67';
    ctx.beginPath();
    ctx.roundRect(452, 13, 168, 36, 10);
    ctx.fill();
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('ODOO 19', 488, 39);

    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText('navidad_ia.py', 110, 39);

    const lines = [
      { text: 'class TechNavidad(Model):', color: '#65bb36' },
      { text: '  odoo = "19 Enterprise"', color: '#f8fafc' },
      { text: '  def regalar_ia(self):', color: '#38bdf8' },
      { text: '    return deploy(2027)', color: '#86efac' },
    ];

    const charProgress = clamp((t % 1) * 1.45, 0.22, 1.0);
    const totalChars = lines.reduce((acc, l) => acc + l.text.length, 0);
    let budget = Math.floor(totalChars * charProgress);

    ctx.font = 'bold 29px "JetBrains Mono", monospace';
    lines.forEach((line, idx) => {
      const show = Math.max(0, Math.min(line.text.length, budget));
      budget -= line.text.length;
      const snippet = line.text.slice(0, show);
      ctx.fillStyle = '#475569';
      ctx.fillText(`${idx + 1}`, 18, 114 + idx * 47);
      ctx.fillStyle = line.color;
      ctx.fillText(snippet, 54, 114 + idx * 47);
    });

    const readyPulse = clamp((t - 0.50) / 0.16, 0, 1);
    ctx.fillStyle = readyPulse > 0.5 ? '#166534' : '#1e293b';
    ctx.beginPath();
    ctx.roundRect(22, 294, 596, 50, 12);
    ctx.fill();
    ctx.strokeStyle = readyPulse > 0.5 ? '#65bb36' : '#334155';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '800 24px "JetBrains Mono", monospace';
    ctx.fillStyle = readyPulse > 0.5 ? '#dcfce7' : '#cbd5e1';
    ctx.fillText(
      readyPulse > 0.5 ? '✓ ODOO + IA · 2027 READY' : '⚡ BUILDING ODOO MODULES...',
      44,
      328
    );

    tex.needsUpdate = true;
  };

  drawCodeScreen(0.5);

  const screenMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.88,
    roughness: 0.18,
    metalness: 0.1,
  });

  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x16221c,
    roughness: 0.24,
    metalness: 0.45,
    clearcoat: 0.65,
  });

  const monitor = new THREE.Group();
  monitor.position.set(0, 1.52, 0.22);
  monitor.rotation.x = -0.14;
  monitor.rotation.y = -0.18;

  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.54, 0.10), bezelMat);
  frame.castShadow = true;
  monitor.add(frame);

  const display = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 1.38), screenMat);
  display.position.z = 0.056;
  monitor.add(display);

  // Cute festive crimson berry ornament on top-right monitor bezel
  const cornerGiftBow = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xc81624, emissive: 0x45050b })
  );
  cornerGiftBow.position.set(1.24, 0.72, 0.06);
  monitor.add(cornerGiftBow);

  group.add(monitor);

  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.22, 0.86, 0.72);
  kbGroup.rotation.x = 0.25;
  kbGroup.rotation.y = -0.12;
  const kbBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.08, 0.56),
    new THREE.MeshPhysicalMaterial({
      color: 0x182b22,
      roughness: 0.22,
      metalness: 0.2,
      transparent: true,
      opacity: 0.90,
    })
  );
  kbGroup.add(kbBase);

  const keyMat = new THREE.MeshStandardMaterial({
    color: 0x65bb36,
    emissive: new THREE.Color(0x65bb36),
    emissiveIntensity: 0.62,
  });
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 6; c++) {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.16), keyMat);
      k.position.set(-0.55 + c * 0.22, 0.05, -0.11 + r * 0.22);
      kbGroup.add(k);
    }
  }
  group.add(kbGroup);

  return { group, monitor, kbGroup, drawCodeScreen };
}

export function createOdooCubeBadge(label, colorHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 256, 256);

  // Crisp festive snow-white satin ribbon band
  ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.fillRect(112, 0, 32, 256);
  ctx.fillRect(0, 112, 256, 32);

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(40, 72, 176, 112, 24);
  ctx.fill();
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex,
    roughness: 0.22,
    metalness: 0.15,
    clearcoat: 0.6,
  });
  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.66, 0.66), mat);
  cube.castShadow = true;
  return cube;
}

export function createSnowSystem({
  count = 55,
  xRange = [-18, 31],
  yRange = [-1.75, 2.65],
  zRange = [-3.0, 2.2],
  color = 0xffffff,
  size = 0.075,
  isHexCrystal = false,
} = {}) {
  const group = new THREE.Group();
  const geo = isHexCrystal
    ? new THREE.OctahedronGeometry(size, 0)
    : new THREE.SphereGeometry(size, 8, 8);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.85,
  });

  const flakes = [];
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 43758.5453;
    const s3 = Math.sin(i * 39.425) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const r2 = s2 - Math.floor(s2);
    const r3 = s3 - Math.floor(s3);

    const mesh = new THREE.Mesh(geo, mat);
    const scale = 0.55 + r3 * 0.95;
    mesh.scale.setScalar(scale);

    const baseX = xRange[0] + r1 * (xRange[1] - xRange[0]);
    const baseYFrac = r2;
    const baseZ = zRange[0] + ((i * 0.618033) % 1) * (zRange[1] - zRange[0]);
    const fallCycles = 1 + (i % 2);

    group.add(mesh);
    flakes.push({ mesh, baseX, baseYFrac, baseZ, fallCycles, phase: r1 * TAU });
  }

  return {
    group,
    update(t) {
      const span = yRange[1] - yRange[0];
      for (const f of flakes) {
        const yFrac = (((f.baseYFrac - t * f.fallCycles) % 1) + 1) % 1;
        f.mesh.position.y = yRange[0] + yFrac * span;
        f.mesh.position.x = f.baseX + Math.sin(TAU * t + f.phase) * 0.35;
        f.mesh.position.z = f.baseZ;
        if (isHexCrystal) {
          f.mesh.rotation.y = TAU * t + f.phase;
          f.mesh.rotation.x = TAU * t * 0.5;
        }
      }
    },
  };
}
