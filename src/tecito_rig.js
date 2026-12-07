import * as THREE from 'three';
import {
  TAU,
  clamp,
  solveTwoBoneIK,
  orientLimbSegment,
} from './math_ik.js';

export const BRAND_COLORS = {
  techGreen: 0x67cc24,
  techGreenDeep: 0x4ca817,
  whiteGloss: 0xf4f7f5,
  furWhite: 0xf2f5f7,
  darkJoint: 0x1b201d,
  visorDark: 0x091d06,
  hatRed: 0xc21220,
  gold: 0xf6c92e,
};

/**
 * Subtle procedural micro-bump texture for plush Santa hat velvet & fleece cuff.
 */
function createPlushBumpTexture(scale = 1.0) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const p = i >> 2;
    const x = p & 255;
    const y = p >> 8;
    const n =
      Math.sin(x * 0.7 * scale) * Math.cos(y * 0.7 * scale) * 28 +
      Math.sin((x + y) * 1.9 * scale) * 18 +
      ((Math.sin(p * 12.9898) * 43758.5453) % 1) * 45;
    const v = clamp(Math.round(128 + n), 0, 255);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createVisorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return { canvas, ctx, tex };
}

function drawVisorShieldPath(ctx, w, h) {
  // Exact Tecito curved OLED shield outline matching image.png:
  // Rounded bottom-left/right cheeks, rounded upper-left/right corners, subtle central white brow notch dip!
  const padX = 14;
  const padTop = 18;
  const padBot = 14;
  const left = padX;
  const right = w - padX;
  const top = padTop;
  const bot = h - padBot;
  const cx = w * 0.5;
  const rCorner = 96;

  ctx.beginPath();
  ctx.moveTo(left + rCorner, top);
  // Central brow dip (white helmet tab dips smoothly between eyes!)
  ctx.quadraticCurveTo(cx - 56, top - 6, cx - 22, top + 24);
  ctx.quadraticCurveTo(cx, top + 40, cx + 22, top + 24);
  ctx.quadraticCurveTo(cx + 56, top - 6, right - rCorner, top);
  // Top-right corner
  ctx.quadraticCurveTo(right, top, right, top + rCorner);
  // Right cheek tapering smoothly
  ctx.lineTo(right - 8, bot - rCorner * 1.1);
  ctx.quadraticCurveTo(right - 12, bot, right - rCorner * 1.25, bot);
  // Chin
  ctx.quadraticCurveTo(cx, bot + 10, left + rCorner * 1.25, bot);
  // Left cheek
  ctx.quadraticCurveTo(left + 12, bot, left + 8, bot - rCorner * 1.1);
  ctx.lineTo(left, top + rCorner);
  ctx.quadraticCurveTo(left, top, left + rCorner, top);
  ctx.closePath();
}

function drawVisorFace(visor, opts = {}) {
  const {
    mode = 'happy',
    lookX = 0,
    lookY = 0,
    blink = 0,
    scanPhase = 0,
  } = opts;

  const { canvas, ctx, tex } = visor;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  ctx.save();
  drawVisorShieldPath(ctx, w, h);
  ctx.clip();

  // Deep CRT emerald-black radial gradient (exact image.png screen mood!)
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.44, 18, w * 0.5, h * 0.5, w * 0.54);
  grad.addColorStop(0, '#1e520f');
  grad.addColorStop(0.55, '#0c2906');
  grad.addColorStop(1, '#051203');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine CRT horizontal scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  for (let y = 0; y < h; y += 7) {
    ctx.fillRect(0, y, w, 2.5);
  }

  // Soft scrolling green CRT glow band
  const scanY = (((scanPhase % 1) + 1) % 1) * h;
  const sgrad = ctx.createLinearGradient(0, scanY - 28, 0, scanY + 28);
  sgrad.addColorStop(0, 'rgba(103, 204, 36, 0)');
  sgrad.addColorStop(0.5, 'rgba(130, 235, 65, 0.14)');
  sgrad.addColorStop(1, 'rgba(103, 204, 36, 0)');
  ctx.fillStyle = sgrad;
  ctx.fillRect(0, scanY - 28, w, 56);

  // Subtle recessed green-dark inner shadow rim around visor perimeter
  drawVisorShieldPath(ctx, w, h);
  ctx.strokeStyle = 'rgba(103, 204, 36, 0.55)';
  ctx.lineWidth = 10;
  ctx.stroke();

  const gx = lookX * 22;
  const gy = -lookY * 14;
  const eyeLeftX = w * 0.335 + gx;
  const eyeRightX = w * 0.665 + gx;
  const eyeY = h * 0.47 + gy;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(175, 255, 120, 0.98)';
  ctx.shadowBlur = 26;

  const drawHappyArc = (cx, cy, squishY = 1) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, Math.max(0.14, squishY));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.arc(0, 22, 54, Math.PI * 1.14, Math.PI * 1.86, false);
    ctx.stroke();
    ctx.restore();
  };

  const drawStarEye = (cx, cy, scale = 1) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const outer = 47;
    const inner = 18;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const openFactor = 1 - clamp(blink, 0, 1);

  if (mode === 'wink') {
    drawHappyArc(eyeLeftX, eyeY, openFactor);
    ctx.save();
    ctx.translate(eyeRightX, eyeY + 8);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 32;
    ctx.beginPath();
    ctx.arc(0, -18, 50, Math.PI * 0.22, Math.PI * 0.78, false);
    ctx.stroke();
    ctx.restore();
  } else if (mode === 'stars') {
    drawStarEye(eyeLeftX, eyeY, 0.98 * Math.max(0.25, openFactor));
    drawStarEye(eyeRightX, eyeY, 0.98 * Math.max(0.25, openFactor));
  } else if (mode === 'focus') {
    const drawPill = (cx, cy) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, Math.max(0.18, openFactor));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-44, -27, 88, 54, 27);
      ctx.fill();
      ctx.fillStyle = '#a7f37a';
      ctx.beginPath();
      ctx.arc(15, -9, 10, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    drawPill(eyeLeftX, eyeY);
    drawPill(eyeRightX, eyeY);
  } else {
    drawHappyArc(eyeLeftX, eyeY, openFactor);
    drawHappyArc(eyeRightX, eyeY, openFactor);
  }

  // Soft cute holographic cheek glow (very subtle, adds tons of charm!)
  ctx.shadowBlur = 0;
  for (const cx of [eyeLeftX - 44, eyeRightX + 44]) {
    const cg = ctx.createRadialGradient(cx, eyeY + 52, 2, cx, eyeY + 52, 34);
    cg.addColorStop(0, 'rgba(134, 239, 172, 0.36)');
    cg.addColorStop(1, 'rgba(134, 239, 172, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, eyeY + 52, 34, 0, TAU);
    ctx.fill();
  }

  // Subtle curved OLED glass reflection sheen across top-left (stays inside visor clip!)
  const glassGrad = ctx.createLinearGradient(0, 0, w * 0.55, h * 0.55);
  glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
  glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glassGrad;
  ctx.fillRect(0, 0, w, h * 0.55);

  ctx.restore();
  ctx.restore();
  tex.needsUpdate = true;
}

/**
 * Dense subdivided curved visor grid conforming strictly OUTSIDE the white helmet ellipsoid
 * so the white sphere NEVER pokes through!
 */
function createConformalVisorGrid(rx, ry, rz, width = 1.30, height = 0.88, yOffset = -0.04) {
  const geo = new THREE.PlaneGeometry(width, height, 32, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const wy = y + yOffset;
    const radTerm = Math.max(0.06, 1 - (x / rx) ** 2 - (wy / ry) ** 2);
    const zSurf = Math.sqrt(radTerm) * rz + 0.024;
    pos.setXYZ(i, x, wy, zSurf);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a smooth continuous lofted mesh for the plush Santa Hat along a cubic spline.
 */
function createSmoothLoftedHat(rings = 20, radialSegs = 28) {
  const vertCount = (rings + 1) * (radialSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * (radialSegs + 1) + s;
      const b = a + radialSegs + 1;
      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }
  }

  for (let r = 0; r <= rings; r++) {
    for (let s = 0; s <= radialSegs; s++) {
      const idx = r * (radialSegs + 1) + s;
      uvs[idx * 2] = s / radialSegs;
      uvs[idx * 2 + 1] = r / rings;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const p3 = new THREE.Vector3();
  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const norm = new THREE.Vector3();
  const binorm = new THREE.Vector3();
  const upRef = new THREE.Vector3(0, 0, 1);

  function update(droopX = 0.0, droopY = 0.0) {
    // Tall graceful curve rising cleanly and flopping past the right ear (exact image.png Santa hat!)
    p0.set(0.0, 0.02, 0.0);
    p1.set(0.16 + droopX * 0.25, 0.60 + droopY * 0.2, 0.0);
    p2.set(0.72 + droopX * 0.65, 0.74 + droopY * 0.4, -0.05);
    p3.set(1.04 + droopX * 0.90, 0.02 + droopY * 0.65, -0.08);

    const curve = new THREE.CubicBezierCurve3(p0, p1, p2, p3);

    for (let r = 0; r <= rings; r++) {
      const u = r / rings;
      curve.getPoint(u, pt);
      curve.getTangent(u, tan).normalize();

      norm.crossVectors(tan, upRef).normalize();
      if (norm.lengthSq() < 1e-4) norm.set(1, 0, 0);
      binorm.crossVectors(tan, norm).normalize();

      const baseRad = 0.67;
      const rad = baseRad * Math.pow(1 - u, 0.88) * (1 + 0.06 * Math.sin(u * Math.PI * 2));

      for (let s = 0; s <= radialSegs; s++) {
        const theta = (s / radialSegs) * TAU;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const rx = rad * (1 + (1 - u) * 0.06);
        const rz = rad * (1 - (1 - u) * 0.04);

        const idx = (r * (radialSegs + 1) + s) * 3;
        positions[idx] = pt.x + norm.x * cosT * rx + binorm.x * sinT * rz;
        positions[idx + 1] = pt.y + norm.y * cosT * rx + binorm.y * sinT * rz;
        positions[idx + 2] = pt.z + norm.z * cosT * rx + binorm.z * sinT * rz;
      }
    }

    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    return p3.clone();
  }

  const tipPos = update(0, 0);
  return { geo, update, initialTip: tipPos };
}

function createChestArmorGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.48, 0.28);
  shape.quadraticCurveTo(-0.24, 0.34, 0, 0.30);
  shape.quadraticCurveTo(0.24, 0.34, 0.48, 0.28);
  shape.quadraticCurveTo(0.50, 0.12, 0.36, -0.02);
  shape.quadraticCurveTo(0.16, -0.08, 0.0, -0.24);
  shape.quadraticCurveTo(-0.16, -0.08, -0.36, -0.02);
  shape.quadraticCurveTo(-0.50, 0.12, -0.48, 0.28);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 5,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

export class TecitoRig {
  constructor(options = {}) {
    const {
      enableScarf = false,
      scarfColor = 0x166534,
      enableHoverGlow = false,
      scale = 1.0,
    } = options;

    this.root = new THREE.Group();
    this.root.scale.setScalar(scale);

    const velvetBump = createPlushBumpTexture(1.3);
    const fleeceBump = createPlushBumpTexture(2.1);

    // Studio-grade PBR Materials
    const matWhite = new THREE.MeshPhysicalMaterial({
      color: BRAND_COLORS.whiteGloss,
      roughness: 0.24,
      metalness: 0.03,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    });

    const matGreen = new THREE.MeshPhysicalMaterial({
      color: BRAND_COLORS.techGreen,
      roughness: 0.26,
      metalness: 0.04,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    });

    const matDark = new THREE.MeshStandardMaterial({
      color: BRAND_COLORS.darkJoint,
      roughness: 0.44,
      metalness: 0.25,
    });

    const matHatRed = new THREE.MeshPhysicalMaterial({
      color: BRAND_COLORS.hatRed,
      roughness: 0.84,
      metalness: 0.02,
      sheen: 0.92,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xff7782),
      bumpMap: velvetBump,
      bumpScale: 0.015,
    });

    const matScarf = new THREE.MeshPhysicalMaterial({
      color: scarfColor,
      roughness: 0.82,
      metalness: 0.02,
      sheen: 0.7,
      sheenColor: new THREE.Color(0x86efac),
      bumpMap: fleeceBump,
      bumpScale: 0.014,
    });

    const matFur = new THREE.MeshStandardMaterial({
      color: BRAND_COLORS.furWhite,
      roughness: 0.94,
      metalness: 0.0,
      bumpMap: fleeceBump,
      bumpScale: 0.022,
    });

    const matSole = new THREE.MeshStandardMaterial({
      color: 0x181b19,
      roughness: 0.58,
      metalness: 0.08,
    });

    // Optional soft emerald hover-jet ring beneath boots
    this.hoverRing = null;
    if (enableHoverGlow) {
      this.hoverRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.04, 10, 28),
        new THREE.MeshBasicMaterial({
          color: 0x65bb36,
          transparent: true,
          opacity: 0.52,
        })
      );
      this.hoverRing.rotation.x = Math.PI / 2;
      this.hoverRing.position.y = 0.04;
      this.root.add(this.hoverRing);
    }

    // === BODY HIERARCHY ===
    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);

    // Compact Sleek Pelvis
    this.pelvisGroup = new THREE.Group();
    this.pelvisGroup.position.set(0, 1.05, 0);
    this.bodyGroup.add(this.pelvisGroup);

    const pelvisPts = [
      new THREE.Vector2(0.0, -0.14),
      new THREE.Vector2(0.21, -0.10),
      new THREE.Vector2(0.28, 0.02),
      new THREE.Vector2(0.26, 0.14),
      new THREE.Vector2(0.0, 0.14),
    ];
    const pelvisGeo = new THREE.LatheGeometry(pelvisPts, 28);
    const pelvisMesh = new THREE.Mesh(pelvisGeo, matGreen);
    pelvisMesh.scale.set(1.06, 1.0, 0.88);
    pelvisMesh.castShadow = true;
    this.pelvisGroup.add(pelvisMesh);

    // Spine -> Athletic V-tapered Torso
    this.spineGroup = new THREE.Group();
    this.spineGroup.position.set(0, 0.12, 0);
    this.pelvisGroup.add(this.spineGroup);

    const bellyPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.02),
      new THREE.Vector2(0.28, 0.24),
      new THREE.Vector2(0.38, 0.52),
      new THREE.Vector2(0.37, 0.74),
      new THREE.Vector2(0.18, 0.82),
      new THREE.Vector2(0.0, 0.82),
    ];
    const bellyGeo = new THREE.LatheGeometry(bellyPts, 32);
    const bellyMesh = new THREE.Mesh(bellyGeo, matWhite);
    bellyMesh.scale.set(1.08, 1.0, 0.86);
    bellyMesh.castShadow = true;
    bellyMesh.receiveShadow = true;
    this.spineGroup.add(bellyMesh);

    // Subtle dark mechanical waist seam matching image.png
    const waistSeam = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.045, 24), matDark);
    waistSeam.scale.set(1.06, 1.0, 0.86);
    waistSeam.position.y = 0.01;
    this.spineGroup.add(waistSeam);

    const chestGeo = createChestArmorGeometry();
    const chestMesh = new THREE.Mesh(chestGeo, matGreen);
    chestMesh.position.set(0, 0.57, 0.15);
    chestMesh.scale.set(0.88, 0.84, 1.02);
    chestMesh.castShadow = true;
    this.spineGroup.add(chestMesh);

    const backYoke = new THREE.Mesh(new THREE.SphereGeometry(0.39, 24, 18), matGreen);
    backYoke.position.set(0, 0.65, -0.02);
    backYoke.scale.set(1.16, 0.52, 0.90);
    this.spineGroup.add(backYoke);

    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.22, 20), matDark);
    neckMesh.position.set(0, 0.86, 0);
    this.spineGroup.add(neckMesh);

    // Optional Christmas Scarf (Proposal 3)
    this.scarfSegments = [];
    if (enableScarf) {
      const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.105, 16, 28), matScarf);
      scarfCollar.rotation.x = Math.PI / 2;
      scarfCollar.position.set(0, 0.86, 0.02);
      scarfCollar.castShadow = true;
      this.spineGroup.add(scarfCollar);

      const stripeRing = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.048, 12, 24), matFur);
      stripeRing.rotation.x = Math.PI / 2;
      stripeRing.rotation.y = 0.25;
      stripeRing.position.set(0, 0.85, 0.02);
      this.spineGroup.add(stripeRing);

      const scarfAnchor = new THREE.Group();
      scarfAnchor.position.set(-0.28, 0.82, 0.15);
      scarfAnchor.rotation.z = -0.32;
      this.spineGroup.add(scarfAnchor);
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Group();
        const segMat = i % 2 === 0 ? matScarf : matFur;
        const piece = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.065), segMat);
        piece.position.set(-0.05, -0.08, 0);
        piece.castShadow = true;
        seg.add(piece);
        if (i === 0) scarfAnchor.add(seg);
        else this.scarfSegments[i - 1].add(seg);
        if (i > 0) seg.position.set(-0.07, -0.14, 0);
        this.scarfSegments.push(seg);
      }
    }

    // === HEAD (True Flush White Helmet + Conformal Subdivided Curved OLED Visor!) ===
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.96, 0);
    this.spineGroup.add(this.headGroup);

    const headCenterY = 0.68;
    const headVisual = new THREE.Group();
    headVisual.position.set(0, headCenterY, 0);
    this.headGroup.add(headVisual);

    const rx = 0.84 * 1.08; // 0.9072
    const ry = 0.84 * 0.90; // 0.7560
    const rz = 0.84 * 0.92; // 0.7728

    // Smooth white rounded helmet shell
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.84, 36, 28), matWhite);
    helmet.scale.set(1.08, 0.90, 0.92);
    helmet.castShadow = true;
    helmet.receiveShadow = true;
    headVisual.add(helmet);

    // Two crisp flush lime-green forehead racing stripes curving along the white brow!
    for (const sx of [-0.17, 0.17]) {
      const stripeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.30, 0.65),
        new THREE.Vector3(sx, 0.46, 0.54),
        new THREE.Vector3(sx, 0.60, 0.38),
      ]);
      const stripeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(stripeCurve, 12, 0.044, 8, false),
        matGreen
      );
      headVisual.add(stripeMesh);
    }

    // Dense conformal curved OLED screen strictly outside helmet ellipsoid!
    this.visor = createVisorTexture();
    drawVisorFace(this.visor, { mode: 'happy' });
    const screenGeo = createConformalVisorGrid(rx, ry, rz, 1.30, 0.88, -0.04);
    const screenMat = new THREE.MeshStandardMaterial({
      map: this.visor.tex,
      emissiveMap: this.visor.tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.0,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.12,
      metalness: 0.04,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    headVisual.add(screenMesh);

    // Thick Glossy Green Ear Headphones with raised white outer trim rings
    for (const side of [-1, 1]) {
      const earGroup = new THREE.Group();
      earGroup.position.set(side * 0.89, -0.01, 0.01);
      earGroup.rotation.z = side * -0.08;

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.18, 24), matGreen);
      cup.rotation.z = Math.PI / 2;
      cup.castShadow = true;
      earGroup.add(cup);

      const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 12, 24), matWhite);
      capRing.rotation.y = Math.PI / 2;
      capRing.position.x = side * 0.08;
      earGroup.add(capRing);

      const innerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 20), matGreen);
      innerCap.rotation.z = Math.PI / 2;
      innerCap.position.x = side * 0.095;
      earGroup.add(innerCap);

      headVisual.add(earGroup);
    }

    // === SMOOTH CONTINUOUS PLUSH SANTA HAT ===
    this.hatBase = new THREE.Group();
    this.hatBase.position.set(0.03, 0.60, -0.02);
    this.hatBase.rotation.z = -0.14;
    headVisual.add(this.hatBase);

    const cuffTorus = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.115, 18, 38), matFur);
    cuffTorus.rotation.x = Math.PI / 2;
    cuffTorus.scale.set(1.08, 0.94, 1.0);
    cuffTorus.castShadow = true;
    this.hatBase.add(cuffTorus);

    this.hatLoft = createSmoothLoftedHat(20, 28);
    const hatConeMesh = new THREE.Mesh(this.hatLoft.geo, matHatRed);
    hatConeMesh.castShadow = true;
    this.hatBase.add(hatConeMesh);

    this.pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 16), matFur);
    this.pomPom.position.copy(this.hatLoft.initialTip);
    this.pomPom.castShadow = true;
    this.hatBase.add(this.pomPom);

    // === RIGGED VECTOR ARMS ===
    this.arms = {};
    this.armLenA = 0.36;
    this.armLenB = 0.44;

    for (const side of ['left', 'right']) {
      const sign = side === 'left' ? -1 : 1;
      const armContainer = new THREE.Group();
      this.spineGroup.add(armContainer);

      const shoulderAnchor = new THREE.Vector3(sign * 0.54, 0.65, 0.04);

      const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 14), matGreen);
      shoulderBall.position.copy(shoulderAnchor);
      shoulderBall.castShadow = true;
      armContainer.add(shoulderBall);

      const upperGroup = new THREE.Group();
      armContainer.add(upperGroup);
      const upperMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.095, this.armLenA, 16),
        matDark
      );
      upperMesh.position.y = -this.armLenA * 0.5;
      upperMesh.castShadow = true;
      upperGroup.add(upperMesh);

      const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), matDark);
      armContainer.add(elbowBall);

      const foreGroup = new THREE.Group();
      armContainer.add(foreGroup);
      const foreSleeve = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.14, this.armLenB * 0.52, 8, 16),
        matWhite
      );
      foreSleeve.position.y = -this.armLenB * 0.44;
      foreSleeve.castShadow = true;
      foreGroup.add(foreSleeve);

      const wristRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.145, 0.145, 0.085, 18),
        matGreen
      );
      wristRing.position.y = -this.armLenB * 0.85;
      foreGroup.add(wristRing);

      const handGroup = new THREE.Group();
      armContainer.add(handGroup);

      const palmWhite = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 14), matWhite);
      palmWhite.scale.set(1.05, 1.12, 0.72);
      palmWhite.position.set(0, -0.10, 0);
      palmWhite.castShadow = true;
      handGroup.add(palmWhite);

      const palmGreen = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), matGreen);
      palmGreen.scale.set(0.95, 1.0, 0.45);
      palmGreen.position.set(0, -0.11, 0.065);
      handGroup.add(palmGreen);

      const fingers = [];
      for (let f = 0; f < 4; f++) {
        const fPivot = new THREE.Group();
        const fx = (f - 1.5) * 0.06;
        fPivot.position.set(fx, -0.19, 0.01);
        const fSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.08, 6, 10), matWhite);
        fSeg.position.y = -0.05;
        fPivot.add(fSeg);
        const fTip = new THREE.Mesh(new THREE.SphereGeometry(0.027, 8, 8), matGreen);
        fTip.position.y = -0.10;
        fPivot.add(fTip);
        handGroup.add(fPivot);
        fingers.push(fPivot);
      }

      const thumbPivot = new THREE.Group();
      thumbPivot.position.set(-sign * 0.11, -0.10, 0.03);
      thumbPivot.rotation.z = sign * 0.55;
      const thumbSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.072, 6, 10), matWhite);
      thumbSeg.position.y = -0.042;
      thumbPivot.add(thumbSeg);
      handGroup.add(thumbPivot);

      this.arms[side] = {
        sign,
        shoulderAnchor,
        upperGroup,
        elbowBall,
        foreGroup,
        handGroup,
        fingers,
        thumbPivot,
        elbowPos: new THREE.Vector3(),
        wristPos: new THREE.Vector3(),
      };
    }

    // === HEROIC GROUNDED LEGS & FLARED WHITE BOOTS ===
    this.legs = {};
    for (const side of ['left', 'right']) {
      const sign = side === 'left' ? -1 : 1;
      const hipPivot = new THREE.Group();
      hipPivot.position.set(sign * 0.22, -0.08, 0);
      hipPivot.rotation.z = sign * 0.08;
      hipPivot.rotation.y = sign * 0.10;
      this.pelvisGroup.add(hipPivot);

      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), matDark);
      hipPivot.add(hipBall);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.16, 8, 16), matWhite);
      thigh.position.y = -0.15;
      thigh.castShadow = true;
      hipPivot.add(thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(0, -0.30, 0);
      hipPivot.add(kneePivot);

      const kneeDark = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 12), matDark);
      kneePivot.add(kneeDark);

      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), matGreen);
      kneeCap.position.set(0, -0.11, 0.01);
      kneeCap.scale.set(1.08, 0.85, 1.08);
      kneeCap.castShadow = true;
      kneePivot.add(kneeCap);

      const bootGroup = new THREE.Group();
      bootGroup.position.set(0, -0.24, 0);
      kneePivot.add(bootGroup);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.21, 0.34, 22), matWhite);
      bootShaft.position.y = -0.15;
      bootShaft.castShadow = true;
      bootGroup.add(bootShaft);

      const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.215, 22, 16), matWhite);
      bootToe.scale.set(0.96, 0.64, 1.36);
      bootToe.position.set(0, -0.28, 0.12);
      bootToe.castShadow = true;
      bootGroup.add(bootToe);

      const bootSole = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.228, 0.075, 24), matSole);
      bootSole.scale.set(0.98, 1.0, 1.44);
      bootSole.position.set(0, -0.35, 0.09);
      bootSole.castShadow = true;
      bootGroup.add(bootSole);

      this.legs[side] = { hipPivot, kneePivot, bootGroup, sign };
    }

    this.handAttach = new THREE.Group();
    this.arms.right.handGroup.add(this.handAttach);

    this.setNeutralPose();
  }

  setFace(opts) {
    drawVisorFace(this.visor, opts);
  }

  setArmTarget(side, targetLocal, poleLocal, fingerCurl = 0.25, palmTwist = 0) {
    const arm = this.arms[side];
    solveTwoBoneIK(
      arm.shoulderAnchor,
      targetLocal,
      this.armLenA,
      this.armLenB,
      poleLocal,
      arm.elbowPos,
      arm.wristPos
    );

    orientLimbSegment(arm.upperGroup, arm.shoulderAnchor, arm.elbowPos, -1);
    arm.elbowBall.position.copy(arm.elbowPos);
    orientLimbSegment(arm.foreGroup, arm.elbowPos, arm.wristPos, -1);

    orientLimbSegment(arm.handGroup, arm.wristPos, arm.elbowPos, 1);
    arm.handGroup.rotateY(palmTwist);

    const curlAngle = clamp(fingerCurl, 0, 1) * 0.95;
    for (let i = 0; i < arm.fingers.length; i++) {
      arm.fingers[i].rotation.x = -curlAngle * (0.9 + i * 0.05);
    }
    arm.thumbPivot.rotation.x = -curlAngle * 0.65;
  }

  setLowerBodyPose({
    leftHipX = 0,
    leftKneeX = 0,
    leftAnkleX = 0,
    rightHipX = 0,
    rightKneeX = 0,
    rightAnkleX = 0,
    pelvisY = 1.05,
    squashY = 1.0,
    pelvisYaw = 0,
    pelvisRoll = 0,
    spinePitch = 0,
    spineRoll = 0,
    spineYaw = 0,
    headPitch = 0,
    headYaw = 0,
    headRoll = 0,
    hatBounce = 0,
    hatLagX = 0,
  } = {}) {
    const invXZ = 1 / Math.sqrt(Math.max(0.75, squashY));
    this.bodyGroup.scale.set(invXZ, squashY, invXZ);

    this.pelvisGroup.position.y = pelvisY;
    this.pelvisGroup.rotation.set(0, pelvisYaw, pelvisRoll);

    this.spineGroup.rotation.set(spinePitch, spineYaw, spineRoll);
    this.headGroup.rotation.set(headPitch, headYaw, headRoll);

    const bx = clamp(hatLagX * 0.22, -0.20, 0.20);
    const by = clamp(hatBounce * 0.20, -0.22, 0.14);
    const tip = this.hatLoft.update(bx, by);
    this.pomPom.position.copy(tip);

    this.legs.left.hipPivot.rotation.x = leftHipX;
    this.legs.left.kneePivot.rotation.x = leftKneeX;
    this.legs.left.bootGroup.rotation.x = leftAnkleX;

    this.legs.right.hipPivot.rotation.x = rightHipX;
    this.legs.right.kneePivot.rotation.x = rightKneeX;
    this.legs.right.bootGroup.rotation.x = rightAnkleX;
  }

  updateScarf(t, speed = 1) {
    if (!this.scarfSegments.length) return;
    for (let i = 0; i < this.scarfSegments.length; i++) {
      const seg = this.scarfSegments[i];
      const w1 = Math.sin(TAU * 2 * t - i * 0.65);
      const w2 = Math.sin(TAU * 3 * t - i * 0.9);
      seg.rotation.z = -0.14 + w1 * 0.16 * speed;
      seg.rotation.x = 0.08 + w2 * 0.10 * speed;
    }
  }

  setNeutralPose() {
    this.setLowerBodyPose();
    this.setArmTarget('left', new THREE.Vector3(-0.78, 0.12, 0.12), new THREE.Vector3(-0.6, 0.3, -0.8), 0.2, 0.2);
    this.setArmTarget('right', new THREE.Vector3(0.92, 0.85, 0.24), new THREE.Vector3(0.6, -0.3, -0.6), 0.12, -0.3);
  }
}
