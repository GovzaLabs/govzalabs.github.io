# Govza Labs

Studio website — https://govzalabs.ru

Plain static site, no build step. The Govza VPS serves a checkout of `main` as is.
GitHub Pages still publishes the same files at https://govzalabs.github.io.

| Path | What |
| --- | --- |
| `index.html` | Home page |
| `azkar/` | Azkar product page |
| `azkar/`, `darb/`, `surayya/` → `support/`, `privacy/`, `terms/` | Each app's support page, privacy policy and terms, in Russian and English (`#en`); see below |
| `404.html` | Not-found page |
| `assets/css/site.css` | All styles; colour and type tokens for light and dark themes at the top |
| `assets/js/site.js` | Theme toggle, header, mobile menu, scroll reveals, project previews |
| `assets/js/analytics.js` | Firebase Analytics (link and store clicks) |
| `assets/img/` | App icons, project screenshots, share image |
| `deploy/` | The nginx container that serves the site on the VPS |

Run locally: `python3 -m http.server` in the repo root, then open http://localhost:8000.

## App documents

The stores and the apps link to `/<app>/support/`, `/<app>/privacy/` and `/<app>/terms/`, so these
addresses must not change. Both languages are on one page, Russian first. Change a policy in both, with its
date, when an app starts keeping a new kind of data. The pages load no analytics.

Darb and Surayya are not announced on the site yet: their pages are `noindex`, left out of
`sitemap.xml` and linked from nowhere, and `/darb/` and `/surayya/` only lead on to the support page.

For another app, copy a folder and replace the name, the addresses in the head and the text.

## Publishing

The checkout on the VPS is `/home/apps/govzalabs`, mounted read-only into the
`govzalabs-site` container. Push to `main`, then:

```bash
ssh govza-vps 'git -C /home/apps/govzalabs pull --ff-only'
```

The new files are live at once. Browsers keep `site.css` for 10 minutes, so after
changing it raise its `?v=` in every page (`grep -rl 'site.css?v=' --include='*.html' .`). Only a change in `deploy/` needs more:

```bash
ssh govza-vps 'docker exec govzalabs-site nginx -t && docker exec govzalabs-site nginx -s reload'   # deploy/nginx
ssh govza-vps 'docker compose -f /home/apps/govzalabs/deploy/docker-compose.yml up -d'             # docker-compose.yml
```

The VPS's nginx-proxy routes `govzalabs.ru` and `www.govzalabs.ru` to the
container and renews their certificates by itself. DNS: two A records, `@` and
`www`, to `51.250.114.111`.
