import { defineConfig } from 'fumadocs-mdx/config';
import { transformerTwoslash } from 'fumadocs-twoslash';
import { remarkMdxMermaid } from 'fumadocs-core/mdx-plugins';
import { rehypeCodeFromHighlighter } from 'fumadocs-core/mdx-plugins/rehype-code.core';
import { createShikiHighlighter } from 'fumadocs-core/highlight/shiki';
import { createHighlighter } from 'shiki';
import wnGrammar from '../grammars/wn.tmLanguage.json';

const highlighter = createShikiHighlighter(
  () => createHighlighter({ themes: [], langs: [wnGrammar] }),
  { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
);

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkMdxMermaid],
    rehypeCodeOptions: false,
    rehypePlugins: (v) => [
      () =>
        rehypeCodeFromHighlighter(({ transformers }) =>
          highlighter.override({ transformers: [...transformers, transformerTwoslash()] }),
        ),
      ...v,
    ],
  },
});
