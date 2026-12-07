# TECH · Firmas Corporativas Navideñas 3D (`1222 × 100 px`)

Tres propuestas de firma corporativa animada en **Three.js** con **Tecito 3D** conectado por cinemática inversa de vectores (`solveTwoBoneIK`) y exportadas a **MP4 de alta calidad (`1222 × 100 px`, 60 fps, H.264 `yuv420p`, bucle continuo de 8 s)**.

## Descarga directa de los videos (`.mp4`)

1. **[`outputs/propuesta_1_tecito_regalos.mp4`](https://github.com/DM-VZTECH/tech-firmas-navidad/raw/main/outputs/propuesta_1_tecito_regalos.mp4)** — Tecito con los pies firmes en la nieve sostiene y libera regalos en un arco suave de luz hasta el árbol nórdico, gira hacia la cámara, guiña el ojo y saluda con movimiento continuo.
2. **[`outputs/propuesta_2_codigo_odoo.mp4`](https://github.com/DM-VZTECH/tech-firmas-navidad/raw/main/outputs/propuesta_2_codigo_odoo.mp4)** — Tecito de pie frente a su estación **Odoo 19** teclea suavemente mientras las tarjetas glassmórficas (`Odoo 19`, `IA Agents`, `CRM · ERP`) se deslizan de forma horizontal hacia el árbol de cristal esmeralda, y celebra saludando con ojos de estrella.
3. **[`outputs/propuesta_3_magia_navidad.mp4`](https://github.com/DM-VZTECH/tech-firmas-navidad/raw/main/outputs/propuesta_3_magia_navidad.mp4)** — Tecito con bufanda esmeralda y varita mágica camina suavemente, enciende el árbol nórdico con estela de estrellas sobre el muñeco de nieve que saluda mientras vuela el trineo.

## Vista previa interactiva / Re-renderizado

```bash
npm install
python3 -m http.server 8000
# Exportar MP4s (requiere Python + playwright + av + Pillow):
python3 render_videos.py
```
