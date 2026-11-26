import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const server = http.createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (/^\/api\/(chat|contact|config)$/.test(path)) {
      if (req.method === 'POST') {
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 65536) return res.writeHead(413).end();
        }
        try { req.body = JSON.parse(body || '{}') || {}; }
        catch { return res.writeHead(400).end(); }
      }
      res.status = code => { res.statusCode = code; return res; };
      res.json = value => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(value)); };
      const { default: handler } = await import('.' + path + '.js');
      await handler(req, res);
      return;
    }
    let file = path === '/' ? '/index.html' : path;
    if (/^\/(about|services|clients|contact)$/.test(file)) file += '.html';
    if (!/^\/((index|about|services|clients|contact)\.html|robots\.txt|sitemap\.xml|data\/config\.json|assets\/site\.(?:css|js)|(?:logos|images)\/[\w .-]+\.(?:png|jpe?g|webp|svg))$/i.test(file)) return res.writeHead(404).end('Not found');
    const content = await readFile('.' + file);
    res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] }).end(content);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});
let port = 4173;
server.on('error', error => {
  if (error.code === 'EADDRINUSE' && port < 4183) server.listen(++port, '127.0.0.1');
  else throw error;
});
server.on('listening', async () => {
  const url = 'http://127.0.0.1:' + port + '/';
  console.log('ARAS running at ' + url);
  if (process.argv.includes('--open')) {
    const { spawn } = await import('node:child_process');
    spawn('explorer.exe', [url], { stdio: 'ignore' }).unref();
  }
});
server.listen(port, '127.0.0.1');