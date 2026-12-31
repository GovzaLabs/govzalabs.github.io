# Govza Labs

Studio website — https://govzalabs.ru

Plain static site, no build step. The Govza VPS serves a checkout of `main` as is.
GitHub Pages still publishes the same files at https://govzalabs.github.io.

| Path | What |
| --- | --- |
| `index.html` | Home page |
| `azkar/` | Azkar product page |
| `restaurants/` | Landing page of the white-label ordering platform for restaurants, with its own CSS, script and images |
| `ai-assistant/` | Landing page of the AI assistant, with a scripted chat demo; also uses `restaurants/restaurants.css` for the shared parts |
| `info/` | Each app's support page, privacy policy and terms; see below |
| `404.html` | Not-found page |
| `assets/css/site.css` | All styles; colour and type tokens for light and dark themes at the top |
| `assets/js/site.js` | Theme toggle, header and its drop-down menus, mobile menu, scroll reveals, project previews |
| `assets/js/builder.js`, `assets/css/builder.css` | The platform constructor on `/`, `/restaurants/` and `/ai-assistant/`: the same parts in each page's HTML, with a different set switched on |
| `assets/js/analytics.js` | Firebase Analytics (link and store clicks) |
| `assets/img/` | App icons, project screenshots, share image |
| `deploy/` | The nginx container that serves the site on the VPS |

Run locally: `python3 -m http.server` in the repo root, then open http://localhost:8000.

## App documents

Every app's documents have one address, which the stores and the apps link to, so it must not change:

    https://govzalabs.ru/info?app=darb&type=privacy&lang=ru

`type` is `support`, `privacy` or `terms`; `lang` is `ru` or `en`. nginx (`deploy/nginx`) answers with
`info/<app>/<type>.<lang>.html`, one language per page; without `lang`, or in a language there is no
file for, with the Russian one; without `type`, with support. An unknown app or type is a 404. The
folder is not served in any other way, so this does not work on GitHub Pages or under
`python3 -m http.server`; there, open the files themselves.

For another app, copy a folder in `info/`, and replace the name, the addresses and the text; nginx
needs no change. Change a policy in both languages, with its date, when an app starts keeping a new
kind of data. The pages load no analytics.

Darb is not announced on the site yet: its pages are `noindex`, left out of `sitemap.xml` and
linked from nowhere. When it is, drop the `noindex` and add its six addresses to the sitemap, as for Surayya.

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
