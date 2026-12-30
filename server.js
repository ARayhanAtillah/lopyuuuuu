// Server pengembangan lokal opsional; tanpa npm install.
"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = __dirname;
const types = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".mp3":"audio/mpeg"};
const files = new Set(["index.html","style.css","config.js","app.js","assets/background.mp3"]);
const port = Number(process.env.PORT || 5500);
http.createServer((req,res) => {
  const url = new URL(req.url, "http://localhost");
  const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  if (!files.has(name)) {res.writeHead(404);res.end("Not found");return;}
  if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);res.end();return;}
  const file=path.join(root,name);
  fs.stat(file,(err,stat)=>{
    if(err || !stat.isFile()){res.writeHead(404);res.end("Not found");return;}
    const size=stat.size;
    res.setHeader("Content-Type",types[path.extname(file)] || "application/octet-stream");
    res.setHeader("Cache-Control","no-store");
    res.setHeader("Accept-Ranges","bytes");
    let start=0,end=size-1,status=200;
    if(req.headers.range){
      const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if(!match || (!match[1]&&!match[2])){
        res.writeHead(416,{"Content-Range":"bytes */"+size});res.end();return;
      }
      if(match[1]){start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),size-1):size-1;}
      else{start=Math.max(0,size-Number(match[2]));}
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start){
        res.writeHead(416,{"Content-Range":"bytes */"+size});res.end();return;
      }
      status=206;
      res.setHeader("Content-Range","bytes "+start+"-"+end+"/"+size);
    }
    res.writeHead(status,{"Content-Length":end-start+1});
    if(req.method==="HEAD"){res.end();return;}
    const stream=fs.createReadStream(file,{start,end});stream.on("error",()=>res.destroy());stream.pipe(res);
  });
}).listen(port,"127.0.0.1",()=>console.log("Love Heart 3D: http://localhost:"+port));
