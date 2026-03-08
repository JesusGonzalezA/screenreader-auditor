import { defineConfig } from "tsup";

export default defineConfig({
	entry: ["src/index.ts"],
	format: ["esm"],
	target: "node18",
	platform: "node",
	outDir: "dist",
	clean: true,
	dts: true,
	sourcemap: true,
	bundle: true,
	banner: {
		js: "#!/usr/bin/env node",
	},
	noExternal: [/^(?!@guidepup)/],
	external: ["@guidepup/guidepup"],
});
