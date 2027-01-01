// Makes dist/ember.css (the font and src/ember.css in one file) and dist/ember.js, the two files people install.
// The font is inside the CSS so that TV apps, which can't load files from other places, get it too.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const at = (f) => new URL(f, import.meta.url);
const text = (f) => readFile(at(f), 'utf8');
const { version } = JSON.parse(await text('package.json'));
const css = await text('src/ember.css'), js = await text('src/ember.js');

const want = (js.match(/const STYLES = '(\d+)'/) || [])[1], have = (css.match(/--hm-v: (\d+);/) || [])[1];
if (!want || want !== have) { console.error(`src/ember.js expects styles ${want}, src/ember.css is ${have}`); process.exit(1); }

const font = (await readFile(at('fonts/figtree-latin.woff2'))).toString('base64');
const about = `/* Ember ${version} | MIT licence | https://github.com/Osysyy/jellyfin-ember */\n`;
const face = `/* Figtree, copyright 2022 The Figtree Project Authors, SIL Open Font License 1.1: https://openfontlicense.org */
@font-face{font-family:"Ember Sans";font-weight:300 900;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${font}) format("woff2")}\n`;
await mkdir(at('dist/'), { recursive: true });
for (const [file, body] of [['dist/ember.css', about + face + css], ['dist/ember.js', about + js]]) {
  await writeFile(at(file), body);
  console.log(`${file} ${(body.length / 1024).toFixed(0)} KB`);
}
