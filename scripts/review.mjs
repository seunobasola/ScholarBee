#!/usr/bin/env node
/**
 * Review what the discovery agent found.
 *
 *   npm run review                     list finds waiting for review
 *   npm run review -- approve <id>     show it on the site (several ids allowed, or "all")
 *   npm run review -- reject <id>      hide it; the agent will not suggest it again
 *   npm run review -- list all         list every find, whatever its status
 *
 * Open each official link yourself before approving: ScholarBee promises genuine links.
 */
import { loadDiscovered, saveDiscovered } from './discovered-store.mjs';

const [command = 'list', ...targets] = process.argv.slice(2);
const discovered = await loadDiscovered();

function show(entry, n) {
  const deadline = entry.deadline ? `${entry.deadline}${entry.deadlineIsEstimate ? ' (expected)' : ''}` : 'rolling / not announced';
  console.log(`${n}. ${entry.title} [${entry.status}]
   id:        ${entry.id}
   by:        ${entry.organization}
   link:      ${entry.url}
   check:     ${entry.linkCheck}
   deadline:  ${deadline}${entry.deadlineNote ? ` - ${entry.deadlineNote}` : ''}
   who:       ${entry.eligibility}
   source:    ${entry.source}
   found on:  ${entry.foundOn}
`);
}

if (command === 'list') {
  const items = targets[0] === 'all' ? discovered : discovered.filter((d) => d.status === 'pending');
  if (!items.length) {
    console.log(targets[0] === 'all' ? 'No finds yet. Run `npm run discover`.' : 'Nothing waiting for review.');
  } else {
    items.forEach((e, i) => show(e, i + 1));
    console.log('Approve with `npm run review -- approve <id>`, or reject with `npm run review -- reject <id>`.');
  }
} else if (command === 'approve' || command === 'reject') {
  if (!targets.length) {
    console.error(`Name the id(s) to ${command}, or "all" for every pending find.`);
    process.exit(1);
  }
  const status = command === 'approve' ? 'approved' : 'rejected';
  const picked =
    targets[0] === 'all' ? discovered.filter((d) => d.status === 'pending') : discovered.filter((d) => targets.includes(d.id));
  const missing = targets[0] === 'all' ? [] : targets.filter((id) => !discovered.some((d) => d.id === id));
  for (const entry of picked) entry.status = status;
  await saveDiscovered(discovered);
  for (const entry of picked) console.log(`${status}: ${entry.title}`);
  if (missing.length) console.error(`No find with id: ${missing.join(', ')}`);
  if (status === 'approved' && picked.length) console.log('Approved finds now show on the site. Commit src/data/discovered.js to publish them.');
} else {
  console.error('Use: npm run review [list [all] | approve <id…|all> | reject <id…|all>]');
  process.exit(1);
}
