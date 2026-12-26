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
| Fuegos artificiales | [`fuegos-artificiales`](fuegos-artificiales) | Cada cohete es una función: peonía, anillo, sauce y corazón. |
| Reloj de arena | [`reloj-de-arena`](reloj-de-arena) | La arena baja de un lado a otro, grano a grano, hasta que se acaba el tiempo. |
| Brindis | [`brindis`](brindis) | Dos copas y una lista de burbujas: cada una sube, crece y se va. |
| Camello con regalos | [`camello`](camello) | Una cola de regalos: el primero que llega es el primero que sale. |
| Roscón de Reyes | [`roscon`](roscon) | Ocho trozos y un haba: `random()` decide en cuál está. |
| Muñeco de nieve | [`muneco-de-nieve`](muneco-de-nieve) | Se derrite con el sol y vuelve con la nieve: nada se redibuja, solo se mueve. |
| Copo de nieve | [`copo-de-nieve`](copo-de-nieve) | Una rama con ramas más pequeñas que son la misma función. |
| Café | [`cafe`](cafe) | Un `while` de cuatro sorbos y una taza que se rellena. |
| Chimenea | [`chimenea`](chimenea) | Un fuego hecho de ruido: números al azar unidos con curvas suaves. |
| Bufanda | [`bufanda`](bufanda) | Un bucle dentro de otro: las filas y los puntos. |
| Aurora boreal | [`aurora`](aurora) | Dos cortinas de luz que se mueven con `Math.sin()`. |
| Zorro ártico | [`zorro-artico`](zorro-artico) | La misma función lo viste dos veces: de verano y de invierno. |
| Montaña | [`montana`](montana) | Un mapa de alturas hecho con cuatro capas de ruido. |
| Cabaña | [`cabana`](cabana) | Un `if` espera a la noche para encender la luz. |
| Búho | [`buho`](buho) | Gira la cabeza 270 grados y el cuerpo ni se entera. |
| Lobo y luna | [`lobo`](lobo) | Cada aullido sale de la boca como un tren de ondas. |
| Trineo | [`trineo`](trineo) | Un pato cuesta abajo: la gravedad suma velocidad cada segundo. |
| Iceberg | [`iceberg`](iceberg) | Arriba, el botón. Abajo, todo lo demás. |
| Pingüinos | [`pinguinos`](pinguinos) | Saltan en el orden de un `forEach`. |
| Patinadora | [`patinadora`](patinadora) | Recoge los brazos y gira más deprisa. |
| Teclado | [`teclado`](teclado) | Tres teclas: Ctrl, C y V. |
| Servidor | [`servidor`](servidor) | Si funciona, no lo toques. |
| Disquete | [`disquete`](disquete) | El icono de guardar, en 3D. |
| Bombilla | [`bombilla`](bombilla) | Un booleano: `luz = !luz`. |
| Ovillo | [`ovillo`](ovillo) | Código espagueti, pero de lana. |
| Molino | [`molino`](molino) | No son gigantes, son molinos. |
| Guante de boxeo | [`guante`](guante) | Un `catch` que golpea al bug. |
| Faro | [`faro`](faro) | Da una vuelta cada 5000 milisegundos. |
| Brújula | [`brujula`](brujula) | Gira siempre por el lado corto. |
| Ballena | [`ballena`](ballena) | Su salto es una curva de Bézier. |
| Chispa | [`chispa`](chispa) | Un ajolote eléctrico original, entre rayos. |

## Cómo funciona

1. `shapes.js` crea cada figura como miles de puntos en 3D.
2. `engine.js` los gira, se queda con el más cercano de cada celda y elige una letra según la luz.
3. `screen.js` pinta las letras arriba y el código abajo.
4. `pieces/<figura>.js` describe la figura. Es el archivo que se ve en el vídeo.

## Uso

Puedes verlo, ejecutarlo y aprender de él. Para publicarlo o usarlo en un proyecto, escríbeme antes: [@jtorsuarz](https://www.instagram.com/jtorsuarz/). Este repositorio no acepta cambios de fuera.

La tipografía es JetBrains Mono, con licencia OFL (`src/fonts/LICENSE.txt` de cada carpeta).
