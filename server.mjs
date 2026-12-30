import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iconFiles } from './src/icons.js';
const root = fileURLToPath(new URL('.', import.meta.url));
const publicFiles = new Set(['index.html','styles.css','src/app.js','src/tools.js','src/workflows.js','src/studio.js','src/regex-worker.js','sw.js','manifest.webmanifest','icon.png','icon-192.png','src/icons.js',...iconFiles]);
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp' };
const port = Number(process.env.PORT || 4173);
createServer(async (req,res) => {
  try {
    if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405);res.end();return;}
    let path = decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'') || 'index.html';
    if (!publicFiles.has(path)) {res.writeHead(404);res.end('Not found');return;}
    const bytes=await readFile(resolve(root,path));
    res.writeHead(200,{'Content-Type':mime[extname(path)],'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-cache'});
    res.end(req.method==='HEAD'?undefined:bytes);
  } catch {res.writeHead(400);res.end('Bad request');}
}).listen(port,'127.0.0.1',()=>console.log(`CLUTCH Workbench: http://localhost:${port}`));
