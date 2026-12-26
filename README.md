# Code art

Figuras hechas de letras, dibujadas con JavaScript. El código que se ve en cada vídeo es el que lo dibuja, y aquí está entero: una carpeta por vídeo, sin nada que instalar.

Descarga el repositorio y abre `index.html`: es la portada con todas las piezas.

| Vídeo | Carpeta | Qué dibuja |
|---|---|---|
| Árbol de Git | [`arbol-git`](arbol-git) | El tronco es `main`, las espirales son ramas, cada bola es un commit y la corona es el merge. |
| Ramo de rosas | [`ramo`](ramo) | Un ramo atado con una cinta. El nombre, las frases y los colores se cambian en las primeras líneas de `bouquet.js`. |
| Rosa | [`rosa`](rosa) | Tallo, hojas, capullo y flor, pétalo a pétalo. |
| Diente de león de escarcha | [`diente-de-leon`](diente-de-leon) | Cada semilla es un copo de nieve, y al final el viento se lleva algunas. |
| Doce uvas | [`uvas`](uvas) | Un `for` de doce vueltas dibuja el racimo, y cada campanada enciende una uva. |
| Reloj de medianoche | [`medianoche`](medianoche) | Una torre con su reloj y una cuenta atrás de diez pasos: al llegar a cero, confeti. |
| Chispa | [`chispa`](chispa) | Un ajolote eléctrico original, entre rayos. |

## Cómo funciona

1. `shapes.js` crea cada figura como miles de puntos en 3D.
2. `engine.js` los gira, se queda con el más cercano de cada celda y elige una letra según la luz.
3. `screen.js` pinta las letras arriba y el código abajo.
4. `pieces/<figura>.js` describe la figura. Es el archivo que se ve en el vídeo.

## Uso

Puedes verlo, ejecutarlo y aprender de él. Para publicarlo o usarlo en un proyecto, escríbeme antes: [@jtorsuarz](https://www.instagram.com/jtorsuarz/). Este repositorio no acepta cambios de fuera.

La tipografía es JetBrains Mono, con licencia OFL (`src/fonts/LICENSE.txt` de cada carpeta).
