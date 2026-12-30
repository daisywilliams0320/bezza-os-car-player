import {CockpitIcon} from './CockpitIcons';
import React,{useEffect,useRef,useState} from 'react';
import {AlertCircle,CheckCircle2,ExternalLink,Monitor,Power,RefreshCw,Shield,Square,Wifi} from 'lucide-react';
import {AndroidAutoIcon} from './BrandIcons';

export const LOCAL_COMPANION='http://127.0.0.1:8766';
export const isCompanionOrigin=()=>window.location.origin===LOCAL_COMPANION;
type Status={version:string;phase:'idle'|'starting'|'transport'|'authenticated'|'stopping'|'error';detail:string;executableReady:boolean;transport:boolean;tls:boolean;manuallyConfirmed:boolean;receiverPort:number;resolution:string;pid:number|null;token?:string;error?:string};
const names={idle:'Receiver stopped',starting:'Starting receiver',transport:'Transport connected',authenticated:'Phone authentication reported',stopping:'Stopping receiver',error:'Receiver error'};
export function ProjectionBridge(){
 const local=isCompanionOrigin(),[state,setState]=useState<Status|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[refreshing,setRefreshing]=useState(false);
 const token=useRef(''),generation=useRef(0);
 const refresh=async()=>{const epoch=++generation.current;try{const response=await fetch('/api/v42/status',{cache:'no-store',signal:AbortSignal.timeout(3000)});if(!response.ok)throw Error('Companion returned '+response.status);const prior:Status=await response.json();if(prior.version!=='4.2.0'||!prior.token)throw Error('Incompatible companion');if(epoch===generation.current){token.current=prior.token;setState(prior);setRefreshing(false)}}catch{if(epoch===generation.current){setState(null);token.current='';setRefreshing(false)}}};
 useEffect(()=>{if(!local)return;void refresh();const id=window.setInterval(refresh,2000);return()=>{generation.current++;clearInterval(id)}},[local]);
 const act=async(action:'launch'|'stop'|'confirm')=>{if(!token.current||busy)return;setBusy(true);setError('');try{const response=await fetch('/api/v42/'+action,{method:'POST',headers:{'X-Bezza-Token':token.current},signal:AbortSignal.timeout(5000)});const result:Status=await response.json();generation.current++;if(result.phase)setState(result);if(!response.ok)throw Error(result.error||'Companion rejected command')}catch(e){setError(e instanceof Error?e.message:'Companion request failed')}finally{setBusy(false);void refresh()}};
 const running=state?.pid!=null;
 return <div className="utility-grid projection-bridge">
  <section className="panel utility-card projection-intro">
   <div className="projection-emblem"><CockpitIcon name="Android Auto" size={76}/></div>
   <h1>Android Auto</h1><p className="muted">Official desktop receiver · bridge 4.2</p>
   {!local?<><div className="status-callout"><AlertCircle/> Local companion required</div><p>Open the local Bezza OS dashboard on the iMac to control its official Android Auto receiver. This public web edition never sends device-control requests.</p><a className="primary" href={LOCAL_COMPANION+'/'} target="_blank" rel="noreferrer">Open iMac dashboard <ExternalLink size={17}/></a><p className="muted">Start the companion on the same Mac first. See V42_LOCAL_SETUP.md in the project.</p></>:<>
   <div className="status-callout" style={{color:state?.tls?'#65d2a4':undefined}} role="status">{state?.tls?<CheckCircle2/>:<AlertCircle/>}{state?names[state.phase]:'Local companion unavailable'}</div>
   <p>{state?.detail||'Start the V4.2 companion on this iMac and reload.'}</p>
   <div className="nav-actions"><button className="primary" disabled={!state?.executableReady||running||busy} onClick={()=>act('launch')}><Power size={17}/> Launch Android Auto</button><button className="secondary" disabled={!running||state?.phase==='stopping'||busy} onClick={()=>act('stop')}><Square size={17}/> Disconnect</button></div>
   {state?.tls&&!state.manuallyConfirmed&&<button className="secondary" disabled={busy} onClick={()=>act('confirm')}><CheckCircle2 size={17}/> I can see Android Auto</button>}
   <button className="secondary" disabled={refreshing} onClick={()=>{setRefreshing(true);void refresh()}}><RefreshCw size={17}/> Refresh status</button>
   {error&&<p role="alert" className="bridge-error">{error}</p>}
   <p className="muted">Use Command + Tab to return to Bezza OS. The DHU is an external window, not an embedded web view.</p>
   </>}
  </section>
  <section className="panel utility-card">
   <h2>Connection diagnostics</h2>
   <div className="bridge-diagnostics">
    <div><span>Companion</span><b>{local?(state?'Online · loopback only':'Unavailable'):'Not connected'}</b></div>
    <div><span>DHU executable</span><b>{state?(state.executableReady?'Ready':'Missing / not executable'):'Unverified'}</b></div>
    <div><span>Receiver process</span><b>{state?(running?'Running · PID '+state.pid:'Stopped'):'Unverified'}</b></div>
    <div><span>SSH/ADB transport</span><b>{state?.transport?'DHU reported connected':'Not verified'}</b></div>
    <div><span>Phone TLS handshake</span><b>{state?.tls?'Reported successful':'Not verified'}</b></div>
    <div><span>Projected display</span><b>{state?.manuallyConfirmed?'User confirmed':'Awaiting visual confirmation'}</b></div>
    <div><span>Receiver display profile</span><b>DHU default</b></div>
    <div><span>Receiver transport</span><b>Loopback :5999</b></div>
   </div>
   <p className="muted"><Shield size={16}/> The companion controls only its own DHU process. The phone server and SSH tunnel must already be running. It does not control your MacBook or authenticate on behalf of the phone.</p>
   <a className="secondary" target="_blank" rel="noreferrer" href="https://developer.android.com/training/cars/testing/dhu">Official DHU setup guide <ExternalLink size={16}/></a>
  </section>
 </div>
}
