// 把 index.html、样式和全部脚本合成一个文件，方便直接发给别人。
// 用法：node tools/bundle.mjs  →  生成 standalone.html
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').trimEnd();

const html = read('index.html')
  .replace('<head>', '<head>\n  <!-- 这个文件由 tools/bundle.mjs 生成。要改内容，请改 index.html、css 和 js，再重新生成。 -->')
  .replace(/<link rel="icon" href="([^"]+)"/, (_, path) => `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(read(path))}"`)
  .replace(/<link rel="stylesheet" href="([^"]+)">/, (_, path) => `<style>\n${read(path)}\n  </style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, path) => `<script>\n${read(path)}\n  </script>`);

const left = html.match(/(?:src|href)="(?:css|js|assets)\/[^"]*"/g);
if (left) throw new Error('还有没合进去的文件：' + left.join('，'));

writeFileSync(new URL('standalone.html', root), html + '\n');
console.log(`standalone.html  ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
