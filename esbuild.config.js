import { build, context } from "esbuild";

const isServe = process.argv.includes("--serve");

/** @type {import('esbuild').BuildOptions} */
const config = {
  entryPoints: ["src/index.ts"],
  bundle: true,
  format: "esm",
  target: "es2020",
  sourcemap: true,
  minify: !isServe,
  logLevel: "info",
};

if (isServe) {
  // Output into demo/ so the dev server can serve both the HTML and the JS
  const ctx = await context({ ...config, outdir: "demo" });
  await ctx.watch();
  const { host, port } = await ctx.serve({
    servedir: "demo",
    port: 3000,
  });
  console.log(`\n  🌐  Dev server running at http://localhost:${port}\n`);
} else {
  await build({ ...config, outfile: "dist/fluent-icon.js" });
}
