import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {accessSync,constants,createReadStream,existsSync,mkdtempSync,realpathSync,rmSync,statSync,writeFileSync} from 'node:fs';
import {homedir,tmpdir} from 'node:os';
import {dirname,extname,join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE=dirname(fileURLToPath(import.meta.url));
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
const TOKEN_HEADER='x-bezza-token';
export const PRODUCTION_PORT=8766;

/** The production caller supplies only fixed command paths and ports. Test injection is not accessible through HTTP. */
export function createCompanion({dist=resolve(HERE,'../dist'), executable=join(homedir(),'Library/Android/sdk/extras/google/auto/desktop-head-unit'), listenPort=PRODUCTION_PORT, receiverPort=5999}={}){
 if(!existsSync(join(dist,'index.html'))) throw Error('Build Bezza OS first: npm run build');
 const root=realpathSync(dist), token=randomBytes(32).toString('hex'), configDir=mkdtempSync(join(tmpdir(),'bezza-dhu-'));
 const config=join(configDir,'headunit.ini');
 writeFileSync(config,'[general]\ntouch = true\ntouchpad = false\ncontroller = false\nresolution = 1280x720\ndpi = 160\nframerate = 30\n',{mode:0o600});
 let child=null, phase='idle', note='Ready to launch the official DHU. Prepare the phone and tunnel first.', startedAt=null, endedAt=null, transport=false, tls=false, sslFinished=false, manuallyConfirmed=false, killTimer=null;
 const executableReady=()=>{try{accessSync(executable,constants.X_OK);return true}catch{return false}};
 const status=()=>({version:'4.2.0',executableReady:executableReady(),phase,detail:note,transport,tls,manuallyConfirmed,startedAt,endedAt,receiverPort,resolution:'1280 × 720 (requested)',pid:child?.pid??null});
 function reset(){transport=false;tls=false;sslFinished=false;manuallyConfirmed=false;}
 function inspect(line){
  if(/failed to read from transport|disconnect\. exiting|connection refused|ssl negotiation failed|verify returned:\s*(?!ok\b)\S/i.test(line)){phase='error';note='DHU reported a transport or authentication failure. Check phone server and SSH tunnel.';reset();return}
  if(/\bconnected\.\s*$/i.test(line)&&phase!=='stopping'){transport=true;phase='transport';note='DHU reached the tunnel. Waiting for phone authentication.'}
  if(/ssl negotiation finished successfully/i.test(line))sslFinished=true;
  if(/verify returned:\s*ok\b/i.test(line)&&sslFinished&&phase!=='stopping'){transport=true;tls=true;phase='authenticated';note='DHU reported successful TLS authentication. Confirm the projected screen visually.'}
 }
 function launch(){
  if(child)return {code:409,error:'A companion-managed DHU is already running. Stop it before reconnecting.'};
  if(!executableReady())return {code:503,error:'DHU binary not executable. Install Android Auto DHU in SDK Manager, then chmod +x if needed.'};
  reset();phase='starting';note='Launching DHU. An external window should open when the phone connects.';startedAt=new Date().toISOString();endedAt=null;
  // Fixed command, fixed arguments; no shell, no input from browser.
  const p=spawn(executable,['--adb='+receiverPort,'-c',config],{cwd:dirname(executable),stdio:['ignore','pipe','pipe'],shell:false,windowsHide:true});child=p;
  for(const stream of [p.stdout,p.stderr]){let pending='';stream.setEncoding('utf8');stream.on('data',data=>{pending=(pending+data).slice(-16384);let lines=pending.split(/\r?\n/);pending=lines.pop()||'';for(const line of lines)if(child===p)inspect(line)})}
  p.once('error',()=>{if(child===p){phase='error';note='Unable to start DHU. Check SDK installation and permissions.';child=null;reset();endedAt=new Date().toISOString()}});
  p.once('exit',(code,signal)=>{if(child!==p)return;if(killTimer){clearTimeout(killTimer);killTimer=null}const requested=phase==='stopping';child=null;reset();endedAt=new Date().toISOString();if(requested||code===0&&phase!=='error'){phase='idle';note=requested?'Companion-managed DHU stopped.':'DHU window closed.'}else{phase='error';note='DHU exited'+(code!==null?' (code '+code+')':signal?' ('+signal+')':'')+'. Check that the phone server and SSH tunnel are active.'}});
  return {code:202};
 }
 function stop(){
  if(!child)return {code:409,error:'No companion-managed receiver is running.'};
  if(phase==='stopping')return {code:409,error:'DHU is already stopping.'};
  const p=child;phase='stopping';note='Stopping the companion-managed receiver.';reset();p.kill('SIGTERM');
  killTimer=setTimeout(()=>{if(child===p)p.kill('SIGKILL')},3000);killTimer.unref();return {code:202};
 }
 function send(res,code,body){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
 const server=createServer((req,res)=>{
  const host='127.0.0.1:'+server.address()?.port,origin='http://'+host;
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Security-Policy',"frame-ancestors 'none'");res.setHeader('Referrer-Policy','no-referrer');
  if(req.headers.host!==host)return send(res,403,{error:'Invalid local Host.'});
  let path;try{path=decodeURIComponent(new URL(req.url,origin).pathname)}catch{return send(res,400,{error:'Invalid URL'})}
  if(path.startsWith('/api/v42/')){
   if(req.headers.origin&&req.headers.origin!==origin||['cross-site','same-site'].includes(req.headers['sec-fetch-site']))return send(res,403,{error:'Only the local dashboard may access this companion.'});
   if(req.method==='GET'&&path==='/api/v42/status')return send(res,200,{...status(),token});
   if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
   const provided=req.headers[TOKEN_HEADER];
   if(req.headers.origin!==origin||typeof provided!=='string'||!/^[0-9a-f]{64}$/.test(provided)||!timingSafeEqual(Buffer.from(provided,'utf8'),Buffer.from(token,'utf8')))return send(res,403,{error:'Local session authorization required.'});
   // All actions are bodyless. Never read commands or paths from requests.
   if(Number(req.headers['content-length']||'0')!==0||req.headers['transfer-encoding'])return send(res,400,{error:'Request body not accepted.'});
   let result;
   if(path==='/api/v42/launch')result=launch();
   else if(path==='/api/v42/stop')result=stop();
   else if(path==='/api/v42/confirm'){if(!child||!tls)result={code:409,error:'Wait for DHU TLS authentication before confirming the visible screen.'};else{manuallyConfirmed=true;note='Dashboard user confirmed the projected screen. This is not automated video verification.';result={code:200}}}
   else return send(res,404,{error:'Unknown action.'});
   return send(res,result.code,{...status(),...(result.error?{error:result.error}:{})});
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{error:'Method not allowed'});
  try{
   const candidate=resolve(root,'.'+(path==='/'?'/index.html':path));if(!candidate.startsWith(root+sep))return send(res,403,{error:'Invalid path'});
   const real=realpathSync(candidate);if(!real.startsWith(root+sep)||!statSync(real).isFile())return send(res,404,{error:'Not found'});
   const type=MIME[extname(real)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});
   if(req.method==='HEAD')return res.end();createReadStream(real).pipe(res);
  }catch{return send(res,404,{error:'Not found'})}
 });
 return {server,status,listen:()=>new Promise((ok,fail)=>{server.once('error',fail);server.listen(listenPort,'127.0.0.1',()=>ok(server.address().port))}),close:async()=>{if(child){const p=child;stop();await new Promise(r=>{p.once('exit',r);p.once('error',r);setTimeout(r,3400).unref()})}await new Promise(r=>server.close(r));rmSync(configDir,{recursive:true,force:true})}};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.platform!=='darwin'){console.error('The production DHU companion is macOS-only.');process.exit(1)}
 const companion=createCompanion();
 companion.listen().then(()=>console.log('Bezza OS V4.2: http://127.0.0.1:8766/ — Keep this Terminal open. Ctrl+C stops the companion and its DHU.')).catch(e=>{console.error(e.message);process.exit(1)});
 let closing=false;for(const signal of ['SIGINT','SIGTERM'])process.on(signal,async()=>{if(closing)return;closing=true;await companion.close();process.exit(0)});
}
