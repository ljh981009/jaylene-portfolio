# Jaylene Lee — Portfolio

A static portfolio with project screenshots, case studies, an image gallery, and an interactive Three.js sculpture.

## Deploy to Cloudflare Pages

Connect this repository with Cloudflare Pages using Git integration.

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Production branch | main |
| Build command | Leave empty |
| Build output directory | dist |
| Root directory | Repository root; leave empty |
| Environment variables | None required |

The ready-to-serve site, including the bundled Three.js code, is committed in `dist/`. No build or dependency installation is required to deploy this version. A private GitHub repository can serve a public Pages website.

For step-by-step instructions in Korean, see [DEPLOY_KO.md](DEPLOY_KO.md).

## Local preview

From this folder, run:

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. Use an HTTP server instead of opening the HTML as a local file, so JavaScript modules load correctly.

## Files

- `dist/`: deployable HTML, CSS, JavaScript, and original project images.
- `dist/site.js`: image viewer, screenshot switching, chapter navigation, and scroll interactions.
- `scene-source.js`: Three.js scene and controls, with reduced-motion support and a canvas fallback.
- `vendor/`: Three.js 0.187.0 and its MIT license.
- `scripts/update-design.py`: homepage generator. Keep its content in sync with direct edits to `dist/index.html` before rerunning it.

To rebuild the scene after editing `scene-source.js`:

```sh
npm exec --yes --package=esbuild -- esbuild scene-source.js --bundle --minify --format=esm --outfile=dist/scene.js --legal-comments=linked
```

Commit the resulting `dist/scene.js` and legal notice with your source changes. Changes pushed to the production branch trigger a Pages deployment when automatic deployments are enabled.

## Credits

Project screenshots were supplied by the portfolio owner. Three.js is distributed under the MIT license; see `vendor/LICENSE` and `dist/scene.js.LEGAL.txt`. The sculpture uses illustrative data.

## Deployment references

- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/configuration/custom-domains/
- https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
