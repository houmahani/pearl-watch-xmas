# Dress the tree for Christmas

A Christmas tree of luminous dust, looked after by four little line-drawn elves: Pip, Moss, Frost and Bramble. It's Christmas Eve, from late afternoon to midnight: help them hang every pearl on the tree, and tap the magpies before they steal them. Break the tree and the elves catch the falling grains and put each one back where it was.

Made by Houmahani Kane for XmasXP 2026 (the WebGPU + agents edition). Every grain of the tree is simulated on the graphics card with WebGPU, and every elf is a small agent that senses the damage, chooses where to work and helps the others.

## Play it on your computer

You need:

- [Node.js](https://nodejs.org) 20.19 or newer (22 recommended). It comes with `npm`.
- A browser with WebGPU: Chrome or Edge, or Safari 26 and newer.

1. **Download the code.** On the GitHub page, click the green **Code** button, then **Download ZIP**, and unzip it. If you use Git, you can run this instead:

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

- **Tap a magpie** to chase it off before it steals a pearl.
- **Drag or hold on the tree** and you break it. The elves will notice.
- **M**, or the button at the top right, turns the sound on or off.
- At midnight the star goes up, if enough pearls are still on the tree.

## Build and publish

```
npm run build
```

This puts the finished site in `dist/`. Every link in it is relative, so you can upload that folder to any web host, at any address. To check the build on your own computer before publishing it, run `npm run preview`.

The build is the clean version: the debug panel, the status line, the D key, the test page and the address options below are only there with `npm run dev`.

**On Vercel**: import the GitHub repository. Vercel recognises Vite on its own (build command `npm run build`, output folder `dist`), so there is nothing to set.

The page's title, description, favicon (`public/favicon.svg`), home-screen icon (`public/img/apple-touch-icon.png`) and share image (`public/img/og-image.jpg`, 1200×630) are set in the head of `index.html`. Some sites, like Facebook and LinkedIn, only show the share image with a full address: once the site is online, put its address in front of `og:image` (for example `https://your-site/img/og-image.jpg`).

## For development

These only work with `npm run dev`.

**Pages**

- `index.html`: the game.
- `characters.html`: the four elves side by side, to work on how they look and behave. Sliders tune them live, and "copy settings" puts the numbers on the clipboard.

**Debug tools**: press **D** to show the settings panel, the status line (grains, frames per second) and a "new tree" button.

**Address options**, added after the address (`http://localhost:5173/?try`):

- `?try`: no game, one button per event (magpie, magpie king, snowball, shooting star, firework, icicle, flock, gust, storm…), and day or night.
- `?sound`: no game, one button per sound.
- `?senses`: shows what the elves sense (holes in the tree, loose grains, where they work, where the hand passed), the gap each elf chose and why, and what they think of you.
- `?evening=0.8`: starts the evening that far in (0 = afternoon, 1 = night). `?eveningSpeed=10` runs it ten times faster.
- `?pearlsUp`: every pearl already hangs.
- `?orbit`, `?bird`, `?gust`, `?storm`, `?shake`, `?invite`, `?naughty`: one event over and over, to test it.

## Folders and files

| Where | What it holds |
| --- | --- |
| `index.html` | The game's page. |
| `characters.html` | The elves' test page (development only). |
| `public/` | Files copied as they are: favicon, home-screen icon, share image. |
| `src/main.js` | Starts everything and runs the frame loop. |
| `src/loader/` | The little tree of dots shown while the game loads. |
| `src/config/` | Every number to tune, one file per subject (`game.js`, `pearls.js`, `magpies.js`, `evening.js`…). |
| `src/data/` | Content: the tree's measured dots and glow, the elves (`characters.js`), what they say, the music. |
| `src/sand/` | The sand game on the graphics card: grains falling, knocked loose, scooped and put back. |
| `src/scene/`, `src/render/` | How the tree, the glow, the paper and the shadow are drawn, and the bloom. |
| `src/tree/` | The tree's shape and the grid it is built from. |
| `src/elf/`, `src/draw/` | Drawing the elves and everything on the canvas in front. |
| `src/crew/` | The elves' behaviour: choosing a gap, ladders, helping each other, defending the pearls, learning. |
| `src/senses/` | What the elves sense, computed on the graphics card. |
| `src/visitor/`, `src/input/` | The visitor's hand, and what the elves think of it. |
| `src/game/` | The night: clock, cards, score card, midnight, the director that sends the threats. |
| `src/intro/` | The opening card's little lesson: a magpie to tap once before the game. |
| `src/threats/` | The magpies and the things flying at the tree. |
| `src/pearls/`, `src/star/` | The pearls, the star and the finale. |
| `src/rebuild/` | The magpie king's crash and the elves pulling the tree back together. |
| `src/evening/`, `src/snow/`, `src/dust/`, `src/weather/` | The light from afternoon to night, the snow, the drifting dust, the wind. |
| `src/wonders/`, `src/wonder/` | The night's wonders: first snow, northern lights, geese, fireworks. |
| `src/speech/`, `src/sound/` | The elves' speech bubbles, and every sound, made live in the browser. |
| `src/styles/` | The Sass styles (`main.scss` joins the parts). |
| `src/helpers/` | Small shared functions (maths, address options, hand-drawn frames). |
| `src/charactersTest/` | The code of the characters page. |
| `tools/` | Python tools that measured the tree from its reference image into `src/data/` (numpy, pillow, scipy). Only needed if the tree changes. |
| `vite.config.js` | The build settings. |
