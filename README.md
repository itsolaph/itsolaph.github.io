# itsolaph.github.io

Personal portfolio and verified win archive for `olaph` (`itsolaph`), hosted on GitHub Pages.

## Local preview

Serve the directory with any static HTTP server:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Structure

- `index.html` — static semantic markup for Home, Wins, Works, Info, and Links (readable without JavaScript).
- `tokens.css` / `style.css` — monochrome hairline-frame layout with Dark, Light, and Monospaced modes.
- `stipple.js` — lightweight WebGL monochrome stipple-grain background shader with 2D canvas and `prefers-reduced-motion` fallbacks.
- `app.js` — hash routing (`#wins`, `#works`, `#info`, `#links`), discipline filtering, and appearance toggles.
- `fonts/` — self-hosted Latin WOFF2 font files.

## Credits

| Asset / Reference | Use | License |
|---|---|---|
| [Outfit](https://github.com/Outfitio/Outfit-Fonts) by Rodrigo Fuenzalida | Self-hosted sans-serif display and body typography (`200`, `300`, `400`, `500`) | SIL Open Font License 1.1 |
| [IBM Plex Mono](https://github.com/IBM/plex) by IBM | Self-hosted monospace toggle mode (`300`, `400`, `500`) | SIL Open Font License 1.1 |

## License

MIT — see [LICENSE](./LICENSE).
