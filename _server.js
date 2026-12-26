const http = require('http'); const fs=require('fs'); const path=require('path');
const root=process.cwd();
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon'};
const server=http.createServer((req,res)=>{
  let p = decodeURIComponent(req.url.split('?')[0]); if(p=='/') p='/index.html';
  const file = path.join(root, p);
  if(!file.startsWith(root)) { res.statusCode=403; return res.end('forbidden'); }
  fs.readFile(file,(err,data)=>{ if(err){ res.statusCode=404; return res.end('not found'); } res.setHeader('Content-Type', mime[path.extname(file).toLowerCase()]||'application/octet-stream'); res.end(data); });
});
server.listen(8765,'127.0.0.1',()=>console.log('ok'));
