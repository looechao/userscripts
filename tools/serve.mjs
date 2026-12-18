// Only serve published userscripts, never working files or Git credentials.
import { createServer } from 'node:http';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const port = 18437;
const ref = 'refs/remotes/origin/main';
function refresh() {
  execFile('git', ['fetch', '--no-tags', 'origin', 'main'], {
    timeout: 45000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_SSH_COMMAND: 'ssh -o BatchMode=yes' }
  }, error => {
    if (error) console.error('Fetch failed. Serving the last local origin/main.');
  });
}

createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (!['GET', 'HEAD'].includes(req.method) ||
      !/^\/[a-z0-9-]+\/[a-z0-9-]+\.user\.js$/.test(path) ||
      path.startsWith('/third-party/')) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = execFileSync('git', ['show', ref + ':' + path.slice(1)], { stdio: ['ignore', 'pipe', 'ignore'] });
    if (!data.toString().startsWith('// ==UserScript==')) throw Error();
    res.writeHead(200, {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-store',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'"
    }).end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => {
  refresh();
  setInterval(refresh, 15 * 60 * 1000);
});
