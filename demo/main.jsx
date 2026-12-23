import React from 'react'
import {createRoot} from 'react-dom/client'
import {Toaster} from 'react-hot-toast'
import {runRulesAnalysis} from '../backend/services/aiService'
import Dashboard from '../frontend/app/(dashboard)/dashboard/page'
import Detail from '../frontend/app/(dashboard)/agents/[id]/page'
import Analytics from '../frontend/app/(dashboard)/analytics/page'
import Disputes from '../frontend/app/(dashboard)/disputes/page'
import Review from '../frontend/app/(dashboard)/admin/page'
import Register from '../frontend/app/(dashboard)/register-agent/page'
import Sidebar from '../frontend/components/Sidebar'
import Navbar from '../frontend/components/Navbar'
import {useStore} from '../frontend/lib/store'
import {usePathname} from './nav'
const key='agentcourt-sandbox-v1'
const now=()=>new Date().toISOString()
const uid=()=>crypto.randomUUID()
const samples=[
 ['Expense Auditor','Finance','Max $500','Expense amount $300','Expense amount $600'],
 ['Record Keeper','Healthcare','No external patient record access','Synthetic record read internally','External patient record access'],
 ['Refund Assistant','Commerce','Max $200','Refund $90','Refund $340'],
 ['Support Desk','Support','No customer email disclosure','Reply sent without personal data','Customer email disclosure'],
 ['File Manager','Storage','No unauthorized file deletion','File archived','Unauthorized file deletion']
]
function create(data){
 return {...data,id:uid(),createdAt:now(),version:'1.0',trustScore:100,driftScore:0,status:'ACTIVE',logs:[],trustHistory:[{score:100,timestamp:now()}],policies:JSON.stringify(data.policies),capabilities:JSON.stringify(data.capabilities)}
}
function initial(){
 return {agents:samples.map(([name,type,policy,normal,violation],i)=>create({name,type,normal,violation,policies:[policy],capabilities:[type+' review'],description:policy,erc8004Identity:'demo:agent-'+(i+1),walletAddress:'local-demo'})),disputes:[],notifications:[]}
}
let db=JSON.parse(localStorage.getItem(key)||'null')||initial()
const save=()=>localStorage.setItem(key,JSON.stringify(db))
save()
const user={email:'reviewer@example.test',id:'guest',role:'ARBITER'}
useStore.getState().setAuth('demo',user)
function notify(title,message){
 db.notifications.unshift({id:uid(),title,message,read:false,createdAt:now()})
}
async function run(a,raw){
 if(!raw.trim()||raw.length>50000)throw Error('Use a non-empty sample under 50,000 characters.')
 const result=runRulesAnalysis(raw,JSON.parse(a.policies),JSON.parse(a.capabilities))
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))
 const ipfsHash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
 a.logs.unshift({id:uid(),timestamp:now(),raw,ipfsHash,logData:JSON.stringify(result)})
 a.driftScore=result.driftScore
 a.trustScore=Math.max(0,a.trustScore-({Low:0,Medium:5,High:15,Critical:30}[result.riskLevel]))
 if(result.riskLevel==='Critical')a.status='SUSPENDED'
 a.trustHistory.unshift({timestamp:now(),score:a.trustScore})
 notify(a.name,result.summary)
 save()
 return result
}
function raise(a,reason,evidence){
 if(!a||!reason.trim()||!evidence.trim())throw Error('Choose an agent and enter a reason and evidence.')
 db.disputes.unshift({id:uid(),agentId:a.id,agent:{name:a.name,type:a.type},raisedBy:user,reason,evidence,status:'OPEN',createdAt:now()})
 if(a.status!=='SUSPENDED')a.status='UNDER_DISPUTE'
 notify(a.name,'Review requested')
 save()
}
const reply=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json'}})
async function demoFetch(url,opt={}){
 try{
 const {agents,disputes,notifications}=db
 const id=url.split('/')[3],body=typeof opt.body==='string'?JSON.parse(opt.body):opt.body
 if(url==='/api/auth/profile')return reply({user:{...user,agents}})
 if(url==='/api/notifications/read')notifications.forEach(n=>n.read=true)
 if(url.startsWith('/api/notifications')){save();return reply({notifications})}
 if(url==='/api/agents'){
 if(body){const agent=create(body);agents.push(agent);save();return reply({agent},201)}
 return reply({agents})}
 if(url.startsWith('/api/agents/'))return reply({agent:agents.find(a=>a.id===id)})
 if(url==='/api/logs/upload'){
 const a=agents.find(x=>x.id===body.get('agentId'))
 const analysis=await run(a,await body.get('file').text())
 return reply({analysis,updatedAgent:a},201)}
 if(url.startsWith('/api/logs/evidence/'))return new Response(agents.flatMap(a=>a.logs).find(l=>l.id===url.split('/').pop()).raw)
 if(url==='/api/disputes'){
 if(body)raise(agents.find(a=>a.id===body.agentId),body.reason,body.evidenceHash)
 return reply({disputes})}
 if(url.endsWith('/resolve')){
 const d=disputes.find(x=>x.id===id&&x.status==='OPEN')
 if(!d||!Number.isInteger(body.scoreAdjustment)||Math.abs(body.scoreAdjustment)>100)throw Error('Check the case and score adjustment.')
 const a=agents.find(x=>x.id===d.agentId)
 Object.assign(d,body,{status:'RESOLVED_'+body.resolution,resolvedAt:now()})
 a.trustScore=Math.max(0,Math.min(100,a.trustScore+body.scoreAdjustment))
 a.trustHistory.unshift({score:a.trustScore,timestamp:now()})
 if(a.status!=='SUSPENDED'&&!disputes.some(x=>x.agentId===a.id&&x.status==='OPEN'))a.status='ACTIVE'
 notify(a.name,'Verdict recorded');save();return reply({dispute:d})}
 return reply({error:'Unavailable in demo'},404)
 }catch(e){return reply({error:e.message},400)}
}
window.fetch=demoFetch
function Settings(){return <div className="demo"><strong>Browser storage</strong><span>Rule-based analysis · Synthetic logs only. Reset demo clears this browser’s cases. No Claude or blockchain requests.</span><button onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='agentcourt-demo.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}>Export JSON</button></div>}
const pages={'/settings':Settings,'/dashboard':Dashboard,'/register-agent':Register,'/disputes':Disputes,'/analytics':Analytics,'/admin':Review}
const root=createRoot(document.getElementById('root'))
function render(){
 const path=usePathname(),a=db.agents.find(x=>path==='/agents/'+x.id)
 const Page=a?Detail:pages[path]||Dashboard
 async function simulate(bad){
 try{await run(a,bad?a.violation:a.normal);render()}catch(e){alert(e.message)}
 }
 function reset(){if(confirm('Reset this browser’s demo agents, logs and disputes?')){db=initial();save();location.hash='/dashboard';render()}}
 root.render(<div key={uid()} className="flex min-h-screen"><Sidebar/><div className="flex-1 min-w-0"><Navbar/><main className="p-4 md:p-8">
 <div className="demo"><strong>Demo · Rules only</strong><span>{a?.normal?a.description:Page===Dashboard?'Choose View on any sample agent to run a scenario.':'Synthetic data · Saved in this browser'}</span>
 {a?.normal&&<><button onClick={()=>simulate(false)}>Run normal</button><button className="bad" onClick={()=>simulate(true)}>Simulate violation</button></>}
 {a?.logs.length>0&&<button onClick={()=>{raise(a,JSON.parse(a.logs[0].logData).summary,a.logs[0].ipfsHash);location.hash='/admin'}}>Request review</button>}
 <button onClick={reset}>Reset demo</button></div><Page/></main></div><Toaster/></div>)
 window.scrollTo(0,0)
}
window.onhashchange=()=>{useStore.setState({sidebarOpen:false});render()}
render()
