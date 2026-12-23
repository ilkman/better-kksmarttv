# Kuzey Kıbrıs Smart TV

A Turkish-language live TV and radio player for Northern Cyprus, built with React and Vite. Choose a station in the side panel, use the left and right arrow keys to change channels, or press `/` to search. Favorites stay in the current browser. Shared links select a station without autoplay.

## Playback

The directory in `src/stations.js` lists nine TV channels and eight radio stations. The app plays native HLS where available and loads hls.js on demand for other supported browsers. Direct audio streams are tried first when available. External broadcasters control availability and regional restrictions. The player offers a retry and an external link if a feed fails. No streams are copied or relayed.

- [Kuzey Kıbrıs Smart TV](https://www.kuzeykibrissmart.tv/) supplies the station marks and HLS directory.
- [BRTK](https://brtk.net/canli-yayinlar/) and [Radyo Vatan](https://radyovatankktc.com/) supply direct audio feeds. FM frequencies vary by transmitter.
- The harbour previews and radio covers are AI-generated illustrations. Live video replaces the preview when playback starts. The interface uses Inter, Manrope, and Phosphor Icons.

## Development and publishing

With Node.js 24, run `npm ci` and `npm run dev`. Use `npm run build` and `npm run preview` to check a production build. The app uses relative paths for GitHub Pages.

The repository uses `main` for source and `gh-pages` for the published site. Publish the contents of `dist/client/` including `.nojekyll` at the root of `gh-pages`.
