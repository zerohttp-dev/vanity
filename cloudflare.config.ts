import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "zerohttp-vanity",
		compatibilityDate: "2026-12-01",
		entrypoint: "worker.js",
		domains: [
			"go.zerohttp.dev",
		],
	},
});
