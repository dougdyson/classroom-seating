import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFile(path.join(root,name),'utf8');
let html = await read('index.html');
const license = await read('LICENSE');
html = html.replace('<meta charset="utf-8">', () => `<meta charset="utf-8">\n<!--\nTablemates. Copyright 2026 Doug Dyson.\n${license}\n-->`);
// Keep source readable; distribute a self-contained artifact with no runtime requests.
const css = await read('src/styles.css');
html = html.replace('<link rel="stylesheet" href="src/styles.css">', () => `<style data-tm>${css}</style>`);
for (const name of ['core','app']) {
  const js = await read(`src/${name}.js`);
  html = html.replace(`<script defer src="src/${name}.js"></script>`, () => '');
  html = html.replace('</body>', () => `<script data-tm>\n${js.replace(/<\/script/gi,'<\\/script')}\n</script>\n</body>`);
}
// Official releases carry a fingerprint of their inlined styles and scripts. Any other build,
// or any later edit to that code, shows as a custom version in the app footer.
const release = process.argv.includes('--release');
const inlined = [...html.matchAll(/<(style|script) data-tm>([\s\S]*?)<\/\1>/g)].map(m => m[2]).join('\n');
const { fingerprint } = createRequire(import.meta.url)('../src/core.js');
const mark = release ? `official:${fingerprint(inlined)}` : 'custom';
html = html.replace('<meta charset="utf-8">', () => `<meta charset="utf-8">\n<meta name="tablemates-build" content="${mark}">`);
await mkdir(path.join(root,'dist'),{recursive:true});
await writeFile(path.join(root,'dist/Tablemates.html'),html);
await copyFile(path.join(root,'LICENSE'),path.join(root,'dist/LICENSE.txt'));
await copyFile(path.join(root,'docs/QUICKSTART.md'),path.join(root,'dist/START-HERE.txt'));
await copyFile(path.join(root,'docs/HANDOVER-PROMPT.txt'),path.join(root,'dist/HANDOVER-PROMPT.txt'));
console.log(`Built dist/Tablemates.html (${release ? 'official release' : 'custom build'}) — open directly in a browser, no server required.`);
