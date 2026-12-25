import { mdsvex, escapeSvelte } from 'mdsvex';
import adapter from '@sveltejs/adapter-cloudflare';
import { createHighlighter } from 'shiki';
import wnGrammar from '../grammars/wn.tmLanguage.json' with { type: 'json' };
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const highlighter = await createHighlighter({
	themes: ['one-dark-pro'],
	langs: ['javascript', 'typescript', 'rust', 'bash', 'json', wnGrammar]
});

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			preprocess: [
				mdsvex({
					extensions: ['.svx', '.md'],
					highlight: {
						highlighter: async (code, lang) => {
							// Si el lang no está cargado (ej: "wn", "cl", "piola"), cae a texto plano
							const safeLang = highlighter.getLoadedLanguages().includes(lang ?? '')
								? (lang ?? 'text')
								: 'text';

							const html = escapeSvelte(
								highlighter.codeToHtml(code, { lang: safeLang, theme: 'one-dark-pro' })
							);

							return `{@html \`${html}\`}`;
						}
					}
				})
			],
			extensions: ['.svelte', '.svx', '.md'],
			adapter: adapter()
		})
	]
});
