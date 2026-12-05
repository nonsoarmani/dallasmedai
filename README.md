# DallasMedAI: Beginner's Guide

A fast, free-to-host directory of AI-enabled clinics in Dallas–Fort Worth, built with Astro and Tailwind.
There is no database. All content lives in three files in `src/data/`.

## What's inside

```
dallasmedai/
├── astro.config.mjs        site URL + sitemap settings
├── package.json            project list of tools
├── public/                 favicon, robots.txt, og-default.png (social share image)
├── data-import/            CSV template for bulk-adding clinics
├── scripts/import-clinics.mjs   turns your CSV into clinics.json
└── src/
    ├── data/
    │   ├── clinics.json       <-- YOUR CLINICS (edit this)
    │   ├── specialties.json   4 specialties + their text and FAQs
    │   └── locations.json     8 cities / suburbs
    ├── lib/data.ts            site settings (name, email, Web3Forms key) + helpers
    ├── lib/schema.ts          Google structured-data (JSON-LD) builders
    ├── layouts/               page templates
    ├── components/            header, footer, clinic card, FAQ, trust banner
    └── pages/                 /, /specialty, /location, /best, /clinic, /for-clinics, /about
```

Pages are generated automatically: 12 clinics + 4 specialties + 8 locations + 14 "specialty in city" pages + the main pages = **40 pages**. Add a clinic and all its pages appear on the next build. "Specialty in city" pages are only created when at least one clinic exists for that combination (this avoids empty pages that Google dislikes).

---

## Step 1: Install the tools (one time)

1. Go to **https://nodejs.org** and download the **LTS** version. Install it, clicking Next through everything.
2. Install **VS Code** from https://code.visualstudio.com if you haven't.
3. Unzip this project and open the `dallasmedai` folder in VS Code (**File → Open Folder**).
4. Open the built-in terminal: **Terminal → New Terminal**.
5. Copy-paste and press Enter:

```
npm install
```

Wait about a minute. (Warnings in yellow are normal.)

## Step 2: Preview the site on your computer

In the VS Code terminal:

```
npm run dev
```

Open **http://localhost:4321** in your browser. Edits you save show up instantly. Press `Ctrl + C` in the terminal to stop.

To check that everything builds without errors (do this before publishing):

```
npm run build
```

## Step 3: Set up the contact form (5 minutes)

1. Go to **https://web3forms.com**, enter your email, and they email you an **Access Key**.
2. In VS Code open `src/lib/data.ts`.
3. Replace `PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE` with your key (keep the quotes).
4. While you're there, change `hello@dallasmedai.com` to your real email.

Clinic applications will now arrive in your inbox.

## Step 4: Put the code on GitHub (no commands)

1. Create a free account at **https://github.com**.
2. In VS Code, click the **Source Control** icon on the left (branch icon).
3. Click **Publish to GitHub**. Choose **Private repository** (or public, either works) and keep all files ticked.
4. Done. Your code is online.

Later, after any change: in Source Control type a short message (e.g. "Add 5 clinics"), click **Commit**, then **Sync Changes**.

## Step 5: Publish on Cloudflare Pages and connect dallasmedai.com

1. Make a free account at **https://dash.cloudflare.com**.
2. Go to **Workers & Pages → Create → Pages → Connect to Git**, and authorize GitHub, then choose your repo.
3. Use these build settings:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Click **Save and Deploy**. In about a minute you get a `something.pages.dev` address.
5. Open the project → **Custom domains → Set up a custom domain** → type `dallasmedai.com`.
   - If your domain's DNS is already at Cloudflare, it connects with one click.
   - If not, Cloudflare shows you nameservers to enter where you bought the domain (GoDaddy, Namecheap, etc.). DNS can take from a few minutes to a few hours.
6. Every time you sync to GitHub, the site rebuilds and updates automatically.

**After launch (important for SEO):** go to https://search.google.com/search-console, add `dallasmedai.com`, and submit this sitemap: `https://dallasmedai.com/sitemap-index.xml`.

---

## Step 6: Add or edit clinics later

### Option A: One clinic (copy and paste)

Open `src/data/clinics.json`. Copy an existing clinic block (from `{` to `},`), paste it right after, and change the text.

Template:

```json
{
  "slug": "clinic-name-city",
  "name": "Clinic Name",
  "specialty": "ai-med-spas",
  "location": "plano",
  "address": "123 Main St, Suite 100",
  "city": "Plano",
  "zip": "75024",
  "phone": "(972) 555-0100",
  "website": "https://clinicwebsite.com",
  "bookingUrl": "https://clinicwebsite.com/book",
  "description": "Two sentences about the clinic and its technology.",
  "tech": [
    { "name": "VISIA Skin Analysis", "description": "What it does, in plain words." }
  ],
  "priceFrom": "Treatments from $350",
  "financing": ["CareCredit", "Cherry", "HSA/FSA"],
  "freeConsult": true,
  "featured": false,
  "verified": false
}
```

Rules:
- `slug` must be unique, all lowercase, words joined with dashes. It becomes the web address.
- `specialty` must be exactly one of: `ai-med-spas`, `robotic-dental-implants`, `longevity-full-body-mri`, `robotic-hair-restoration`.
- `location` must be exactly one of: `dallas`, `plano`, `frisco`, `fort-worth`, `southlake`, `mckinney`, `irving`, `uptown-dallas`.
- Commas matter: every block ends with `},` except the last one in the file.
- If you make a typo, the build stops with a plain-English message saying which clinic and what's wrong, so nothing broken goes live.

**When a clinic pays $299/mo:** change `"featured": false` to `true`. They jump to the top and get the Featured badge.
**Only set `"verified": true`** after you have actually confirmed their equipment and licenses (see /about). The site promises this to patients.

### Option B: Hundreds of clinics (spreadsheet)

1. Open `data-import/clinics-import-TEMPLATE.csv` in Google Sheets or Excel. Keep the header row; one clinic per row.
2. In the `tech` column, separate machines with `;` and put a description after `::` like `ARTAS robotic system::Robotic hair harvesting`.
3. In `financing` separate with `;`. For `freeConsult`, `featured`, `verified` use `yes` or `no`.
4. Download as CSV and save it as `data-import/clinics-import.csv`.
5. In the terminal run:

```
npm run import
```

It adds new clinics, updates existing ones with the same slug, and refuses (changing nothing) if any row has a problem, listing each one.

### Adding a new city or specialty

- **City:** add a block to `src/data/locations.json` (slug, name, label, intro). The page appears automatically.
- **Specialty:** add a block to `src/data/specialties.json` in the same format as the others.

### Safe-editing tips

- Change text by editing the JSON files, not the `.astro` files.
- Run `npm run build` before syncing. If it prints errors, fix them first.
- If you ever break something, in VS Code's Source Control you can right-click a changed file → **Discard Changes**.

---

## Important notes before you launch

1. **The clinics now in `clinics.json` are real businesses** found from published sources (news articles and the clinics' own pages). They were not contacted, so every one is set to `"verified": false` and `"featured": false`. Leave those as they are until a clinic confirms its equipment and you've checked licenses. Empty fields (`"phone": ""`, `"address": ""`) are fine; the site hides what is blank.
2. **Verify before you badge.** Only mark `verified: true` for clinics whose technology and Texas licenses you've checked.
3. **Prices and medical claims** in `specialties.json` are general ranges. Review them and adjust to what you find in your market, and consider having a licensed professional review the copy.
4. **Paid placement disclosure** is built in (labels + footer + /about). Keep it that way.
5. Consider adding a privacy policy and terms page once you collect form submissions.
