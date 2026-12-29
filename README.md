# rudrapratapsinghjadon

Personal portfolio of Rudra Pratap Singh Jadon, AI Engineer.

Live at https://rudrajadon.in/

A hand-written static site: no framework, no build step, no dependencies.

## Run locally

```sh
npm run dev   # or: python3 -m http.server 4173
```

Open http://127.0.0.1:4173.

## Hosting and routes

The site is deployed on Vercel (project `rudrapratapsinghjadon`), which owns the domain rudrajadon.in. Pushing to `main` redeploys it. There is no build step: in Vercel, set Framework to "Other" and leave the build command empty.

`vercel.json` routes the project paths:

| Path | Goes to |
| --- | --- |
| `/` | this portfolio |
| `/mpgroundwater/` | proxied to the groundwater app on Vercel (`groundwater-madhya-pradesh.vercel.app`, built with `basePath: '/mpgroundwater'`) |
| `/iplwithfriends` | redirects to https://iplwithfriends.in (its sign-in is tied to that domain) |
| `/interviewiq/` | Rewrite to the InterviewIQ Vercel project (`interviewiq-rho-five.vercel.app`, site + API) |

DNS at GoDaddy: `A @ 216.198.79.1` and `CNAME www e53058420ea95de6.vercel-dns-017.com`.

## Edit the portfolio

- `index.html` holds all content: intro, selected work, experience, highlights, more projects, stack and contact.
- `styles.css` holds the design tokens (top of the file), layout and animation.
- `main.js` handles copy email, the phone stack toggle and the side-art fade.
- `assets/` holds photos, self-hosted fonts, the social preview image and the resume PDF.
- The portrait at the top is layered: `assets/art/print-sky.svg`, the cut-out photo, then `assets/art/print-waves.svg`.

To replace the resume, overwrite `assets/rudra-jadon-resume.pdf`. If you change the hero photo, regenerate `assets/og-image.png` (1200 × 630) so link previews match.
