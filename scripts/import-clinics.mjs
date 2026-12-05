// Turns a spreadsheet export (CSV) into clinic entries and merges them into src/data/clinics.json.
//
// HOW TO USE
//   1. Copy data-import/clinics-import-TEMPLATE.csv to data-import/clinics-import.csv
//   2. Fill in one clinic per row (Google Sheets / Excel -> File -> Download -> CSV)
//   3. Run:  npm run import
//   Existing clinics with the same slug are updated; new slugs are added.
//   If anything is wrong (e.g. a misspelled city) it tells you and changes nothing.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const csvPath = path.join(root, 'data-import', 'clinics-import.csv');
const clinicsPath = path.join(root, 'src', 'data', 'clinics.json');
const specialties = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'specialties.json'), 'utf8'));
const locations = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'locations.json'), 'utf8'));

if (!fs.existsSync(csvPath)) {
  console.error('\nCould not find data-import/clinics-import.csv');
  console.error('Copy data-import/clinics-import-TEMPLATE.csv to clinics-import.csv, fill it in, then run again.\n');
  process.exit(1);
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) {
    row.push(field);
    if (row.some((c) => c.trim() !== '')) rows.push(row);
  }
  return rows;
}

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
const yes = (v) => /^(yes|y|true|1)$/i.test((v || '').trim());
const list = (v) =>
  (v || '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

const text = fs.readFileSync(csvPath, 'utf8').replace(/^﻿/, '');
const [header, ...rows] = parseCSV(text);
const cols = header.map((h) => h.trim());

const specSlugs = new Set(specialties.map((s) => s.slug));
const locSlugs = new Set(locations.map((l) => l.slug));
const errors = [];
const incoming = [];

rows.forEach((r, idx) => {
  const rec = {};
  cols.forEach((c, i) => (rec[c] = (r[i] ?? '').trim()));
  const line = idx + 2;
  if (!rec.name) return errors.push(`Row ${line}: "name" is empty.`);
  const slug = rec.slug || slugify(`${rec.name}-${rec.location}`);
  if (!specSlugs.has(rec.specialty))
    errors.push(`Row ${line} (${rec.name}): specialty "${rec.specialty}" is not valid. Use one of: ${[...specSlugs].join(', ')}`);
  if (!locSlugs.has(rec.location))
    errors.push(`Row ${line} (${rec.name}): location "${rec.location}" is not valid. Use one of: ${[...locSlugs].join(', ')}`);
  for (const req of ['address', 'city', 'zip', 'phone', 'website', 'description'])
    if (!rec[req]) errors.push(`Row ${line} (${rec.name}): "${req}" is empty.`);

  const tech = list(rec.tech).map((t) => {
    const [name, ...desc] = t.split('::');
    return { name: name.trim(), description: desc.join('::').trim() };
  });
  if (tech.length === 0) errors.push(`Row ${line} (${rec.name}): add at least one item in "tech".`);

  incoming.push({
    slug,
    name: rec.name,
    specialty: rec.specialty,
    location: rec.location,
    address: rec.address,
    city: rec.city,
    zip: rec.zip,
    phone: rec.phone,
    website: rec.website,
    bookingUrl: rec.bookingUrl || rec.website,
    description: rec.description,
    tech,
    priceFrom: rec.priceFrom || 'Contact clinic for pricing',
    financing: list(rec.financing),
    freeConsult: yes(rec.freeConsult),
    featured: yes(rec.featured),
    verified: yes(rec.verified),
  });
});

if (errors.length) {
  console.error('\nNothing was changed. Please fix these problems in your CSV and run again:\n');
  errors.forEach((e) => console.error('  - ' + e));
  console.error('');
  process.exit(1);
}

const existing = JSON.parse(fs.readFileSync(clinicsPath, 'utf8'));
const bySlug = new Map(existing.map((c) => [c.slug, c]));
let added = 0;
let updated = 0;
for (const c of incoming) {
  if (bySlug.has(c.slug)) updated++;
  else added++;
  bySlug.set(c.slug, c);
}
fs.writeFileSync(clinicsPath, JSON.stringify([...bySlug.values()], null, 2) + '\n');
console.log(`\nDone. ${added} clinic(s) added, ${updated} updated. Total clinics: ${bySlug.size}.\n`);
