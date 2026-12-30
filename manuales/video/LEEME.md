# Los vídeos de la portada de los manuales

Una carpeta por vídeo: `indice.m3u8`, `inicio.mp4` y los trozos `NN.m4s` son el vídeo (1080p, con sonido),
`portada.jpg` es su foto y `avance.mp4`, los segundos mudos que se mueven en la portada.

Van partidos porque el servidor de bulx.es no da ficheros por partes y, sin eso, Safari y el iPhone no
reproducen un .mp4. Se preparan con `generar/videos/trocear.swift` (arriba explica cómo).

Para añadir uno: la carpeta aquí, su sitio y su línea en `VIDEOS_MANUALES` en `../index.html`, su línea en `VIDEOS`
de `../generar-indice.py` y lanzar ese guion. Su dirección para compartir es `/manuales/#video-<carpeta>`.
