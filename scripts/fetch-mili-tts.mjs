// Downloads prebuilt mili-tts WebAssembly & GGUF assets into public/tts/assets/
// so the blog serves them same-origin (no CORS issues, no git binary bloat).

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT_DIR = join(ROOT, 'public', 'tts', 'assets');
const UPSTREAM = process.env.MILI_TTS_UPSTREAM || 'https://kevinzhow.github.io/mili-tts/';

function upstreamUrl(relPath) {
  return new URL(relPath, UPSTREAM.endsWith('/') ? UPSTREAM : `${UPSTREAM}/`).href;
}

async function downloadFile(relPath, expectedSize) {
  const dest = join(OUT_DIR, relPath);
  if (existsSync(dest)) {
    if (!expectedSize || statSync(dest).size === expectedSize) {
      return false;
    }
  }
  mkdirSync(dirname(dest), { recursive: true });
  const res = await fetch(upstreamUrl(relPath));
  if (!res.ok) {
    throw new Error(`Failed to download ${relPath}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(dest, buf);
  return true;
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const filesJsonPath = join(OUT_DIR, 'files.json');

  let files;
  try {
    const res = await fetch(upstreamUrl('files.json'), { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    files = JSON.parse(text);
    writeFileSync(filesJsonPath, text);
  } catch (err) {
    if (existsSync(filesJsonPath)) {
      console.warn(`[mili-tts] Failed to refresh files.json (${err.message}), using cached local copy.`);
      files = JSON.parse(readFileSync(filesJsonPath, 'utf-8'));
    } else {
      throw err;
    }
  }

  const targets = [
    { path: files.yomi.name, size: files.yomi.size },
    { path: files.trunk.name, size: files.trunk.size },
    ...files.voices.map((v) => ({ path: v.file.name, size: v.file.size })),
    { path: files.relaxed.wasm.name, size: files.relaxed.wasm.size },
    { path: files.relaxed.glue, size: 0 },
  ];

  let downloaded = 0;
  await Promise.all(
    targets.map(async ({ path, size }) => {
      const didDownload = await downloadFile(path, size);
      if (didDownload) downloaded++;
    })
  );

  if (downloaded > 0) {
    console.log(`[mili-tts] Synced ${downloaded} asset(s) to public/tts/assets/`);
  } else {
    console.log('[mili-tts] All assets up to date in public/tts/assets/');
  }
}

main().catch((err) => {
  console.error('[mili-tts] Asset sync failed:', err);
  process.exit(1);
});
