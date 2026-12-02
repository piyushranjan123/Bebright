# BrightInnotech LLC — company website

A ready-to-deploy static website for an IT / software services company.
Plain HTML, CSS and JavaScript — **no build step, no npm, no framework.**
Made for **GitHub + Cloudflare Pages**.

The company name is set to **BrightInnotech** (legal name **BrightInnotech LLC** in the footer and search-engine data). All other names, numbers, quotes and contact details are **placeholders**. Replace them with your own (see step 1).

---

## What's inside

```
it-company-website/
├── index.html              Home page: hero, services, work, process, testimonials, about, contact
├── 404.html                "Page not found" page (Cloudflare uses it automatically)
├── thanks.html             Shown after the contact form is sent (when JavaScript is off)
├── assets/
│   ├── css/styles.css      All styling. Colours and fonts are at the top.
│   ├── js/main.js          Mobile menu + contact form sending
│   └── img/
│       ├── favicon.svg     Browser tab icon / logo
│       ├── og-image.png    Preview image when the link is shared (1200×630)
│       └── og-image.svg    Editable source of the preview image
├── functions/api/contact.js  Cloudflare Pages Function that emails form messages to you
├── _headers                Security + caching headers for Cloudflare
├── _redirects              Short links such as /contact → /#contact
├── robots.txt, sitemap.xml For search engines
└── .gitignore
```

---

## 1. Make it yours

Open the files in any text editor (VS Code is free). Search for `EDIT` to find every place to change.

| What | Where |
|---|---|
| Company name | Find & replace `BrightInnotech` in all `.html` files (the legal name `BrightInnotech LLC` is in the footer and the structured data in `index.html`) |
| Domain | Find & replace `https://www.example.com` in `index.html`, `robots.txt`, `sitemap.xml` |
| Email / phone / address | Find & replace `hello@example.com`, `+1 555 010 0199`, `+15550100199`, `123 Example Street` (also in `assets/js/main.js`) |
| Brand colours & fonts | Top of `assets/css/styles.css` (`--pine` is the main colour, `--signal` the highlight) |
| Logo | Replace `assets/img/favicon.svg` (keep the same file name) |
| Services, case studies, quotes, team facts | The matching sections in `index.html` (each is marked with a comment) |
| Share image | Edit the text in `assets/img/og-image.svg`, then re-export it as `og-image.png` (1200×630) |

**Preview on your computer:** double-clicking `index.html` works for a quick look, but a local server is closer to the real thing. In a terminal, inside this folder:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. (The contact form only works once it is on Cloudflare — or with `npx wrangler pages dev .` if you have Node.js.)

---

## 2. Put the code on GitHub

You need a free GitHub account and Git installed (`git --version` in a terminal to check; on Mac it offers to install it).

1. Go to https://github.com/new
2. Repository name: e.g. `company-website`. Choose **Private** or **Public** (both work with Cloudflare). **Don't** tick "Add a README".
3. Click **Create repository**. Keep the page open — it shows your repo URL.
4. In a terminal, go into this folder:

```bash
cd "path/to/it-company-website"
```

```bash
git init -b main
```

```bash
git add .
```

```bash
git commit -m "First version of the website"
```

5. Connect it to GitHub and upload (replace `YOUR-USERNAME` and `company-website`):

```bash
git remote add origin https://github.com/YOUR-USERNAME/company-website.git
```

```bash
git push -u origin main
```

If Git asks for a password, GitHub needs a **personal access token** instead (GitHub → Settings → Developer settings → Personal access tokens), or install **GitHub Desktop** and use "Add existing repository" → "Publish repository" — no terminal needed.

**Later changes:** edit files, then

```bash
git add . && git commit -m "Update services" && git push
```

Cloudflare redeploys automatically on every push.

---

## 3. Deploy on Cloudflare Pages

1. Sign in at https://dash.cloudflare.com (free account is fine).
2. Go to **Workers & Pages** → **Create** → **Pages** tab → **Connect to Git**.
   (If you only see a Workers screen, look for "Looking to deploy Pages? Get started".)
3. Authorise GitHub and pick your `company-website` repository → **Begin setup**.
4. Build settings — this site needs **no build**:

   | Setting | Value |
   |---|---|
   | Production branch | `main` |
   | Framework preset | `None` |
   | Build command | *(leave empty)* |
   | Build output directory | `/` |
   | Root directory | *(leave empty — unless this folder sits inside a bigger repo; then enter `it-company-website`)* |

5. Click **Save and Deploy**. After about a minute you get a live address like `https://company-website.pages.dev`.

Cloudflare picks up `_headers`, `_redirects`, `404.html` and the `functions/` folder automatically.

### Using a Cloudflare *Worker* instead (deploy command `npx wrangler deploy`)

If Cloudflare created a **Worker** and asks for a deploy command, keep it as `npx wrangler deploy`.
The files `wrangler.jsonc`, `worker.js` and `.assetsignore` make that work:

- `wrangler.jsonc` — the `"name"` must match your Worker's name in the dashboard (default here: `bebright`).
- `worker.js` — runs the contact form at `/api/contact` (it reuses `functions/api/contact.js`).
- `.assetsignore` — keeps code and config files from being published as part of the website.

Contact-form settings go in the Worker's **Settings → Variables and Secrets** (same names as in step 4).

---

## 4. Turn on the contact form

The form sends to `/api/contact`, which is the small Cloudflare function in `functions/api/contact.js`. It emails each message to you using **Resend** (free for 3,000 emails/month).

1. Create an account at https://resend.com and create an **API key**.
2. (Recommended) In Resend → **Domains**, add your domain and add the DNS records it shows (easy if your domain is on Cloudflare). Until you do this, Resend only delivers to the email address you signed up with.
3. In Cloudflare: your Pages project → **Settings** → **Variables and Secrets** → **Add** (for *Production*):

   | Name | Type | Value |
   |---|---|---|
   | `RESEND_API_KEY` | Secret | your Resend key |
   | `CONTACT_TO_EMAIL` | Text | where you want messages, e.g. `hello@yourcompany.com` |
   | `CONTACT_FROM_EMAIL` | Text | e.g. `Website <website@yourcompany.com>` (domain verified in Resend; skip until step 2 is done) |

4. Go to **Deployments** → latest deployment → **⋯** → **Retry deployment** so the new settings take effect.
5. Send yourself a test message from the live site.

Spam: the form has a hidden "honeypot" field that silently drops most bots. For stronger protection, add Cloudflare **Turnstile** later.

### Alternative: no code, use Formspree

If you'd rather not set up Resend:

1. Create a free form at https://formspree.io and copy its URL (looks like `https://formspree.io/f/abcdwxyz`).
2. In `index.html`, change `<form class="contact-form" action="/api/contact"` to `action="https://formspree.io/f/abcdwxyz"`.
3. In `_headers`, add the Formspree address to the security policy: change `connect-src 'self'` to `connect-src 'self' https://formspree.io` and `form-action 'self'` to `form-action 'self' https://formspree.io`.
4. You can delete the `functions/` folder.

---

## 5. Use your own domain

**If your domain is already on Cloudflare (or you buy it there):**

1. Pages project → **Custom domains** → **Set up a custom domain**.
2. Type `www.yourcompany.com` → **Continue** → **Activate domain**. Cloudflare creates the DNS record for you.
3. Repeat for `yourcompany.com` (without www) so both work.

**If your domain is at another registrar (GoDaddy, Namecheap, etc.):**

- Easiest: add the domain to Cloudflare (**Add a site** in the dashboard, free plan) and change the *nameservers* at your registrar to the two Cloudflare gives you. Then follow the steps above.
- Or, for a `www` address only: in Pages → Custom domains add `www.yourcompany.com`, and at your registrar create a **CNAME** record `www` → `company-website.pages.dev`.

HTTPS certificates are issued automatically (can take up to 24 hours, usually minutes).

After the domain works, update `https://www.example.com` in `index.html`, `robots.txt` and `sitemap.xml` (step 1), push, and optionally submit `https://www.yourcompany.com/sitemap.xml` in Google Search Console.

---

## Notes

- **Caching:** files in `/assets/` are cached by browsers for a week (set in `_headers`). If a CSS/JS change doesn't show up, hard-refresh (Ctrl/Cmd + Shift + R).
- **Fonts** load from Google Fonts. To change them, update the `<link href="https://fonts.googleapis.com/...">` in each HTML file and `--font-display` / `--font-body` in `styles.css`.
- **Adding pages:** copy `thanks.html`, rename it (e.g. `careers.html`), change the content, and add a link to it. It will be live at `/careers`.
