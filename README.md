# TECH · Firmas Corporativas Navideñas 3D (`1222 × 100 px`)

Tres propuestas de firma corporativa animada en **Three.js** con **Tecito 3D** conectado por cinemática inversa de vectores (`solveTwoBoneIK`) y exportadas a **MP4 de alta calidad (`1222 × 100 px`, 60 fps, H.264 `yuv420p`, bucle continuo de 8 s)**.

## Descarga directa de los videos (`.mp4`)

1. **[`outputs/propuesta_1_tecito_regalos.mp4`](https://github.com/DM-VZTECH/tech-firmas-navidad/raw/main/outputs/propuesta_1_tecito_regalos.mp4)** — Tecito se desliza en *hover-boots* escoltando su plataforma flotante de regalos TECH, entrega un regalo al árbol nórdico y saluda guiñando el ojo.
2. **[`outputs/propuesta_2_codigo_odoo.mp4`](https://github.com/DM-VZTECH/tech-firmas-navidad/raw/main/outputs/propuesta_2_codigo_odoo.mp4)** — Tecito flota orquestando su terminal holográfica de **Odoo 19** y lanzando tarjetas glassmórficas 3D (`Odoo 19`, `IA Agents`, `CRM · ERP`) por fibras luminosas al árbol de cristal esmeralda.
3. **[`outputs/propuesta_3_magia_navidad.mp4`](https://github.com/DM-VZTECH/tech-firmas-navidad/raw/main/outputs/propuesta_3_magia_navidad.mp4)** — Tecito con bufanda esmeralda y varita mágica camina, enciende el árbol nórdico con estela de estrellas sobre el muñeco de nieve que saluda mientras vuela el trineo.

## Vista previa interactiva / Re-renderizado

```bash
npm install
python3 -m http.server 8000
# Exportar MP4s (requiere Python + playwright + av + Pillow):
python3 render_videos.py
```
