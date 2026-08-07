import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { COMBOS } from '../src/data/combos.js';
import { buildVariants } from '../src/lib/combos.js';

const imageRoot = path.resolve('public/images/ideas');
const hashGroups = new Map();

for (const combo of COMBOS) {
  for (let slot = 1; slot <= 12; slot += 1) {
    const file = path.join(imageRoot, combo.slug, `${String(slot).padStart(2, '0')}.webp`);
    if (!fs.existsSync(file)) continue;
    const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    const group = hashGroups.get(hash) ?? [];
    group.push({ combo, slot, file });
    hashGroups.set(hash, group);
  }
}

const target = (combo, slot, reason) => {
  const variant = buildVariants(combo)[slot - 1];
  return {
    slug: combo.slug,
    h1: combo.h1,
    cluster: combo.cluster ?? 'hands',
    slot,
    title: variant.title,
    spec: variant.spec,
    reason,
  };
};

const targets = [];
for (const combo of COMBOS) {
  for (let slot = 1; slot <= 12; slot += 1) {
    const file = path.join(imageRoot, combo.slug, `${String(slot).padStart(2, '0')}.webp`);
    if (!fs.existsSync(file)) targets.push(target(combo, slot, 'missing'));
  }
}

for (const group of hashGroups.values()) {
  for (const duplicate of group.slice(1)) {
    targets.push(target(duplicate.combo, duplicate.slot, 'duplicate'));
  }
}

process.stdout.write(JSON.stringify(targets));
