const fs = require('fs');
const path = require('path');

const lockPath = path.join(__dirname, '..', 'yarn.lock');

if (!fs.existsSync(lockPath)) {
  process.exit(0);
}

const before = fs.readFileSync(lockPath, 'utf8');
const after = before.replace(
  /http:\/\/package-firewall\.replit\.local\/npm/g,
  'https://registry.npmjs.org'
);

if (before !== after) {
  fs.writeFileSync(lockPath, after, 'utf8');
  const count = (before.match(/http:\/\/package-firewall\.replit\.local\/npm/g) || []).length;
  console.log(`[fix-yarn-lock] Replaced ${count} internal Replit proxy URL(s) with registry.npmjs.org`);
} else {
  console.log('[fix-yarn-lock] yarn.lock is clean, nothing to replace.');
}
