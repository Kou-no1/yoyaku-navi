const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const base=path.resolve(__dirname,'..');
const files=new Map([['/yoyaku/','index.html'],['/yoyaku/index.html','index.html'],['/yoyaku/guide.html','guide.html'],['/yoyaku/sw.js','sw.js'],['/yoyaku/manifest.webmanifest','manifest.webmanifest'],['/yoyaku/icon.svg','icon.svg']]);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
http.createServer((req,res)=>{const file=files.get(new URL(req.url,'http://localhost').pathname);if(!file){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(file)]);res.setHeader('Cache-Control','no-store');fs.createReadStream(path.join(base,file)).pipe(res)}).listen(8765,'127.0.0.1');
