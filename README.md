# Kuzey Kıbrıs Smart TV

A Turkish-language live TV and radio player for Northern Cyprus, built with React and Vite. Choose a station in the side panel, use the left and right arrow keys to change channels, or press `/` to search. Favorites stay in the current browser. Shared links select a station without autoplay.

## Playback

The directory in `src/stations.js` lists nine TV channels and eight radio stations. The app plays only HLS streams listed by Kuzey Kıbrıs Smart TV. It uses native HLS where available and loads hls.js on demand for other supported browsers. If a feed fails, the player offers a retry and a link to that station on the official site. No streams are copied or relayed.

- [Kuzey Kıbrıs Smart TV](https://www.kuzeykibrissmart.tv/) supplies the station marks and HLS directory.
- The harbour previews and radio covers are AI-generated illustrations. Live video replaces the preview when playback starts. The interface uses Inter, Manrope, and Phosphor Icons.

## Development and publishing

With Node.js 24, run `npm ci` and `npm run dev`. Use `npm run build` and `npm run preview` to check a production build. The app uses relative paths for GitHub Pages.

Before publishing, run `node --test tests/official-sources.test.mjs` to compare the station list, HLS addresses and player links with the [official directory](https://www.kuzeykibrissmart.tv/dmxConnect/api/tvtable.php). This requires network access. Separately test playback for each station in a browser. A matching address alone cannot confirm that a stream plays.

The repository uses `main` for source and `gh-pages` for the published site. Publish the contents of `dist/client/` including `.nojekyll` at the root of `gh-pages`.
