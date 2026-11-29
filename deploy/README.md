# Deployment helpers

These files sit outside `site/` and are **not** part of the publishable web root.

- `htaccess.example` — optional Apache/LiteSpeed configuration for HTTPS, basic security headers,
  compression, caching and the 404 page. JavaScript is deliberately set to revalidate so a changed
  EmailJS config is not held by a month-long cache. Review before use and verify the actual
  `Cache-Control` response headers on the live host.
- `htaccess-preview.example` — staging-only `X-Robots-Tag: noindex` header. Never apply it to the
  production document root.
- `robots-preview.txt` — disallow-all robots file for a staging-only copy.
- The intended production upload is only the contents of `site/`, with `index.html` at the document
  root.
- The local preview is generated into `preview/` by `node scripts/build-preview.mjs`. That folder is
  ignored by source control, carries noindex metadata and must not be used as the production upload.
- Do not upload `docs/`, `tests/`, `scripts/`, `preview/`, the reference projects, or local
  screenshots.

The current public domain check and blockers are in `../docs/RELEASE-READINESS.md`.
