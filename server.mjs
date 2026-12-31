import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { iconFiles } from './src/icons.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const publicFiles = new Set(['index.html','styles.css','src/app.js','src/tools.js','src/workflows.js','src/studio.js','src/regex-worker.js','sw.js','manifest.webmanifest','icon.png','icon-192.png','src/icons.js',...iconFiles]);
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp' };

export function createWorkbenchServer() {
  const server = createServer({ headersTimeout: 10000, requestTimeout: 15000, keepAliveTimeout: 5000 }, async (req, res) => {
    try {
      const port = server.address().port;
      const hosts = req.headersDistinct.host ?? [];
      const origins = req.headersDistinct.origin ?? [];
      const allowedHosts = [`127.0.0.1:${port}`, `localhost:${port}`];
      if (hosts.length !== 1 || !allowedHosts.includes(hosts[0]) ||
          (origins.length !== 0 && (origins.length !== 1 || origins[0] !== `http://${hosts[0]}`))) {
        res.writeHead(403); res.end('Invalid local origin'); return;
      }
      if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405, {Allow:'GET, HEAD'});res.end();return;}
      if (!req.url.startsWith('/') || req.url.startsWith('//') || req.url.includes('\\')) {
        res.writeHead(400); res.end('Invalid request target'); return;
      }
      const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'') || 'index.html';
      if (!publicFiles.has(path)) {res.writeHead(404);res.end('Not found');return;}
      const bytes=await readFile(resolve(root,path));
      res.writeHead(200,{'Content-Type':mime[extname(path)],'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-cache','X-Frame-Options':'DENY'});
      res.end(req.method==='HEAD'?undefined:bytes);
    } catch {res.writeHead(400);res.end('Bad request');}
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 4173);
  const server = createWorkbenchServer();
  server.listen(port,'127.0.0.1',()=>console.log(`CLUTCH Workbench: http://localhost:${server.address().port}`));
}
