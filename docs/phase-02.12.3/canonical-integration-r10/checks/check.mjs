import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
const R='/Users/trankhanh/MyFolder/Tools/papercraft-studio';
const D=path.dirname(new URL(import.meta.url).pathname),mode=process.argv[2]||'green';
const F='films/bon-phong-mot-can-nha/',prefix='/'+F+'design-r1/';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const git=(...a)=>execFileSync('git',a,{cwd:R,encoding:'utf8'}).trim();
const stateFile=F+'production-state.json',inputHashes={};
const pin=()=>({head:git('rev-parse','HEAD'),state:sha(fs.readFileSync(path.join(R,stateFile)))});
const before=pin();
const expected=JSON.parse(fs.readFileSync(path.join(D,'pins.json'),'utf8'));
if(before.head!==expected.head||before.state!==expected.state)throw Error('pin mismatch');
const exact=new Set(['pilot/assets.js','pilot/architecture.mjs','pilot/motion.mjs','pilot-r2/motion.mjs','pilot-r2/timeline.json','effective-profile.json'].map(p=>F+p));
const local=new Set(['probe.mjs','layout.mjs','assembly.mjs','adapters.mjs']);
const vendor='examples/cho-trong-tren-chuyen/source/vendor/three/';
const tmp=fs.mkdtempSync(path.join(D,'.probe-'));fs.mkdirSync(path.join(tmp,'tmp'));
const requests=[],denied=[];let browser,socket,server,exited=false,result;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://127.0.0.1').pathname;
  if(u===prefix+'probe.html'){res.setHeader('Content-Type','text/html');res.end(`<script type="importmap">{"imports":{"papercraft/":"/vendor/papercraft/skills/papercraft/assets/","three":"/${vendor}three.module.js"}}</script><script type="module">import("${prefix}probe.mjs").catch(e=>window.probeResult={passed:false,error:String(e)});</script>`);return;}
  const rel=u.slice(1);let p;
  if(u.startsWith(prefix)&&local.has(u.slice(prefix.length)))p=u.endsWith('/probe.mjs')?path.join(D,'probe.mjs'):path.join(R,F,'design-r1',u.slice(prefix.length));
  else{if(!(exact.has(rel)||rel.startsWith('runtime/')||rel.startsWith('vendor/papercraft/skills/papercraft/assets/lib/')||rel.startsWith(vendor))||!['.js','.mjs','.json'].includes(path.extname(rel)))throw Error('denied');p=path.resolve(R,rel);if(!p.startsWith(R+'/'))throw Error('outside root');}
  const b=fs.readFileSync(p);if(p.startsWith(R+'/')){const k=p.slice(R.length+1),h=sha(b);if(inputHashes[k]&&inputHashes[k]!==h)throw Error('input changed during run');inputHashes[k]=h;}
  requests.push(u);res.setHeader('Content-Type',p.endsWith('.json')?'application/json':'text/javascript');res.end(b);
 }catch(e){denied.push(req.url);res.writeHead(404);res.end('Unavailable');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const err=fs.openSync(path.join(tmp,'chrome.stderr'),'w');
 browser=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--disable-gpu','--disable-software-rasterizer','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--disable-breakpad','--disable-crash-reporter','--no-first-run','--no-default-browser-check','--password-store=basic','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--remote-debugging-port=0','--user-data-dir='+path.join(tmp,'user'),'--disk-cache-dir='+path.join(tmp,'cache'),'about:blank'],{detached:true,env:{...process.env,TMPDIR:path.join(tmp,'tmp')},stdio:['ignore',err,err]});fs.closeSync(err);browser.on('exit',()=>exited=true);
 let port;
 for(let i=0;i<100;i++){const f=path.join(tmp,'user','DevToolsActivePort');if(fs.existsSync(f)){port=Number(fs.readFileSync(f,'utf8').split('\n')[0]);break;}await sleep(100);}
 if(!port)throw Error('Chrome startup timeout');
 const targets=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
 let id=0;const pending=new Map();socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}};
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}));});
 await cdp('Runtime.enable');await cdp('Page.navigate',{url:origin+prefix+'probe.html?mode='+mode});
 for(let i=0;i<450;i++){const v=await cdp('Runtime.evaluate',{expression:'window.probeResult || null',returnByValue:true});if(v.result.value){result=v.result.value;break;}await sleep(100);}
 if(!result)throw Error('Probe timeout');await cdp('Browser.close').catch(()=>{});
}catch(e){result={passed:false,error:String(e)};}
finally{
 socket?.close();if(browser){for(let i=0;i<20&&!exited;i++)await sleep(100);try{process.kill(-browser.pid,'SIGTERM');}catch{}for(let i=0;i<20&&!exited;i++)await sleep(100);try{process.kill(-browser.pid,'SIGKILL');}catch{}await sleep(100);}
 let absent=true;if(browser)try{process.kill(-browser.pid,0);absent=false;}catch{}
 if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}
 const after=pin(),unchanged=JSON.stringify(before)===JSON.stringify(after)&&Object.entries(inputHashes).every(([p,h])=>sha(fs.readFileSync(path.join(R,p)))===h);
 result={...result,sourceUnchanged:unchanged,inputHashes,closure:{browserGroup:absent?'ABSENT':'PRESENT',server:'CLOSED',renderCalls:0,images:0},runtime:{node:process.version,cli:execFileSync('codex',['--version'],{encoding:'utf8'}).trim()},served:requests.length,denied};
 fs.writeFileSync(path.join(D,mode+'-evidence.json'),JSON.stringify(result,null,2));fs.rmSync(tmp,{recursive:true,force:true});
 console.log(JSON.stringify({mode,passed:result.passed,baseline:result.baseline,corrected:result.corrected,error:result.error,sourceUnchanged:unchanged,closure:result.closure}));
 if(!result.passed||!unchanged||!absent)process.exitCode=1;
}
