// Client-side Mandarin/English TTS Web Worker powered by mili-tts (WebAssembly).
// Runs entirely in the browser with Cache API persistence for WASM & GGUF models.

const DEFAULT_BASE_URL = new URL('./assets/', import.meta.url).href;

// Feature-detect WebAssembly Relaxed SIMD (matches mili-tts worker.js).
const relaxed = WebAssembly.validate(
  new Uint8Array([
    0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 15, 1, 13, 0,
    65, 1, 253, 15, 65, 2, 253, 15, 253, 128, 2, 11,
  ])
);

let baseUrl = DEFAULT_BASE_URL;
let mili = null;
let wasmModule = null;
let voices = [];
let loadPromise = null;
let currentRequestId = 0;
let chosenAdapterFile = '';
let cachedText = '';
let cachedSentences = null;
const adapters = new Map();

const openCache = async () =>
  globalThis.caches?.open('mili-tts-v1').catch(() => null);

function resolveAsset(path) {
  return new URL(path, baseUrl).href;
}

async function download(path, onProgress) {
  const url = resolveAsset(path);
  const cache = await openCache();
  let response = await cache?.match(url);
  if (!response) {
    response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${path}: HTTP ${response.status}`);
    }
    cache?.put(url, response.clone()).catch(() => {});
  }

  if (!response.body) {
    const buf = new Uint8Array(await response.arrayBuffer());
    onProgress?.(buf.length);
    return buf;
  }

  const chunks = [];
  let length = 0;
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    length += value.length;
    onProgress?.(length);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

async function forgetOldFiles(paths) {
  const cache = await openCache();
  if (!cache) return;
  const wanted = new Set(paths.map((p) => resolveAsset(p)));
  for (const request of await cache.keys()) {
    if (!wanted.has(request.url)) {
      await cache.delete(request);
    }
  }
}

function copyIntoWasm(bytes) {
  const ptr = wasmModule.reserve(bytes.length);
  new Uint8Array(wasmModule.wasm_memory().buffer, ptr, bytes.length).set(bytes);
}

function addAdapter(bytes, warmup = false) {
  copyIntoWasm(bytes);
  const handle = mili.load_adapter();
  if (warmup) {
    mili.speak(['<bos>', 'a', '<eos>'], new Uint8Array([0, 1, 0]), handle, 0.98, 0, 0).free();
  }
  return handle;
}

function getAdapter(file) {
  if (!adapters.has(file.name)) {
    const onProgress = (received) => {
      if (chosenAdapterFile === file.name) {
        postMessage({
          type: 'fetch',
          id: currentRequestId,
          done: Math.min(1, received / Math.max(1, file.size)),
        });
      }
    };
    onProgress(0);
    adapters.set(
      file.name,
      download(file.name, onProgress)
        .then((bytes) => addAdapter(bytes))
        .catch((err) => {
          adapters.delete(file.name);
          throw err;
        })
    );
  }
  return adapters.get(file.name);
}

/** Natural inter-sentence silence in seconds (adapted from mili-tts reading.js). */
function computeRestSeconds(text, sentence, nextSentence) {
  const spans = sentence.symbol_spans || [];
  const nextSpans = nextSentence?.symbol_spans || [];
  const ends = [...spans].reverse().find(Boolean)?.utf16_end;
  const begins = nextSpans.find(Boolean)?.utf16_start;
  if (begins === undefined || ends === undefined) return 0;
  if (/[\n\r]/.test(text.slice(ends, begins))) return 0.65;
  const mark = sentence.symbols?.[sentence.symbols.length - 2] ?? '';
  if (/^[.!?…]$/.test(mark)) return 0.42;
  if (/^[,;]$/.test(mark)) return 0.22;
  return 0.1;
}

function padSilence(audio, seconds, sampleRate, hop) {
  if (!seconds || seconds <= 0) return audio;
  const winSize = Math.max(1, Math.floor(sampleRate / 100));
  let lastLoud = -1;
  for (let at = 0, idx = 0; at < audio.length; at += winSize, idx++) {
    const end = Math.min(audio.length, at + winSize);
    let sum = 0;
    for (let i = at; i < end; i++) sum += audio[i] * audio[i];
    const rms = Math.min(1, Math.sqrt(sum / (end - at)) * 4);
    if (rms > 0.04) lastLoud = idx;
  }
  const frames = Math.ceil(((lastLoud + 1) * winSize + seconds * sampleRate - audio.length) / hop);
  if (frames <= 0) return audio;
  const out = new Float32Array(audio.length + frames * hop);
  out.set(audio);
  return out;
}

async function ensureLoaded(customBaseUrl) {
  if (mili) return;
  if (loadPromise) return loadPromise;

  if (customBaseUrl) {
    baseUrl = customBaseUrl.endsWith('/') ? customBaseUrl : `${customBaseUrl}/`;
  }

  loadPromise = (async () => {
    const filesRes = await fetch(resolveAsset('files.json'), {
      cache: 'no-cache',
    });
    if (!filesRes.ok) {
      throw new Error(`Failed to load files.json: HTTP ${filesRes.status}`);
    }
    const files = await filesRes.json();
    if (!relaxed) {
      throw new Error('当前浏览器不支持 WebAssembly Relaxed SIMD，请使用最新版 Chrome / Edge / Safari / Firefox');
    }
    const { glue, wasm } = files.relaxed;
    voices = files.voices;

    const wanted = [wasm, files.yomi, files.trunk, voices[0].file];
    const totalBytes = wanted.reduce((sum, f) => sum + f.size, 0);
    const receivedBytes = wanted.map(() => 0);

    const [wasmBytes, yomiBytes, trunkBytes, firstAdapterBytes] = await Promise.all(
      wanted.map((file, idx) =>
        download(file.name, (len) => {
          receivedBytes[idx] = len;
          const totalGot = receivedBytes.reduce((a, b) => a + b, 0);
          postMessage({ type: 'progress', done: Math.min(1, totalGot / Math.max(1, totalBytes)) });
        })
      )
    );

    wasmModule = await import(resolveAsset(glue));
    await wasmModule.default({ module_or_path: wasmBytes });
    mili = new wasmModule.Mili();
    mili.load_yomi(yomiBytes);
    copyIntoWasm(trunkBytes);
    mili.load_trunk();

    const firstHandle = addAdapter(firstAdapterBytes, true);
    adapters.set(voices[0].file.name, firstHandle);

    postMessage({
      type: 'ready',
      voices: voices.map((v) => v.voice),
      sampleRate: mili.sample_rate(),
      hop: mili.hop(),
    });

    forgetOldFiles(
      [wasm, files.yomi, files.trunk, ...voices.map((v) => v.file)].map((f) => f.name)
    ).catch(() => {});
  })().catch((err) => {
    loadPromise = null;
    throw err;
  });

  return loadPromise;
}

async function speak({ id, text, voice = 0, speed = 1.0, pitch = 0, startIndex = 0, baseUrl: customBaseUrl }) {
  currentRequestId = id;
  await ensureLoaded(customBaseUrl);
  if (currentRequestId !== id) return;

  const voiceEntry = voices[voice] || voices[0];
  chosenAdapterFile = voiceEntry.file.name;
  const handle = await getAdapter(voiceEntry.file);
  if (currentRequestId !== id) return;

  let sentences;
  if (text === cachedText && cachedSentences) {
    sentences = cachedSentences;
  } else {
    sentences = JSON.parse(mili.read(text));
    cachedText = text;
    cachedSentences = sentences;
  }

  const total = sentences.length;
  const safeStart = total > 0 ? Math.max(0, Math.min(startIndex, total - 1)) : 0;
  postMessage({ type: 'sentences', id, total, startIndex: safeStart });

  const sampleRate = mili.sample_rate();
  const hop = mili.hop();

  for (let i = safeStart; i < total; i++) {
    if (currentRequestId !== id) return;
    const sentence = sentences[i];
    const defaultSpeed = sentence.default_speed ?? 1;
    const effectiveSpeed = Math.min(4.0, Math.max(0.25, speed * defaultSpeed));

    const speech = mili.speak(
      sentence.symbols,
      Uint8Array.from(tonesOrEmpty(sentence.tones)),
      handle,
      effectiveSpeed,
      pitch,
      0
    );
    const rawAudio = speech.audio();
    speech.free();

    const restSec = computeRestSeconds(text, sentence, sentences[i + 1]);
    const audio = padSilence(rawAudio, restSec, sampleRate, hop);

    postMessage(
      { type: 'audio', id, index: i, total, audio },
      [audio.buffer]
    );

    // Yield to allow stop / new speak commands to preempt promptly.
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  if (currentRequestId === id) {
    postMessage({ type: 'done', id });
  }
}

function tonesOrEmpty(tones) {
  return tones || [];
}

onmessage = ({ data }) => {
  if (!data || !data.type) return;
  if (data.type === 'init') {
    ensureLoaded(data.baseUrl).catch((err) => {
      postMessage({ type: 'error', id: 0, message: err?.message ?? String(err) });
    });
  } else if (data.type === 'speak') {
    speak(data).catch((err) => {
      postMessage({ type: 'error', id: data.id, message: err?.message ?? String(err) });
    });
  } else if (data.type === 'stop') {
    currentRequestId = 0;
  }
};
