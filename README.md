# Bigfoot Website (`bigfoot/website`)

The official website of **Bigfoot OS** — a dependency-free static site deployed on **GitLab Pages** (`https://bigfoot.pages.sector64.net/website/`).

![Bigfoot OS — Open-Source Linux Smart TV Operating System](site/assets/img/social-preview.png)

Built to the [Bigfoot design system](https://git.sektor64.net/bigfoot/design-guidelines) using system fonts and zero third-party network requests.

## Quick Start (Local Preview)

```bash
./scripts/build-assets.sh
python3 scripts/check-site.py
python3 -m http.server --directory site 8000   # http://localhost:8000
```

## Documentation (`docs/`)

| Document | Scope |
| :--- | :--- |
| [`docs/architecture-and-deployment.md`](docs/architecture-and-deployment.md) | Repository layout, asset synchronization, validation rules, and GitLab Pages deployment configuration. |

## License

Apache-2.0 — see [`LICENSE`](LICENSE).
