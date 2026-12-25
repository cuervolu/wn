import { defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'wn-tour',
		compatibilityDate: '2026-06-08',
		compatibilityFlags: ['nodejs_compat'],
		workersDev: true,
		previewUrls: true,
		observability: { enabled: true }
	}
});
