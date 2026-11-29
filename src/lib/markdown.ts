import { createHighlighter, type BundledLanguage } from 'shiki';
import { Marked } from 'marked';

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
  'diff',
];

const LANG_ALIASES: Record<string, BundledLanguage> = {
  js: 'javascript',
  ts: 'typescript',
  golang: 'go',
  yml: 'yaml',
  shell: 'bash',
  zsh: 'bash',
};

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

  const markedInstance = new Marked({
    gfm: true,
    breaks: true,
    renderer: {
      code(token) {
        const rawLang = (token.lang || '').toLowerCase().trim();
        const aliased = LANG_ALIASES[rawLang] || rawLang;
        const validLang = loadedLangs.has(aliased as BundledLanguage)
          ? (aliased as BundledLanguage)
          : 'text';

        return highlighter.codeToHtml(token.text, {
          lang: validLang,
          themes: {
            light: 'github-light',
            dark: 'github-dark',
          },
          defaultColor: false,
        });
      },
    },
  });

  return markedInstance.parse(content);
}
