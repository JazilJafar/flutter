import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const DIR = path.join(process.cwd(), 'content', 'guide');
let cache;

// Guide steps come from content/guide/NN-slug.md. The first line "# Title" is the step title.
export function steps() {
  if (cache) return cache;
  cache = fs.readdirSync(DIR).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const raw = fs.readFileSync(path.join(DIR, f), 'utf8');
    const [first, ...rest] = raw.split('\n');
    return { slug: f.replace(/^\d+-/, '').replace(/\.md$/, ''), title: first.replace(/^#\s*/, '').trim(), md: rest.join('\n') };
  });
  return cache;
}

export function renderStep(md) {
  return marked.parse(md, { gfm: true });
}
