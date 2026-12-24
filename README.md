# Imron Gamidli

[My homepage](https://gogamid.github.io/) includes an interactive Chocofi with Miryoku ZMK, Colemak-DH, flipped layers and linear Vim navigation.

Run `python3 -m http.server 8000` in the repository root to preview the site. The Pages workflow publishes index.html and assets on pushes to main.

## Keyboard

The self-contained web component in assets/chocofi.js includes Three.js. Embed it with the following markup.

```html
<chocofi-keyboard></chocofi-keyboard>
<script type="module" src="./assets/chocofi.js"></script>
```

The model uses [Chocofi](https://github.com/pashutk/chocofi) switch positions and [Miryoku ZMK](https://github.com/manna-harbour/miryoku_zmk) bindings. The sculpted profile is inspired by [KLP Lamé](https://github.com/braindefender/KLP-Lame-Keycaps).

To rebuild after editing keyboard-source.js, install the build tools locally and run the following commands.

```sh
npm install --no-save --package-lock=false three@0.169.0 esbuild@0.28.2
npx esbuild keyboard-source.js --bundle --format=iife --minify --outfile=assets/chocofi.js --banner:js="/*! Chocofi keyboard | Chocofi PCB by pashutk | Miryoku by Manna Harbour | Three.js
$(cat node_modules/three/LICENSE)
*/"
```
