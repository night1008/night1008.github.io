import { createHighlighter, type BundledLanguage } from 'shiki';
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';

let highlighterPromise: ReturnType<typeof createHighlighter> | null = null;

const SUPPORTED_LANGS: BundledLanguage[] = [
  'javascript',
  'typescript',
  'go',
  'python',
  'bash',
  'sh',
  'json',
  'yaml',
  'markdown',
  'html',
  'css',
  'sql',
  'dockerfile',
  'rust',
  'c',
  'cpp',
  'toml',
];

async function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-light', 'github-dark'],
      langs: SUPPORTED_LANGS,
    });
  }
  return highlighterPromise;
}

export async function renderMarkdown(content: string): Promise<string> {
  const highlighter = await getHighlighter();
  const loadedLangs = new Set(highlighter.getLoadedLanguages());

  const markedInstance = new Marked(
    markedHighlight({
      async: true,
      highlight(code, lang) {
        const cleanLang = (lang || '').toLowerCase().trim();
        const validLang = loadedLangs.has(cleanLang as BundledLanguage)
          ? (cleanLang as BundledLanguage)
          : 'text';

        return highlighter.codeToHtml(code, {
          lang: validLang,
          themes: {
            light: 'github-light',
            dark: 'github-dark',
          },
          defaultColor: false,
        });
      },
    })
  );

  // Set options for GFM
  markedInstance.setOptions({
    gfm: true,
    breaks: true,
  });

  return await markedInstance.parse(content);
}
