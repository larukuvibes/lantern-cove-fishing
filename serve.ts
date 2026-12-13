// Lantern Cove — tiny static server for local playtesting.
// `node serve.ts` then open http://localhost:8080 (add ?seed=7 or
// ?shot=reel&seed=1 to taste). The game itself needs no server at all:
// opening game/index.html from disk works just as well.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = join(dirname(fileURLToPath(import.meta.url)), 'game');
const port = Number(process.env.PORT ?? 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    // Keep requests inside game/: normalise, then refuse anything escaping.
    const file = normalize(join(gameDir, path));
    if (!file.startsWith(gameDir)) throw new Error('outside game/');
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not in this cove.\n');
  }
});

server.listen(port, () => {
  console.log(`Lantern Cove is fishing at http://localhost:${port}`);
});
