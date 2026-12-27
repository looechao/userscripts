import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const base = 'https://raw.githubusercontent.com/looechao/BetterYoutube/main';
const files = execFileSync('git', ['ls-files', '-z', '*.user.js'], {encoding:'utf8'}).split('\0').filter(Boolean);
const local = [], upstream = [];
for (const file of files) {
  execFileSync(process.execPath, ['--check', file], {stdio:'inherit'});
  const header = readFileSync(file, 'utf8').match(/^\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==/)?.[0];
  function field(key) {
    const value = header?.match(new RegExp('^//[ \\t]*@' + key + '[ \\t]+(.+)$', 'm'))?.[1].trim();
    if (!value) throw Error(file + ' missing @' + key);
    return value;
  }
  const external = file.startsWith('third-party/');
  const url = field('downloadURL');
  const update = field('updateURL');
  if (!external && (!/^[a-z0-9-]+\/[a-z0-9-]+\.user\.js$/.test(file) ||
      url !== base + '/' + file || update !== url)) throw Error('Check update URLs in ' + file);
  const site = file.split('/').at(-2);
  (external ? upstream : local).push('| ' + site + ' | [' + field('name') + '](' + file + ') | ' + field('version') + ' | [安装](' + url + ') |');
}
const columns = '| 网站 | 源码 | 仓库版本 | 安装入口 |\n| --- | --- | --- | --- |';
const readme = readFileSync('README.md', 'utf8');
const marker = '<!-- catalog -->';
const parts = readme.split(marker);
if (parts.length !== 3) throw Error('Missing catalog markers');
const body = ['', '## 自维护脚本', '', columns, ...local, '', '## 第三方收藏', '',
  '安装链接指向 Greasy Fork 上游，实际版本可能比仓库快照新。', '', columns, ...upstream, '', ''].join('\n');
writeFileSync('README.md', [parts[0], body, parts[2]].join(marker));
