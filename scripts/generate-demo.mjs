import fs from "node:fs/promises"
import path from "node:path"
import os from "node:os"
import http from "node:http"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { setTimeout as sleep } from "node:timers/promises"

const root=path.resolve(import.meta.dirname,"..")
const scratch=await fs.mkdtemp(path.join(os.tmpdir(),"hintily-demo-"))
const chromePath=process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome")
const page=`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Inter;src:url(/assets/inter.woff2);font-weight:100 900}body{margin:0}canvas{display:block}</style><canvas id="demo"></canvas><script type="module">import{createRenderer,DURATION}from'/demo-motion.js';window.renderDemo=await createRenderer(document.querySelector('canvas'));window.demoDuration=DURATION;window.renderDemo(0);</script>`
const files={"/demo-motion.js":[path.join(root,"scripts/demo-motion.js"),"text/javascript"],"/assets/logo.png":[path.join(root,"public/assets/logo.png"),"image/png"],"/assets/inter.woff2":[path.join(root,"public/assets/inter.woff2"),"font/woff2"]}
const server=http.createServer(async(req,res)=>{try{if(req.url==="/"){res.writeHead(200,{"Content-Type":"text/html"});res.end(page);return}const file=files[req.url];if(!file){res.writeHead(404);res.end();return}const bytes=await fs.readFile(file[0]);res.writeHead(200,{"Content-Type":file[1]});res.end(bytes)}catch{if(!res.headersSent)res.writeHead(500);res.end()}}).listen(0,"127.0.0.1")
await once(server,"listening")
const probe=http.createServer().listen(0,"127.0.0.1");await once(probe,"listening");const debugPort=probe.address().port;await new Promise(resolve=>probe.close(resolve))
let chrome,socket
async function waitFor(check,timeout=18000){const deadline=Date.now()+timeout;while(Date.now()<deadline){try{const result=await check();if(result)return result}catch{}await sleep(120)}throw Error("Chrome did not become ready")}
try{
  chrome=spawn(chromePath,["--headless=new","--disable-gpu","--disable-background-networking","--disable-background-timer-throttling","--no-first-run","--no-default-browser-check",`--user-data-dir=${scratch}`,`--remote-debugging-port=${debugPort}`,"--remote-debugging-address=127.0.0.1","about:blank"],{stdio:"ignore"})
  const target=await waitFor(async()=> (await(await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).find(p=>p.type==="page"))
  socket=new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true})})
  let seq=0;const pending=new Map()
  socket.addEventListener("message",event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const {resolve,reject,timer}=pending.get(msg.id);pending.delete(msg.id);clearTimeout(timer);msg.error?reject(Error(msg.error.message)):resolve(msg.result)}})
  function call(method,params={},timeout=10000){return new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(Error(`CDP timeout: ${method}`))},timeout);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}))})}
  async function evaluate(expression,timeout){const result=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true},timeout);if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||"Renderer rejected the request");return result.result.value}
  await call("Page.enable")
  await call("Emulation.setDeviceMetricsOverride",{width:1280,height:720,deviceScaleFactor:1,mobile:false})
  await call("Page.navigate",{url:`http://127.0.0.1:${server.address().port}/`})
  await waitFor(()=>evaluate("typeof window.renderDemo==='function'"))
  const recording=await evaluate(`(async()=>{
    const canvas=document.querySelector('canvas'),render=window.renderDemo,duration=window.demoDuration;
    const codecs=[
      ['mp4','video/mp4;codecs=avc1.640033','video/mp4'],
      ['webm','video/webm;codecs=vp9','video/webm;codecs=vp8']
    ];
    render(9.5);
    const poster=canvas.toDataURL('image/png').split(',')[1];
    const films=[];
    for(const [format,...types] of codecs){
      const type=types.find(candidate=>MediaRecorder.isTypeSupported(candidate));
      if(!type)throw Error('No supported '+format+' encoder');
      render(0);
      const stream=canvas.captureStream(24);
      try{
        const chunks=[];
        const recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:16000000});
        const result=new Promise((resolve,reject)=>{
          recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
          recorder.onerror=reject;
          recorder.onstop=()=>{
            const blob=new Blob(chunks,{type:recorder.mimeType});
            const reader=new FileReader();
            reader.onload=()=>resolve([format,String(reader.result).split(',')[1]]);
            reader.onerror=reject;
            reader.readAsDataURL(blob)
          }
        });
        recorder.start(500);
        const start=performance.now();
        await new Promise(resolve=>{
          function frame(now){
            const t=(now-start)/1000;
            render(Math.min(t,duration));
            if(t>=duration)resolve();else requestAnimationFrame(frame)
          }
          requestAnimationFrame(frame)
        });
        recorder.stop();
        films.push(await result);
      }finally{stream.getTracks().forEach(t=>t.stop())}
    }
    return {poster,films};
  })()`,90000)
  await fs.writeFile(path.join(root,"public/assets/demo-poster.png"),Buffer.from(recording.poster,"base64"))
  for(const [format,bytes] of recording.films){const content=Buffer.from(bytes,"base64");await fs.writeFile(path.join(root,`public/assets/demo.${format}`),content);console.log(`${format}: ${Math.round(content.length/1024)} KB`)}
  console.log("Animated demo complete.")
}finally{socket?.close();server.close();if(chrome&&chrome.exitCode===null){chrome.kill();await Promise.race([once(chrome,"exit"),sleep(2000)]).catch(()=>{})}await fs.rm(scratch,{recursive:true,force:true}).catch(()=>{})}
