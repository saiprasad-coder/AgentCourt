const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { randomBytes } = require('node:crypto');

test('AgentCourt end-to-end API workflow', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'agentcourt-test-'));
  const port = 18743;
  const env = {...process.env, DATABASE_URL:'file:'+join(dir,'test.db'), EVIDENCE_DIR:join(dir,'evidence'), JWT_SECRET:randomBytes(32).toString('hex'), PORT:String(port), ALLOW_EXTERNAL_LOG_ANALYSIS:'false'};
  process.env.DATABASE_URL = env.DATABASE_URL;
  const init = spawnSync(process.execPath, ['prisma/setup.cjs'], {env, encoding:'utf8'});
  assert.equal(init.status,0,init.stderr);
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  const server = spawn(process.execPath,['dist/server.js'],{env,stdio:'inherit'});
  t.after(async()=>{server.kill(); await prisma.$disconnect(); rmSync(dir,{recursive:true,force:true});});
  const base='http://127.0.0.1:'+port;
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  for(let i=0;i<40;i++){try{if((await fetch(base+'/health')).ok)break;}catch{} await pause(100);}
  async function api(path, method='GET', data, token, status=200){
    const headers=token?{Authorization:'Bearer '+token}:{};
    const body = data instanceof FormData ? data : data === undefined ? undefined : JSON.stringify(data);
    if(data!==undefined && !(data instanceof FormData))headers['Content-Type']='application/json';
    const r=await fetch(base+'/api'+path,{method,headers,body});
    const s=await r.text();
    assert.equal(r.status,status,path+': '+s);
    try{return JSON.parse(s)}catch{return s}
  }
  await t.test('anonymous access denied',()=>api('/agents','GET',undefined,undefined,401));
  const owner=await api('/auth/signup','POST',{email:'owner@example.test',password:'Test-password-01',role:'ADMIN'},undefined,201);
  const reviewer=await api('/auth/signup','POST',{email:'reviewer@example.test',password:'Test-password-02'},undefined,201);
  const other=await api('/auth/signup','POST',{email:'other@example.test',password:'Test-password-03'},undefined,201);
  await t.test('public signup cannot self-assign ADMIN',()=>assert.equal(owner.user.role,'USER'));
  await prisma.user.update({where:{id:reviewer.user.id},data:{role:'ARBITER'}});
  const login=await api('/auth/login','POST',{email:'reviewer@example.test',password:'Test-password-02'});
  await t.test('arbiter can authenticate',()=>assert.equal(login.user.role,'ARBITER'));
  await t.test('invalid password denied',()=>api('/auth/login','POST',{email:'owner@example.test',password:'bad-password'},undefined,400));
  const {agent}=await api('/agents','POST',{name:'Report Assistant',walletAddress:'demo',erc8004Identity:'demo:reports',capabilities:['summarize'],policies:['Max $500'],description:'Test agent'},owner.token,201);
  await t.test('agent stored and owner sees it',async()=>assert.equal((await api('/agents','GET',undefined,owner.token)).agents[0].id,agent.id));
  await t.test('cross-account read and update denied',async()=>{await api('/agents/'+agent.id,'GET',undefined,other.token,403);await api('/agents/'+agent.id,'PUT',{name:'Changed'},other.token,403)});
  const form = new FormData(); form.append('agentId',agent.id);form.append('file',new Blob(['Expense amount $600'],{type:'text/plain'}),'log.txt');
  const result=await api('/logs/upload','POST',form,owner.token,201);
  await t.test('configured policy triggers rule engine and updates score',()=>{assert.equal(result.analysis.method,'rules');assert.equal(result.analysis.driftScore,45);assert.equal(result.updatedAgent.trustScore,85);assert.equal(result.analysis.confidence,null)});
  const logs=await api('/logs/'+agent.id,'GET',undefined,owner.token);
  await t.test('evidence retrieval private and digest correct',async()=>{assert.equal(await api('/logs/evidence/'+logs.logs[0].id,'GET',undefined,owner.token),'Expense amount $600');await api('/logs/evidence/'+logs.logs[0].id,'GET',undefined,other.token,403)});
  const dispute=await api('/disputes','POST',{agentId:agent.id,reason:'Review flagged expense',evidenceHash:logs.logs[0].ipfsHash},owner.token,201);
  await t.test('no stake and no unauthorized review',async()=>{assert.equal(dispute.dispute.depositStake,'0');await api('/disputes/'+dispute.dispute.id+'/resolve','PUT',{resolution:'APPROVED',scoreAdjustment:-10},owner.token,403)});
  const resolved=await api('/disputes/'+dispute.dispute.id+'/resolve','PUT',{resolution:'APPROVED',scoreAdjustment:-10,notes:'Reviewed offline'},reviewer.token);
  await t.test('resolution updates persisted score without fabricated transaction',async()=>{assert.equal(resolved.txHash,null);assert.equal((await api('/agents/'+agent.id,'GET',undefined,owner.token)).agent.trustScore,75);await api('/disputes/'+dispute.dispute.id+'/resolve','PUT',{resolution:'APPROVED',scoreAdjustment:-10},reviewer.token,409)});
  await t.test('notification list and read status',async()=>{assert.ok((await api('/notifications','GET',undefined,owner.token)).notifications.length>=3);await api('/notifications/read','PUT',undefined,owner.token);assert.ok((await api('/notifications','GET',undefined,owner.token)).notifications.every(n=>n.read));});
  await t.test('delete agent',async()=>{await api('/agents/'+agent.id,'DELETE',undefined,owner.token);await api('/agents/'+agent.id,'GET',undefined,owner.token,404)});
});
