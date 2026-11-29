# rudrapratapsinghjadon

Personal portfolio of Rudra Pratap Singh Jadon, AI Engineer.

Live at https://rudrajadon.github.io/rudrapratapsinghjadon/

A hand-written static site: no framework, no build step, no dependencies.

## Run locally

```sh
npm run dev   # or: python3 -m http.server 4173
```

Open http://127.0.0.1:4173.

## Host on GitHub Pages

1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/ (root)**, then save.

The `.nojekyll` file serves the root as a plain static site. Pushing to `main` updates the live site.

## Edit the portfolio

- `index.html` holds all content: hero, numbers, project model cards, experience, lab repos, stack, about and contact.
- `styles.css` holds the design tokens (top of the file), layout and animation.
- `main.js` drives the hero neural network, the project visuals, the command menu (Ctrl/⌘ K or `/`) and scroll effects.
- `assets/` holds photos, self-hosted fonts, the social preview image and the resume PDF.

To replace the resume, overwrite `assets/rudra-jadon-resume.pdf`. If you change the hero photo, regenerate `assets/og-image.png` (1200 × 630) so link previews match.
