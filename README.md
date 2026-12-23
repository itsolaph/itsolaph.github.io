# itsolaph.github.io

Personal portfolio and verified win archive for `olaph` (`itsolaph`), hosted on GitHub Pages.

## Local preview

Serve the directory with any static HTTP server:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Structure

- `index.html` — static semantic editorial markup for Hero, Verified Wins, Selected Works, About, and Links (readable without JavaScript).
- `tokens.css` / `style.css` — warm paper Light and obsidian Dark monochrome editorial system with sticky left marginalia.
- `field.js` — interactive 10-track monochrome verification-signal trace encoding each verified win, with `prefers-reduced-motion` static fallback.
- `app.js` — Light/Dark theme persistence, discipline filtering, and active section tracking.
- `fonts/` — self-hosted Latin WOFF2 font files.

## Credits

| Asset | Use | License |
|---|---|---|
| [Hanken Grotesk](https://github.com/hanken-co/hanken-grotesk) by Hanken Design Co. | Self-hosted display and body typography (`400`, `500`, `600`) | SIL Open Font License 1.1 |

## License

MIT — see [LICENSE](./LICENSE).
