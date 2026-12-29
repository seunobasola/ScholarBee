// Reads and writes src/data/discovered.js, the list of agent finds waiting for review.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const STORE_PATH = fileURLToPath(new URL('../src/data/discovered.js', import.meta.url));

const HEADER = `// Opportunities found by \`npm run discover\`. Review them with \`npm run review\`:
// only entries with status "approved" appear on the site.
`;

export async function loadDiscovered() {
  // A query string makes Node read the file fresh instead of from its module cache
  const mod = await import(`${new URL('../src/data/discovered.js', import.meta.url).href}?t=${Date.now()}`);
  return [...mod.DISCOVERED];
}

export async function saveDiscovered(list) {
  await writeFile(STORE_PATH, `${HEADER}export const DISCOVERED = ${JSON.stringify(list, null, 2)};\n`, 'utf8');
}
