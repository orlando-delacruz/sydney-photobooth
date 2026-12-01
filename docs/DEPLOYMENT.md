# Deployment

## Target

- **Host:** Namecheap static/shared hosting (not EasyWP or WordPress).
- **Domain:** `https://photoboothsydneyhire.com.au/`
- **Publish root:** the contents of `site/` only.
- **Preview:** `preview/` is local-only, noindex and never uploaded.

Namecheap’s standard shared hosting does not provide a Vercel-style Git integration. cPanel has a
Git Version Control feature, but it normally needs a manual “Update from Remote / Deploy” step or a
push to a cPanel-managed repository. The automatic replacement here is GitHub Actions: a push to
`main` mirrors `site/` to the Namecheap document root over FTPS.

```text
GitHub main → GitHub Actions → FTPS mirror → Namecheap document root
```

## One-time setup

### 1. Confirm the hosting details

From Namecheap/cPanel collect:

- FTP or SFTP host, for example `ftp.photoboothsydneyhire.com.au`.
- A dedicated FTP username and password.
- The document root, for example `public_html/` or `/home/USER/public_html/`.
- Whether FTPS and SSH/SFTP are available.

Use a dedicated FTP account limited to the website document root if cPanel allows it. Do not use the
main cPanel account if a limited account is available.

### 2. Create the GitHub repository

Use a private repository unless the owner wants the source public.

If the Namecheap plan turns out to be EasyWP or another WordPress-only product, stop. Use a
static-capable Namecheap plan, or connect the same repository to Cloudflare Pages/Netlify and keep
Namecheap for DNS. Do not force this static site into WordPress.

```powershell
Set-Location "C:\Users\SSD-ORLANDO\Documents\Project\sydney-photobooth"
git init
git add .
git commit -m "Sydney Photobooth site"
git branch -M main
git remote add origin git@github.com:OWNER/REPOSITORY.git
git push -u origin main
```

Replace `OWNER/REPOSITORY` with the real repository. If Git asks for authentication, use GitHub CLI,
SSH keys or a personal access token configured on this machine.

### 3. Add repository secrets

In GitHub: **Settings → Secrets and variables → Actions → New repository secret**.

| Secret | Value |
| --- | --- |
| `NAMECHEAP_FTP_SERVER` | FTP host, for example `ftp.photoboothsydneyhire.com.au` |
| `NAMECHEAP_FTP_USERNAME` | Dedicated FTP username |
| `NAMECHEAP_FTP_PASSWORD` | FTP password |
| `NAMECHEAP_FTP_DIR` | Document root, for example `public_html/` |

The workflow fails fast if any secret is missing. Never commit these values.

Before installing lftp or opening an FTP connection, the workflow runs
`node scripts/check-live-config.mjs`. It stops the run unless
`site/assets/js/emailjs-config.js` has `liveSending: true` and non-empty service, template, public and
reCAPTCHA site keys. The current config has the public IDs; the EmailJS template must also have
reCAPTCHA v2 enabled with the secret key before the live test.

### 4. Confirm the workflow

The workflow lives at `.github/workflows/deploy.yml`. It runs on every push to `main` and can also
be started manually from the Actions tab.

It uploads **only** `site/`. The `preview/`, `docs/`, `tests/`, `scripts/`, `workflow/` and root
Markdown files are not uploaded.

## First deployment

1. Back up the current document root, DNS zone, MX records and `.htaccess`.
2. Push to `main` or run **Deploy site to Namecheap** manually.
3. Watch the Actions log for a successful mirror.
4. Open the site over HTTPS and verify:
   - the page and all assets load;
   - section links and package prefill work;
   - the form shows the live reCAPTCHA;
   - one labelled test enquiry reaches `photoboothsydneyhire@gmail.com`;
   - the inbox shows the expected fields and the visitor Reply-To.
5. Confirm the JavaScript response revalidates rather than serving a month-old cached config.

## Safety notes

- The workflow does **not** use `--delete`. Removed or renamed files remain on the host until cleaned
  up manually. This is deliberate: the document root may contain `.well-known`, `cgi-bin` or other
  host-managed files.
- Do not add `--delete` unless the document root is dedicated to this site and a fresh backup exists.
- FTPS certificate verification is enabled. Do not disable it to work around a host certificate
  problem; use SFTP/SSH instead.
- If Namecheap provides SFTP, switch the `open` line to an `sftp://` URL and use an SSH key where
  possible. FTPS with a dedicated password is the fallback.
- Protect `main` with branch protection if other people can push. Every push to `main` deploys.
- Keep the GitHub repository private if it contains approval notes or client material.

## Rollback

Preferred:

1. Revert the bad commit on `main`.
2. Push the revert; GitHub Actions redeploys the previous `site/` contents.
3. If a removed file must disappear, remove it from the host manually after taking a backup.

Fallback:

1. Restore the document-root backup.
2. Restore `.htaccess` and DNS changes if they were part of the release.
3. Confirm HTTPS, MX records and the enquiry form.

## Manual package

If Actions is unavailable:

```powershell
Set-Location "C:\Users\SSD-ORLANDO\Documents\Project\sydney-photobooth"
Compress-Archive -Path "site\*" -DestinationPath "sydney-photobooth-site.zip" -Force
```

Upload and extract the zip into the confirmed document root. Do not upload the repository root.
