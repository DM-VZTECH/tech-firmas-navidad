import * as THREE from 'three';
import { createProposalScene, PROPOSAL_CONFIGS } from './proposals.js';
import { TAU } from './math_ik.js';

export function mountSignatureBanner(container, proposalId, options = {}) {
  const cfg = PROPOSAL_CONFIGS[proposalId] || PROPOSAL_CONFIGS[1];
  const { pixelRatio = Math.min(window.devicePixelRatio || 1, 2) } = options;

  const root = document.createElement('div');
  root.className = `sig-banner sig-p${proposalId}`;
  root.style.background = cfg.bgGradient;

  // Background wave & left brand architectural SVG frame (z-index: 1)
  const frameSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  frameSvg.setAttribute('viewBox', '0 0 1222 100');
  frameSvg.setAttribute('class', 'sig-frame-svg');
  frameSvg.setAttribute('preserveAspectRatio', 'none');
  frameSvg.innerHTML = `
    <defs>
      <linearGradient id="leftGrad-${proposalId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${proposalId === 3 ? '#0f261a' : proposalId === 2 ? '#111a16' : '#141c18'}" />
        <stop offset="100%" stop-color="${proposalId === 3 ? '#183a28' : proposalId === 2 ? '#192a22' : '#1e2c25'}" />
      </linearGradient>
      <linearGradient id="accentLine-${proposalId}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#65bb36" stop-opacity="0.95" />
        <stop offset="55%" stop-color="${cfg.bottomAccent}" stop-opacity="0.9" />
        <stop offset="100%" stop-color="#cbd5e1" stop-opacity="0.8" />
      </linearGradient>
      <radialGradient id="ambientGlow-${proposalId}" cx="68%" cy="44%" r="48%">
        <stop offset="0%" stop-color="${proposalId === 3 ? '#ecfdf5' : proposalId === 2 ? '#dcfce7' : '#e0f2fe'}" stop-opacity="0.65" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Soft ambient sky highlight -->
    <rect x="155" y="0" width="1067" height="88" fill="url(#ambientGlow-${proposalId})" />

    <!-- Left Architectural Brand Cap housing official TECH logo -->
    <path d="M 0 0 L 164 0 C 158 34, 150 68, 138 86 L 138 100 L 0 100 Z"
          fill="url(#leftGrad-${proposalId})" />
    <path d="M 164 0 C 158 34, 150 68, 138 86"
          fill="none" stroke="url(#accentLine-${proposalId})" stroke-width="2" />
  `;
  root.appendChild(frameSvg);

  // Foreground grounded corporate footer wave (z-index: 3) so footer text is always 100% crisp!
  const footerSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  footerSvg.setAttribute('viewBox', '0 0 1222 100');
  footerSvg.setAttribute('class', 'sig-footer-svg');
  footerSvg.setAttribute('preserveAspectRatio', 'none');
  footerSvg.innerHTML = `
    <path d="M 0 86
             Q 160 83.5, 320 86
             T 640 85.5
             T 960 86
             T 1222 85
             L 1222 100 L 0 100 Z"
          fill="${cfg.bottomWaveFill}" />
    <path d="M 140 85.5
             Q 320 83.5, 480 85.5
             T 800 85.5
             T 1120 85.5
             T 1222 85"
          fill="none" stroke="url(#accentLine-${proposalId})" stroke-width="1.5" opacity="0.95" />
    <!-- Left Architectural Brand Cap edge lock -->
    <path d="M 0 0 L 164 0 C 158 34, 150 68, 138 86 L 138 100 L 0 100 Z"
          fill="url(#leftGrad-${proposalId})" />
    <path d="M 164 0 C 158 34, 150 68, 138 86"
          fill="none" stroke="url(#accentLine-${proposalId})" stroke-width="2" />
  `;
  root.appendChild(footerSvg);

  // Left Brand Lockup Overlay (z-index: 3)
  const brandBox = document.createElement('div');
  brandBox.className = 'sig-brand-box';
  brandBox.innerHTML = `
    <img src="/assets/img/tech_logo_clean.png" alt="TECH - Technology For All" class="sig-tech-logo" />
    <span class="sig-brand-sparkle" style="color:${cfg.sparkColor}">✦</span>
  `;
  root.appendChild(brandBox);

  // Festive Greeting Block (z-index: 3)
  const greetingBox = document.createElement('div');
  greetingBox.className = 'sig-greeting-box';
  greetingBox.innerHTML = `
    <div class="sig-script" style="color:${cfg.greetingColor}">¡Felices Fiestas</div>
    <div class="sig-sub" style="color:${cfg.subGreetingColor}">y próspero año</div>
    <div class="sig-pill-row">
      <span class="sig-spark s1" style="color:${cfg.sparkColor}">✦</span>
      <span class="sig-year-pill" style="background:${cfg.pillBg};color:${cfg.pillText}">2027</span>
      <span class="sig-spark s2" style="color:${cfg.sparkColor2}">✦</span>
    </div>
  `;
  root.appendChild(greetingBox);

  // Three.js WebGL Stage (z-index: 2)
  const canvas = document.createElement('canvas');
  canvas.className = 'sig-webgl-canvas';
  canvas.width = 1222 * pixelRatio;
  canvas.height = 100 * pixelRatio;
  root.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(1222, 100, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const { scene, camera, controller } = createProposalScene(proposalId);

  // Bottom-right corporate micro-footer inside dark wave strip (z-index: 4)
  const footerTag = document.createElement('div');
  footerTag.className = 'sig-footer-tag';
  footerTag.innerHTML = `
    <span class="ft-brand" style="color:#65bb36">${cfg.footerBrand}</span>
    <span class="ft-sep">·</span>
    <span class="ft-sub">${cfg.footerTag}</span>
  `;
  root.appendChild(footerTag);

  container.appendChild(root);

  const spark1 = greetingBox.querySelector('.s1');
  const spark2 = greetingBox.querySelector('.s2');
  const brandSpark = brandBox.querySelector('.sig-brand-sparkle');

  function renderAtTime(t) {
    const wrapped = ((t % 1) + 1) % 1;
    controller.update(wrapped);
    renderer.render(scene, camera);

    const tw1 = 0.65 + 0.35 * Math.sin(wrapped * TAU * 3);
    const tw2 = 0.65 + 0.35 * Math.cos(wrapped * TAU * 3 + 1.1);
    spark1.style.transform = `scale(${(0.75 + tw1 * 0.45).toFixed(3)}) rotate(${(wrapped * 90).toFixed(1)}deg)`;
    spark1.style.opacity = (0.45 + tw1 * 0.55).toFixed(3);
    spark2.style.transform = `scale(${(0.75 + tw2 * 0.45).toFixed(3)}) rotate(${(-wrapped * 90).toFixed(1)}deg)`;
    spark2.style.opacity = (0.45 + tw2 * 0.55).toFixed(3);
    brandSpark.style.opacity = (0.4 + tw1 * 0.55).toFixed(3);
    brandSpark.style.transform = `scale(${(0.8 + tw1 * 0.35).toFixed(3)})`;
  }

  renderAtTime(0);

  return {
    root,
    renderAtTime,
    dispose() {
      renderer.dispose();
    },
  };
}
