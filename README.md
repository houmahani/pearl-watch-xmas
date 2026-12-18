# Pearl Watch

A Christmas tree of luminous dust, looked after by three little line-drawn elves: Pip, Moss and Frost. It's Christmas Eve, from late afternoon to midnight, in about one minute: the elves hang six pearls on the tree, and you tap the magpies before they steal them. Keep at least three pearls on the tree and at midnight the star goes up.

Made by Houmahani Kane for XmasXP 2026 (the WebGPU + agents edition). Every grain of the tree is simulated on the graphics card with WebGPU, and every elf is a small agent that senses what happens, chooses what to do and helps the others.

**▶ Play it live: [xmasxp.com/2026/17/pearl-watch](https://xmasxp.com/2026/17/pearl-watch/)**

![The tree of dust in the late afternoon, three elves at its foot](docs/day.webp)

| Night | Midnight |
| --- | --- |
| ![The tree at night, every grain a fairy light](docs/night.webp) | ![At midnight the star goes up and the northern lights come](docs/midnight.webp) |

## Made with

In the site:

- **WebGPU**: the browser's graphics API it runs on.
- **Three.js** (r180) and its `WebGPURenderer`.
- **TSL** (Three.js Shading Language): all the GPU code, meaning the shaders, the sand simulation and the bloom.
- **WebGPU compute shaders**: the falling-sand simulation.
- **Canvas 2D**: the elves, magpies and speech bubbles, drawn over the scene.
- **Web Audio API**: all the sound, made live, nothing loaded.

To build it:

- **Vite** 8.
- **Sass**.
- **Plain JavaScript** (ES modules), no framework.
- **Node.js** 20.19 or newer.

Dev only, not in the build:

- **lil-gui**: the debug panel.
- **Python**: the scripts in `tools/` that measure the tree from the reference image.

## Play it on your computer

You need:

- [Node.js](https://nodejs.org) 20.19 or newer (22 recommended). It comes with `npm`.
- A browser with WebGPU: Chrome or Edge, or Safari 26 and newer.

1. **Download the code.** On the GitHub page, click the green **Code** button, then **Download ZIP**, and unzip it. With Git, run this instead:

   ```
   git clone https://github.com/houmahani/xmas-xp-2026.git
   ```

2. **Open a terminal in the folder**: the one that holds `package.json`. On a Mac, right-click the folder in the Finder and choose **New Terminal at Folder**.

3. **Install** (once):

   ```
   npm install
   ```

4. **Start it**:

   ```
   npm run dev
   ```

5. **Open** the address it prints, usually <http://localhost:5173>. Turn the sound on.

Stop it with `Ctrl + C` in the terminal.

## How to play

- **Tap a magpie** to chase it off before it steals a pearl. The opening card lets you try once.
- At midnight, with at least 3 pearls on the tree, the star goes up, the northern lights come and the elves thank you. If the magpies take every pearl, the night ends there.
- **Shake the window** (drag it fast back and forth) or the phone, and the tree trembles.
- **M**, or the button at the top right, turns the sound on or off.

## Build and publish

```
npm run build
```

This puts the finished site in `dist/`. Every link in it is relative, so the folder works at any address, including a sub-folder.

**To put it on xmasxp.com**, where it lives at `https://xmasxp.com/2026/17/pearl-watch/`:

1. Run `npm run build`.
2. Upload **what is inside** `dist/` (`index.html`, `favicon.svg`, `assets/`, `img/`) into that folder on the server, so `index.html` sits at `/2026/17/pearl-watch/index.html`.
3. Open the address and check it plays.

To check the build on your own computer first, run `npm run preview` and open the address it prints.

The title, description, favicon (`public/favicon.svg`), home-screen icon (`public/img/apple-touch-icon.png`) and share image (`public/img/og-image.jpg`, 1200×630) are set in the head of `index.html`.

The build is the clean version: the debug panel, the D key, the test page and the address options below only exist with `npm run dev`.

## Videos

`videos/` holds the ready-made videos to post with the launch: one for X (Twitter) and one vertical reel for Instagram. They are not part of the website and are not uploaded with `dist/`.

## For development

These only work with `npm run dev`.

**Pages**

- `index.html`: the game.
- `characters.html`: the elves side by side, to work on how they look and behave. Sliders tune them live, and "copy settings" puts the numbers on the clipboard.

**Debug tools**: press **D** to show the settings panel, the status line (grains, frames per second) and a "new tree" button.

**Address options**, added after the address (`http://localhost:5173/?try`):

- `?try`: no game, one button per event (magpie, storm, geese, fireworks…), and day or night.
- `?sound`: no game, one button per sound.
- `?senses`: shows what the elves sense and why they chose what they do.
- `?evening=0.8`: starts the evening that far in (0 = afternoon, 1 = night). `?eveningSpeed=10` runs it ten times faster.
- `?pearlsUp`: every pearl already hangs.
- `?storm`, `?shake`: one event over and over, to test it.

**What's in the game**: `src/config/experience.js` lists the parts switched on and off. Everything switched off (breaking the tree by hand, the repairs, snowballs, ladder holding, little games with the elves…) is still in the code from earlier versions, ready to come back.

## Folders and files

| Where | What it holds |
| --- | --- |
| `index.html` | The game's page. |
| `characters.html` | The elves' test page (development only). |
| `public/` | Files copied as they are: favicon, home-screen icon, share image. |
| `videos/` | The launch videos (not part of the site). |
| `docs/` | The pictures shown in this README (not part of the site). |
| `src/main.js` | Starts everything and runs the frame loop. |
| `src/loader/` | The little tree of dots shown while the game loads. |
| `src/config/` | Every number to tune, one file per subject (`game.js`, `pearls.js`, `magpies.js`, `evening.js`, `sound.js`…). |
| `src/data/` | Content: the tree's measured dots and glow, the elves (`characters.js`), the night (`chapters.js`), what they say, the music. |
| `src/sand/` | The sand game on the graphics card: grains falling, knocked loose, scooped and put back. |
| `src/scene/`, `src/render/` | How the tree, the glow, the paper and the shadow are drawn, and the bloom. |
| `src/tree/` | The tree's shape and the grid it is built from. |
| `src/elf/`, `src/draw/` | Drawing the elves and everything on the canvas in front. |
| `src/crew/` | The elves' behaviour: choosing what to do, ladders, defending the pearls, learning. |
| `src/senses/` | What the elves sense, computed on the graphics card. |
| `src/visitor/`, `src/input/` | The visitor's hand, and what the elves think of it. |
| `src/game/` | The night: clock, cards, little score card, midnight, the director that sends the magpies. |
| `src/intro/` | The opening card's little lesson: a magpie to tap once before the game. |
| `src/threats/` | The magpies and the things flying at the tree. |
| `src/pearls/`, `src/star/` | The pearls, the star and the finale. |
| `src/rebuild/` | The tree bursting into a cloud and flying back together. |
| `src/evening/`, `src/snow/`, `src/dust/`, `src/weather/` | The light from afternoon to night, the snow, the drifting dust, the wind and the storm. |
| `src/wonders/`, `src/wonder/` | The northern lights, the geese, the fireworks. |
| `src/speech/`, `src/sound/` | The elves' speech bubbles, and every sound, made live in the browser. |
| `src/styles/` | The Sass styles (`main.scss` joins the parts). |
| `src/helpers/` | Small shared functions (maths, address options, hand-drawn frames). |
| `src/charactersTest/` | The code of the characters page. |
| `tools/` | Python tools that measured the tree from its reference image into `src/data/` (numpy, pillow, scipy). Only needed if the tree changes. |
| `vite.config.js` | The build settings. |
