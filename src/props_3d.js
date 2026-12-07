import * as THREE from 'three';
import { TAU, clamp, loopWave } from './math_ik.js';

function createGlowTexture(innerRgba = 'rgba(255, 250, 220, 1)', midRgba = 'rgba(134, 239, 172, 0.35)') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.35, midRgba);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const WARM_GLOW_TEX = createGlowTexture('rgba(255, 252, 225, 0.95)', 'rgba(254, 240, 138, 0.35)');
const EMERALD_GLOW_TEX = createGlowTexture('rgba(220, 255, 225, 0.95)', 'rgba(101, 187, 54, 0.40)');

export function createGiftBox({
  boxColor = 0x166534,
  ribbonColor = 0xf8fafc,
  size = 0.65,
} = {}) {
  const g = new THREE.Group();

  const matBox = new THREE.MeshPhysicalMaterial({
    color: boxColor,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.5,
    clearcoatRoughness: 0.18,
  });

  const matRibbon = new THREE.MeshPhysicalMaterial({
    color: ribbonColor,
    roughness: 0.22,
    metalness: 0.38,
    clearcoat: 0.6,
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
    new THREE.BoxGeometry(size * 1.09, size * 0.92, size * 0.15),
    matRibbon
  );
  rib1.position.y = size * 0.46;
  g.add(rib1);

  const rib2 = new THREE.Mesh(
    new THREE.BoxGeometry(size * 0.15, size * 0.92, size * 1.09),
    matRibbon
  );
  rib2.position.y = size * 0.46;
  g.add(rib2);

  const bowGroup = new THREE.Group();
  bowGroup.position.y = size * 0.92;
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(size * 0.125, size * 0.034, 10, 18),
      matRibbon
    );
    const angle = (i / 4) * TAU + Math.PI / 4;
    loop.rotation.y = angle;
    loop.rotation.x = 0.55;
    loop.position.set(Math.cos(angle) * size * 0.10, 0.04, Math.sin(angle) * size * 0.10);
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.072, 10, 10), matRibbon);
  bowGroup.add(knot);
  g.add(bowGroup);

  return g;
}

export function createStarMesh(radius = 0.34, color = 0xfff8dc, emissive = 0xfef08a) {
  const shape = new THREE.Shape();
  const points = 5;
  const outer = radius;
  const inner = radius * 0.43;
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
    depth: radius * 0.24,
    bevelEnabled: true,
    bevelThickness: radius * 0.08,
    bevelSize: radius * 0.06,
    bevelSegments: 3,
  });
  geo.center();

  const mat = new THREE.MeshPhysicalMaterial({
    color,
    emissive: new THREE.Color(emissive),
    emissiveIntensity: 0.78,
    roughness: 0.16,
    metalness: 0.65,
    clearcoat: 0.85,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Smooth bell-flared Pixar/Blender Nordic Spruce bough tier via LatheGeometry.
 * Zero jagged stripes, zero blocky seams — clean, plush, designer-grade silhouette!
 */
function createBellSpruceTierGeo(bottomRadius, topRadius, height) {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(bottomRadius * 0.92, 0.0),
    new THREE.Vector2(bottomRadius, height * 0.06),
    new THREE.Vector2(bottomRadius * 0.94, height * 0.18),
    new THREE.Vector2(bottomRadius * 0.72, height * 0.48),
    new THREE.Vector2(bottomRadius * 0.44, height * 0.76),
    new THREE.Vector2(topRadius, height),
    new THREE.Vector2(0.0, height),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

/**
 * Designer Stylized Nordic Christmas Tree (Smooth Layered Spruce + Frosted Rims + Warm Halo Fairy Lights)
 */
export function createNordicChristmasTree({ height = 3.72 } = {}) {
  const g = new THREE.Group();
  const scaleFactor = height / 3.72;
  g.scale.setScalar(scaleFactor);

  // Clean wooden trunk + subtle snow base mound
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.21, 0.56, 18),
    new THREE.MeshStandardMaterial({ color: 0x543825, roughness: 0.86 })
  );
  trunk.position.y = 0.28;
  trunk.castShadow = true;
  g.add(trunk);

  // 4 overlapping smooth bell-curved spruce tiers in rich emerald gradient
  const tiers = [
    { br: 1.24, tr: 0.16, h: 1.18, y: 0.44, col: 0x0f4c2b },
    { br: 1.00, tr: 0.13, h: 1.08, y: 1.12, col: 0x156238 },
    { br: 0.76, tr: 0.10, h: 0.98, y: 1.78, col: 0x1c7845 },
    { br: 0.50, tr: 0.02, h: 0.88, y: 2.40, col: 0x249152 },
  ];

  const matSnowTrim = new THREE.MeshPhysicalMaterial({
    color: 0xf4faf7,
    roughness: 0.72,
    clearcoat: 0.25,
  });

  for (const t of tiers) {
    const mat = new THREE.MeshPhysicalMaterial({
      color: t.col,
      roughness: 0.48,
      metalness: 0.03,
      clearcoat: 0.22,
      clearcoatRoughness: 0.45,
    });
    const mesh = new THREE.Mesh(createBellSpruceTierGeo(t.br, t.tr, t.h), mat);
    mesh.position.y = t.y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);

    // Subtle sculpted frost rim hugging the lower curved lip of each tier cleanly!
    const frostRim = new THREE.Mesh(
      new THREE.TorusGeometry(t.br * 0.96, 0.036, 10, 36),
      matSnowTrim
    );
    frostRim.rotation.x = Math.PI / 2;
    frostRim.position.y = t.y + 0.06;
    g.add(frostRim);
  }

  // Sleek metallic ornaments (Pearl White, TECH Lime, Ice Silver, Soft Champagne)
  const ornColors = [0xf8fafc, 0x65bb36, 0xe2e8f0, 0xfef3c7];
  for (let i = 0; i < 14; i++) {
    const u = 0.12 + (i / 14) * 0.75;
    const a = i * 2.4;
    const rad = 1.15 * (1 - u * 0.76) + 0.06;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, 16, 14),
      new THREE.MeshPhysicalMaterial({
        color: ornColors[i % ornColors.length],
        roughness: 0.14,
        metalness: 0.58,
        clearcoat: 0.95,
      })
    );
    orb.position.set(Math.cos(a) * rad, 0.65 + u * 2.35, Math.sin(a) * rad);
    g.add(orb);
  }

  // Spiral delicate fairy light garland with soft glowing halo sprites
  const lightBulbs = [];
  const spiralPts = [];
  const steps = 38;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const y = 0.54 + u * 2.58;
    const rad = 1.19 * (1 - u * 0.80) + 0.05;
    const angle = u * TAU * 3.1;
    spiralPts.push(new THREE.Vector3(Math.cos(angle) * rad, y, Math.sin(angle) * rad));
  }

  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts), 64, 0.012, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.6 })
  );
  g.add(wireMesh);

  for (let i = 1; i < steps; i += 2) {
    const pt = spiralPts[i];
    const isEmerald = i % 3 === 0;
    const col = isEmerald ? 0x86efac : 0xfff8dc;
    const matBulb = new THREE.MeshStandardMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: 1.25,
      roughness: 0.1,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), matBulb);
    bulb.position.copy(pt);
    g.add(bulb);

    const haloMat = new THREE.SpriteMaterial({
      map: isEmerald ? EMERALD_GLOW_TEX : WARM_GLOW_TEX,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.copy(pt);
    halo.scale.setScalar(0.32);
    g.add(halo);

    lightBulbs.push({ mesh: bulb, mat: matBulb, halo, haloMat, u: i / steps, phase: i * 0.48 });
  }

  // Radiant Top Star + Soft Warm Halo
  const star = createStarMesh(0.28, 0xfffbeb, 0xfde68a);
  star.position.y = 3.44;
  g.add(star);

  const starHaloMat = new THREE.SpriteMaterial({
    map: WARM_GLOW_TEX,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starHalo = new THREE.Sprite(starHaloMat);
  starHalo.position.y = 3.44;
  starHalo.scale.setScalar(1.05);
  g.add(starHalo);

  // Cohesive luxury TECH + Winter gifts tucked cleanly at base (NO harsh red!)
  const giftSpecs = [
    { x: -0.92, z: 0.35, size: 0.48, box: 0x166534, rib: 0xf8fafc },
    { x: -0.35, z: 0.62, size: 0.40, box: 0xf8fafc, rib: 0x65bb36 },
    { x: 0.66, z: 0.46, size: 0.45, box: 0x65bb36, rib: 0xf8fafc },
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
    updateLights(t, cascadeLevel = 1.0) {
      star.rotation.y = loopWave(t, 1) * 0.30;
      const starPulse = 0.65 + 0.35 * Math.sin(TAU * 3 * t);
      star.material.emissiveIntensity = 0.45 + 0.85 * cascadeLevel * starPulse;
      starHaloMat.opacity = 0.25 + 0.60 * cascadeLevel * starPulse;
      starHalo.scale.setScalar(0.85 + 0.35 * cascadeLevel * starPulse);

      for (const b of lightBulbs) {
        const active = b.u <= cascadeLevel ? 1.0 : 0.14;
        const twinkle = 0.55 + 0.45 * Math.sin(TAU * 4 * t + b.phase);
        b.mat.emissiveIntensity = active * (0.6 + 1.15 * twinkle);
        b.haloMat.opacity = active * (0.25 + 0.45 * twinkle);
        b.mesh.scale.setScalar(0.85 + 0.24 * twinkle * active);
      }
    },
  };
}

/**
 * Sleek Translucent Crystal + Circuit Tree for Proposal 2 (Odoo & Code)
 */
export function createCrystalTechTree({ height = 3.72 } = {}) {
  const g = new THREE.Group();
  const scaleFactor = height / 3.72;
  g.scale.setScalar(scaleFactor);

  // Sleek dark obsidian tech pedestal
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.82, 0.22, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x12221a, roughness: 0.25, metalness: 0.6, clearcoat: 0.7 })
  );
  base.position.y = 0.11;
  g.add(base);

  const baseGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.025, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0x65bb36 })
  );
  baseGlow.rotation.x = Math.PI / 2;
  baseGlow.position.y = 0.21;
  g.add(baseGlow);

  // 4 smooth frosted emerald-glass bell tiers + crisp luminous edge rings
  const tiers = [
    { br: 1.18, tr: 0.20, h: 1.08, y: 0.32, col: 0x15803d, op: 0.68 },
    { br: 0.94, tr: 0.16, h: 0.98, y: 1.02, col: 0x16a34a, op: 0.64 },
    { br: 0.70, tr: 0.12, h: 0.88, y: 1.70, col: 0x22c55e, op: 0.60 },
    { br: 0.46, tr: 0.02, h: 0.78, y: 2.34, col: 0x4ade80, op: 0.58 },
  ];

  const rings = [];
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    const mat = new THREE.MeshPhysicalMaterial({
      color: t.col,
      emissive: new THREE.Color(0x0c4a25),
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: t.op,
      clearcoat: 1.0,
    });
    const cone = new THREE.Mesh(createBellSpruceTierGeo(t.br, t.tr, t.h), mat);
    cone.position.y = t.y;
    g.add(cone);

    const ringMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x86efac : 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(t.br * 0.98, 0.024, 8, 36), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = t.y + 0.05;
    g.add(ring);
    rings.push({ ring, mat: ringMat, idx: i });
  }

  // Luminous spiral data fiber wrapping up the crystal tree
  const spiralPts = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const rad = 1.15 * (1 - u * 0.82) + 0.06;
    const a = u * TAU * 2.8;
    spiralPts.push(new THREE.Vector3(Math.cos(a) * rad, 0.40 + u * 2.75, Math.sin(a) * rad));
  }
  const fiberCurve = new THREE.CatmullRomCurve3(spiralPts);
  const fiber = new THREE.Mesh(
    new THREE.TubeGeometry(fiberCurve, 64, 0.022, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.8 })
  );
  g.add(fiber);

  // Orbiting glowing nodes along the tree
  const nodes = [];
  const nodePalette = [0x65bb36, 0x38bdf8, 0xf8fafc, 0x714b67];
  for (let i = 0; i < 10; i++) {
    const u = 0.08 + (i / 10) * 0.82;
    const col = nodePalette[i % nodePalette.length];
    const nm = new THREE.MeshStandardMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: 0.95,
      roughness: 0.15,
    });
    const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), nm);
    node.position.copy(fiberCurve.getPointAt(u));
    g.add(node);
    nodes.push({ mesh: node, mat: nm, u, phase: i * 0.65 });
  }

  const star = createStarMesh(0.28, 0xe0f2fe, 0x86efac);
  star.position.y = 3.40;
  g.add(star);

  const starHaloMat = new THREE.SpriteMaterial({
    map: EMERALD_GLOW_TEX,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starHalo = new THREE.Sprite(starHaloMat);
  starHalo.position.y = 3.40;
  starHalo.scale.setScalar(1.05);
  g.add(starHalo);

  // Odoo-accented holiday gifts under the crystal tree
  const dg1 = createGiftBox({ boxColor: 0x017e84, ribbonColor: 0xf8fafc, size: 0.44 });
  dg1.position.set(-0.92, 0, 0.34);
  g.add(dg1);
  const dg2 = createGiftBox({ boxColor: 0x714b67, ribbonColor: 0x86efac, size: 0.40 });
  dg2.position.set(0.84, 0, 0.36);
  g.add(dg2);

  return {
    group: g,
    update(t, deployGlow = 0) {
      g.rotation.y = Math.sin(t * TAU) * 0.20;
      star.rotation.y = t * TAU;
      star.scale.setScalar(0.92 + deployGlow * 0.24);
      starHaloMat.opacity = 0.45 + deployGlow * 0.50;
      starHalo.scale.setScalar(0.95 + deployGlow * 0.45);

      for (const r of rings) {
        const wave = 0.55 + 0.45 * Math.sin(TAU * 3 * t - r.idx * 0.85);
        r.mat.opacity = 0.45 + (0.4 + deployGlow * 0.25) * wave;
      }
      for (const n of nodes) {
        n.mesh.rotation.y = t * TAU * 2 + n.phase;
        const pulse = 0.55 + 0.45 * Math.sin(TAU * 4 * t + n.phase);
        n.mat.emissiveIntensity = 0.5 + (0.75 + deployGlow * 0.6) * pulse;
      }
    },
  };
}

/**
 * Sleek Floating TECH Hover-Sled carrying luxury winter gifts (Proposal 1)
 */
export function createHoverGiftTray() {
  const g = new THREE.Group();

  const matDeck = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.12,
    clearcoat: 0.75,
  });
  const matTrim = new THREE.MeshStandardMaterial({
    color: 0x65bb36,
    emissive: new THREE.Color(0x65bb36),
    emissiveIntensity: 0.85,
  });
  const matDark = new THREE.MeshStandardMaterial({
    color: 0x14241c,
    roughness: 0.38,
    metalness: 0.4,
  });

  // Rounded floating tray base
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.78, 0.16, 28), matDeck);
  deck.scale.set(1.25, 1.0, 0.78);
  deck.position.y = 0.36;
  deck.castShadow = true;
  g.add(deck);

  // Glowing emerald levitation perimeter ring
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.036, 10, 32), matTrim);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.scale.set(1.26, 0.78, 1.0);
  glowRing.position.y = 0.32;
  g.add(glowRing);

  const underPod = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.08, 20), matDark);
  underPod.position.y = 0.25;
  g.add(underPod);

  // Soft thruster glow sprite underneath
  const thrust = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: EMERALD_GLOW_TEX,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  thrust.position.y = 0.14;
  thrust.scale.set(1.9, 0.45, 1);
  g.add(thrust);

  // 2 resting luxury gifts on the tray (3rd gift is picked up by Tecito!)
  const g1 = createGiftBox({ boxColor: 0x166534, ribbonColor: 0xf8fafc, size: 0.56 });
  g1.position.set(-0.34, 0.44, -0.04);
  g1.rotation.y = 0.22;
  g.add(g1);

  const g2 = createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0x65bb36, size: 0.48 });
  g2.position.set(0.32, 0.44, 0.06);
  g2.rotation.y = -0.18;
  g.add(g2);

  return { group: g, thrust };
}

/**
 * Sleek Rounded Glassmorphic 3D Card Plaque for Proposal 2 (Odoo 19, CRM, IA, ERP)
 */
export function createGlassCardBadge(title, subtitle, accentHex = '#65bb36') {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 384, 200);

  // Frosted dark obsidian rounded glass card
  ctx.fillStyle = 'rgba(13, 25, 20, 0.94)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 364, 180, 30);
  ctx.fill();

  // Crisp glowing border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 7;
  ctx.stroke();

  // Top accent bar
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(36, 32, 64, 14, 7);
  ctx.fill();

  // Holiday tiny star sparkle on top-right
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('✦', 344, 52);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 36, 104);

  // Subtitle pill
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 36, 156);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    side: THREE.DoubleSide,
  });

  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.93), mat);
  return card;
}

/**
 * Refined Deep Emerald & Champagne-Silver Sleigh & Reindeer (Proposal 3 — zero harsh red!)
 */
export function createSleighAndReindeer() {
  const g = new THREE.Group();

  const matSleigh = new THREE.MeshPhysicalMaterial({
    color: 0x14532d,
    roughness: 0.25,
    metalness: 0.15,
    clearcoat: 0.72,
  });
  const matSilver = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.18,
    metalness: 0.78,
    emissive: new THREE.Color(0xcbd5e1),
    emissiveIntensity: 0.22,
  });
  const matDeer = new THREE.MeshStandardMaterial({
    color: 0x6b4f3a,
    roughness: 0.56,
    metalness: 0.08,
  });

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
  const hull = new THREE.Mesh(hullGeo, matSleigh);
  hull.castShadow = true;
  g.add(hull);

  // Silver trim & curved runners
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

  // Gifts tucked neatly inside sleigh (TECH green + pearl white)
  const g1 = createGiftBox({ boxColor: 0x65bb36, ribbonColor: 0xf8fafc, size: 0.34 });
  g1.position.set(-0.18, 0.42, 0.04);
  g.add(g1);
  const g2 = createGiftBox({ boxColor: 0xf8fafc, ribbonColor: 0x166534, size: 0.28 });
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
      new THREE.MeshStandardMaterial({ color: 0x65bb36 })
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
        new THREE.SphereGeometry(0.052, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0xfff8dc,
          emissive: new THREE.Color(0xfef08a),
          emissiveIntensity: 2.0,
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
 * Cute Animated 3D Snowman with emerald scarf, coal smile & waving arm!
 */
export function createDetailedSnowman() {
  const snowman = new THREE.Group();
  const snowMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.72, clearcoat: 0.25 });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
  const twigMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.72 });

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

  for (const by of [1.10, 1.32]) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), coalMat);
    btn.position.set(0, by, 0.43);
    snowman.add(btn);
  }

  for (const ex of [-0.11, 0.11]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), coalMat);
    eye.position.set(ex, 1.87, 0.30);
    snowman.add(eye);
  }

  for (let i = -2; i <= 2; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), coalMat);
    dot.position.set(i * 0.055, 1.70 + (i * i) * 0.008, 0.31);
    snowman.add(dot);
  }

  const smCarrot = new THREE.Mesh(
    new THREE.ConeGeometry(0.052, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
  );
  smCarrot.rotation.x = Math.PI / 2;
  smCarrot.position.set(0, 1.80, 0.38);
  snowman.add(smCarrot);

  // Cozy TECH-emerald scarf + tail
  const smScarf = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.078, 12, 22), scarfMat);
  smScarf.rotation.x = Math.PI / 2;
  smScarf.position.y = 1.54;
  snowman.add(smScarf);

  const smTail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.05), scarfMat);
  smTail.position.set(0.24, 1.38, 0.22);
  smTail.rotation.z = 0.25;
  snowman.add(smTail);

  // Articulated Left & Right twig arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.38, 1.28, 0.05);
  const lTwig = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.46, 8), twigMat);
  lTwig.position.set(-0.20, 0.12, 0);
  lTwig.rotation.z = 1.05;
  leftArmPivot.add(lTwig);
  const lMitten = new THREE.Mesh(
    new THREE.SphereGeometry(0.078, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x65bb36, roughness: 0.6 })
  );
  lMitten.position.set(-0.42, 0.22, 0);
  leftArmPivot.add(lMitten);
  snowman.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 1.28, 0.05);
  const rTwig = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.46, 8), twigMat);
  rTwig.position.set(0.20, 0.12, 0);
  rTwig.rotation.z = -1.05;
  rightArmPivot.add(rTwig);
  const rMitten = new THREE.Mesh(
    new THREE.SphereGeometry(0.078, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x65bb36, roughness: 0.6 })
  );
  rMitten.position.set(0.42, 0.22, 0);
  rightArmPivot.add(rMitten);
  snowman.add(rightArmPivot);

  // Top hat with TECH emerald ribbon band
  const smHatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.055, 20), coalMat);
  smHatBrim.position.y = 2.08;
  snowman.add(smHatBrim);
  const smHatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.38, 20), coalMat);
  smHatTop.position.y = 2.29;
  snowman.add(smHatTop);
  const smHatBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.265, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0x65bb36, roughness: 0.42 })
  );
  smHatBand.position.y = 2.14;
  snowman.add(smHatBand);

  return {
    group: snowman,
    animate(t) {
      snowman.rotation.z = Math.sin(t * TAU * 2) * 0.04;
      snowman.rotation.y = -0.14 + Math.sin(t * TAU) * 0.14;
      // Playful cheerful wave!
      leftArmPivot.rotation.z = Math.sin(t * TAU * 3) * 0.22;
      rightArmPivot.rotation.z = -Math.sin(t * TAU * 3 + 0.6) * 0.26;
    },
  };
}

/**
 * Soft Distant Background Pine Silhouettes + Rolling Snow Horizon strictly above yFloor (-1.50).
 */
export function createWinterLandscape(tint = 0xe8f2ec, includePines = true) {
  const g = new THREE.Group();
  const matHill = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 0.92,
    metalness: 0.0,
  });

  const shape = new THREE.Shape();
  shape.moveTo(-24, -1.50);
  shape.lineTo(-24, -1.24);
  shape.quadraticCurveTo(-15, -0.78, -6, -1.26);
  shape.quadraticCurveTo(4, -0.72, 14, -1.24);
  shape.quadraticCurveTo(23, -0.76, 33, -1.20);
  shape.lineTo(33, -1.50);
  shape.closePath();

  const ridge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: false, curveSegments: 24 }),
    matHill
  );
  ridge.position.z = -2.6;
  g.add(ridge);

  const shape2 = new THREE.Shape();
  shape2.moveTo(-24, -1.50);
  shape2.lineTo(-24, -1.10);
  shape2.quadraticCurveTo(-9, -0.60, 2, -1.16);
  shape2.quadraticCurveTo(15, -0.56, 33, -1.14);
  shape2.lineTo(33, -1.50);
  shape2.closePath();

  const ridge2 = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape2, { depth: 0.25, bevelEnabled: false, curveSegments: 24 }),
    new THREE.MeshStandardMaterial({ color: 0xf1f7f4, roughness: 0.95 })
  );
  ridge2.position.z = -3.4;
  g.add(ridge2);

  if (includePines) {
    const bgPineMat = new THREE.MeshStandardMaterial({
      color: 0xd3e6dc,
      roughness: 0.9,
    });
    const pineSpecs = [
      { x: -10.5, s: 0.55, z: -2.8 },
      { x: -1.8, s: 0.42, z: -3.0 },
      { x: 6.2, s: 0.48, z: -2.9 },
      { x: 16.5, s: 0.52, z: -2.8 },
      { x: 21.8, s: 0.44, z: -3.0 },
    ];
    for (const ps of pineSpecs) {
      const p = new THREE.Group();
      p.position.set(ps.x, -1.48, ps.z);
      p.scale.setScalar(ps.s);
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.5, 14), bgPineMat);
      c1.position.y = 0.85;
      p.add(c1);
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.3, 14), bgPineMat);
      c2.position.y = 1.65;
      p.add(c2);
      g.add(p);
    }
  }

  return g;
}

/**
 * Odoo 19 Curved Holographic Terminal (Sleek TECH Emerald + Odoo Teal/Plum, ZERO harsh red!)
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
    ctx.fillStyle = '#0a1612';
    ctx.fillRect(0, 0, 640, 360);

    ctx.fillStyle = '#11251d';
    ctx.fillRect(0, 0, 640, 62);

    const dots = ['#65bb36', '#38bdf8', '#e2e8f0'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = dots[i];
      ctx.beginPath();
      ctx.arc(28 + i * 26, 31, 8, 0, TAU);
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
      { text: '  def agentes_ia(self):', color: '#38bdf8' },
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
    ctx.fillStyle = readyPulse > 0.5 ? '#14532d' : '#182722';
    ctx.beginPath();
    ctx.roundRect(22, 294, 596, 50, 12);
    ctx.fill();
    ctx.strokeStyle = readyPulse > 0.5 ? '#65bb36' : '#2d4a3e';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '800 24px "JetBrains Mono", monospace';
    ctx.fillStyle = readyPulse > 0.5 ? '#dcfce7' : '#cbd5e1';
    ctx.fillText(
      readyPulse > 0.5 ? '✓ ODOO 19 + IA · 2027 READY' : '⚡ DEPLOYING ODOO MODULES...',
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
    emissiveIntensity: 0.90,
    roughness: 0.16,
    metalness: 0.08,
  });

  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x13221c,
    roughness: 0.22,
    metalness: 0.48,
    clearcoat: 0.72,
  });

  const monitor = new THREE.Group();
  monitor.position.set(0, 1.50, 0.22);
  monitor.rotation.x = -0.10;
  monitor.rotation.y = -0.14;

  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.56, 0.09), bezelMat);
  frame.castShadow = true;
  monitor.add(frame);

  // Sleek glowing emerald top edge bar
  const topGlow = new THREE.Mesh(
    new THREE.BoxGeometry(2.68, 0.04, 0.10),
    new THREE.MeshBasicMaterial({ color: 0x65bb36 })
  );
  topGlow.position.y = 0.78;
  monitor.add(topGlow);

  const display = new THREE.Mesh(new THREE.PlaneGeometry(2.50, 1.40), screenMat);
  display.position.z = 0.052;
  monitor.add(display);

  // Sleek grounded obsidian stand neck + oval base
  const standNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.72, 16), bezelMat);
  standNeck.position.set(0, 0.42, 0.14);
  group.add(standNeck);

  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.08, 24), bezelMat);
  standBase.scale.set(1.25, 1.0, 0.72);
  standBase.position.set(0, 0.04, 0.18);
  standBase.castShadow = true;
  group.add(standBase);

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.60, 0.018, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x65bb36, transparent: true, opacity: 0.75 })
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.scale.set(1.25, 0.72, 1.0);
  baseRing.position.set(0, 0.085, 0.18);
  group.add(baseRing);

  // Slim translucent holographic keyboard bar right in front of monitor for Tecito's hands
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.36, 0.88, 0.74);
  kbGroup.rotation.x = 0.24;
  kbGroup.rotation.y = -0.14;
  const kbDeck = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.06, 0.44),
    new THREE.MeshPhysicalMaterial({
      color: 0x13241c,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      opacity: 0.90,
    })
  );
  kbGroup.add(kbDeck);
  const keyMat = new THREE.MeshBasicMaterial({ color: 0x65bb36 });
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 6; c++) {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.12), keyMat);
      k.position.set(-0.48 + c * 0.19, 0.04, -0.09 + r * 0.18);
      kbGroup.add(k);
    }
  }
  group.add(kbGroup);

  group.add(monitor);

  return { group, monitor, kbGroup, drawCodeScreen };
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
