import fs from 'fs';
import path from 'path';

const root = process.cwd();
const src = path.join(root, 'LVOS-dist', 'modern');
const dest = path.join(root, 'offline', 'modern');

const EXCLUDED_FILES = new Set(['manifest.json', 'manifest-mobile.json']);
const EXCLUDED_EXTS = new Set(['.br', '.gz']);
const EXCLUDED_DIRS = new Set(['dev', 'AIOneWeb']);

function shouldExcludeFile(name) {
  const lower = name.toLowerCase();
  if (EXCLUDED_FILES.has(name)) return true;
  return EXCLUDED_EXTS.has(path.extname(lower));
}

function copyFiltered(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const from = path.join(srcDir, entry.name);
    const to = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      copyFiltered(from, to);
    } else if (entry.isFile()) {
      if (shouldExcludeFile(entry.name)) continue;
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
    }
  }
}

if (!fs.existsSync(src)) {
  console.error(`Source not found: ${src}`);
  console.error('Make sure the LVOS-dist submodule is present.');
  process.exit(1);
}
fs.rmSync(dest, { recursive: true, force: true });
copyFiltered(src, dest);
console.log(`Prepared offline fallback: ${path.relative(root, dest)}`);
