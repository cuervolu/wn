import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { fumadocsMdx } from 'fumadocs-mdx/vite';

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    cloudflare(),
    fumadocsMdx(),
    tailwindcss(),
    tanstackStart(),
    react(),
  ],
  environments: {
    ssr: {
      optimizeDeps: {
        // Las páginas MDX importan estos componentes. Si Vite los descubre durante
        // la navegación, recarga React a mitad del render y la página falla.
        include: ['callout', 'card', 'files', 'steps'].map((name) => `fumadocs-ui/components/${name}`),
      },
    },
  },
  resolve: {
    tsconfigPaths: true,
    alias: {
      tslib: 'tslib/tslib.es6.js',
    },
  },
});
