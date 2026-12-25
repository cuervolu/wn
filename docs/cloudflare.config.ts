import { defineConfig } from 'cf/config';
import * as entrypoint from '@tanstack/react-start/server-entry' with { type: 'cf-worker' };

export default defineConfig({
  worker: {
    name: 'wn-docs',
    entrypoint,
    compatibilityDate: '2026-06-08',
    compatibilityFlags: ['nodejs_compat'],
  },
});
