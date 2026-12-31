# Code art

Figures made of letters, drawn with JavaScript. The code you see in each video is the code that draws it, and here it is in full: one folder per video, with nothing to install.

Download the repository and open `en/index.html`: it is the gallery with every piece.

| Video | Folder | What it draws |
|---|---|---|
| Git tree | [`git-tree`](git-tree) | The trunk is `main`, the spirals are branches, every ball is a commit and the crown is the merge. |
| Twelve grapes | [`grapes`](grapes) | A `for` loop draws the bunch in twelve turns, and every chime lights one grape. |
| Midnight clock | [`midnight`](midnight) | A clock tower and a countdown from ten: at zero, confetti. |
| Fireworks | [`fireworks`](fireworks) | Every rocket is a function: peony, ring, willow and heart. |
| Hourglass | [`hourglass`](hourglass) | The sand falls from one side to the other, grain by grain, until time runs out. |
| Toast | [`toast`](toast) | Two glasses and a list of bubbles: each one rises, grows and leaves. |
| Camel with gifts | [`camel`](camel) | A queue of gifts: the first one in is the first one out. |
| King cake | [`king-cake`](king-cake) | Eight slices and one bean: `random()` decides where it is. |
| Snowman | [`snowman`](snowman) | It melts in the sun and comes back with the snow: nothing is redrawn, it only moves. |
| Snowflake | [`snowflake`](snowflake) | A branch with smaller branches that are the same function. |
| Coffee | [`coffee`](coffee) | A `while` loop of four sips and a mug that refills. |
| Fireplace | [`fireplace`](fireplace) | A fire made of noise: random numbers joined with smooth curves. |
| Scarf | [`scarf`](scarf) | A loop inside a loop: the rows and the stitches. |
| Aurora | [`aurora`](aurora) | Two curtains of light that move with `Math.sin()`. |
| Arctic fox | [`arctic-fox`](arctic-fox) | The same function dresses it twice: for summer and for winter. |
| Mountain | [`mountain`](mountain) | A height map made of four layers of noise. |
| Cabin | [`cabin`](cabin) | An `if` waits for the night to turn the light on. |
| Owl | [`owl`](owl) | It turns its head 270 degrees and the body never notices. |
| Wolf and moon | [`wolf`](wolf) | Every howl leaves its mouth as a train of waves. |
| Sled | [`sled`](sled) | A duck going downhill: gravity adds speed every second. |
| Iceberg | [`iceberg`](iceberg) | Above, the button. Below, everything else. |
| Penguins | [`penguins`](penguins) | They jump in the order of a `forEach`. |
| Skater | [`skater`](skater) | She pulls her arms in and spins faster. |
| Keyboard | [`keyboard`](keyboard) | Three keys: Ctrl, C and V. |
| Server | [`server`](server) | If it works, hands off. |
| Floppy disk | [`floppy`](floppy) | The save icon, in 3D. |
| Light bulb | [`bulb`](bulb) | A boolean: `light = !light`. |
| Ball of yarn | [`yarn`](yarn) | Spaghetti code, but made of wool. |
| Windmill | [`windmill`](windmill) | Not giants. Windmills. |
| Boxing glove | [`glove`](glove) | A `catch` that punches the bug. |
| Lighthouse | [`lighthouse`](lighthouse) | It turns once every 5000 milliseconds. |
| Compass | [`compass`](compass) | It always turns the short way. |
| Whale | [`whale`](whale) | Its leap is a Bézier curve. |

## How it works

1. `shapes.js` builds each figure as thousands of points in 3D.
2. `engine.js` turns them, keeps the closest one in each cell and picks a letter by its light.
3. `screen.js` paints the letters above and the code below.
4. `pieces/<figure>.js` describes the figure. It is the file you see in the video.

## Use

You can look at it, run it and learn from it. To publish it or use it in a project, write to me first: [@jtorsuarz_en](https://www.instagram.com/jtorsuarz_en/). This repository does not take outside changes.

The typeface is JetBrains Mono, under the OFL license (`src/fonts/LICENSE.txt` in each folder).
