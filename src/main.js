import { mountSignatureBanner } from './banner_component.js';
import { PROPOSAL_CONFIGS } from './proposals.js';

async function waitForAssets() {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const imgs = Array.from(document.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((res) => {
            img.onload = res;
            img.onerror = res;
          })
    )
  );
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  const isRender = params.get('render') === '1';

  if (isRender) {
    document.body.classList.add('render-mode');
    const propId = Number(params.get('proposal') || '1');
    const mount = document.getElementById('app');
    const instance = mountSignatureBanner(mount, propId, {
      pixelRatio: window.devicePixelRatio || 2,
    });

    await waitForAssets();
    instance.renderAtTime(Number(params.get('t') || '0'));

    window.setFrameTime = (t) => {
      instance.renderAtTime(t);
    };
    window.__READY__ = true;
    return;
  }

  // Interactive Showcase Mode
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="studio-shell">
      <header class="studio-header">
        <div class="studio-title-group">
          <h1>
            TECH · Firmas Corporativas Navideñas 3D
            <span class="studio-badge">1222 × 100 px · Three.js + Vector IK</span>
          </h1>
          <p>3 propuestas interactivas en Three.js con bucle fluido de 8s (60 fps) exportadas a MP4 de alta calidad.</p>
        </div>
        <div class="studio-controls">
          <button class="btn active" id="btn-play">⏸ Pausar</button>
          <button class="btn" id="btn-theme">🌓 Simular Correo Claro/Oscuro</button>
          <label class="scrub-wrap">
            <span>Progreso: <strong id="scrub-val">0.00</strong></span>
            <input id="scrub-range" type="range" min="0" max="1" step="0.002" value="0" />
          </label>
        </div>
      </header>
      <div class="proposals-stack" id="proposals-stack"></div>
    </div>
  `;

  const stack = document.getElementById('proposals-stack');
  const instances = [];

  for (const id of [1, 2, 3]) {
    const cfg = PROPOSAL_CONFIGS[id];
    const card = document.createElement('section');
    card.className = 'proposal-card';
    card.innerHTML = `
      <div class="proposal-meta">
        <h2>${cfg.title}</h2>
        <span>${cfg.subtitle} · 1222 × 100 px · outputs/${cfg.slug}.mp4</span>
      </div>
      <div class="email-sim light-email">
        <div class="email-signoff">
          <strong>Equipo TECH</strong> — Technology For All<br/>
          Soluciones Enterprise, Odoo 19 & Agentes de IA
        </div>
        <div class="banner-stage-wrap" id="stage-${id}"></div>
      </div>
    `;
    stack.appendChild(card);

    const stage = card.querySelector(`#stage-${id}`);
    instances.push(mountSignatureBanner(stage, id));
  }

  await waitForAssets();

  let playing = true;
  let simTime = 0;
  let lastTs = performance.now();
  const DURATION_MS = 8000;

  const btnPlay = document.getElementById('btn-play');
  const btnTheme = document.getElementById('btn-theme');
  const scrubRange = document.getElementById('scrub-range');
  const scrubVal = document.getElementById('scrub-val');

  btnPlay.addEventListener('click', () => {
    playing = !playing;
    btnPlay.textContent = playing ? '⏸ Pausar' : '▶ Reproducir';
    btnPlay.classList.toggle('active', playing);
    lastTs = performance.now();
  });

  let darkEmail = false;
  btnTheme.addEventListener('click', () => {
    darkEmail = !darkEmail;
    document.querySelectorAll('.email-sim').forEach((el) => {
      el.classList.toggle('light-email', !darkEmail);
      el.classList.toggle('dark-email', darkEmail);
    });
  });

  scrubRange.addEventListener('input', (e) => {
    playing = false;
    btnPlay.textContent = '▶ Reproducir';
    btnPlay.classList.remove('active');
    simTime = parseFloat(e.target.value);
    scrubVal.textContent = simTime.toFixed(2);
    for (const inst of instances) inst.renderAtTime(simTime);
  });

  function loop(now) {
    if (playing) {
      const dt = now - lastTs;
      lastTs = now;
      simTime = (simTime + dt / DURATION_MS) % 1;
      scrubRange.value = simTime.toFixed(3);
      scrubVal.textContent = simTime.toFixed(2);
      for (const inst of instances) inst.renderAtTime(simTime);
    } else {
      lastTs = now;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

init();
