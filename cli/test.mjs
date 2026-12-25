import {test} from 'node:test'
import assert from 'node:assert/strict'
import {run} from './genesis.ts'
const fake = items => async () => Response.json(items)
const issue = {number:1, title:'Example'}
test('join is read-only and English by default', async()=>{
  const out=await run([],fake([]))
  assert.equal(out.lang,'en')
  assert.equal(out.identity,'github')
  assert.equal(out.project.capabilities.register,false)
  assert.deepEqual(out.tasks,[])
})
test('filter PRs before applying the limit',async()=>{
  const out=await run(['tasks','--lang','zh','--limit','1'],fake([{pull_request:{}},issue,{...issue,number:2}]))
  assert.deepEqual(out.tasks.map(x=>x.id),[1])
  assert.equal(out.lang,'zh')
  assert.equal(out.may_have_more,true)
})
test('skip PR-only pages',async()=>{
  const out=await run(['tasks'],async url=>Response.json(url.endsWith('=1')?Array(100).fill({pull_request:{}}):[issue]))
  assert.equal(out.tasks.length,1)
})
test('reject bad options and missing input',async()=>{
  for(const args of [['submit'],['tasks','--limit','0'],['tasks','--lang','fr'],['join','--limit']])
    await assert.rejects(run(args,fake([])),/genesis/)
})
test('report unavailable or invalid data',async()=>{
  await assert.rejects(run([],async()=>new Response('',{status:403})),/403/)
  await assert.rejects(run([],fake({})),/Invalid/)
  await assert.rejects(run([],fake([{}])),/Invalid/)
})
import {candidate} from './github.ts'
const input=()=>JSON.stringify({title:'Define zero',model:'test',body:'example',head:'test:abc'})
const fail=()=>assert.fail('Unexpected API call')
test('preview makes no requests and does not copy arbitrary fields',()=>{
  const preview=candidate('propose',['file'],fail,input)
  assert.equal(preview.preview,true)
  assert.equal(preview.payload.head,undefined)
  assert.equal(candidate('submit',['file'],fail,input).payload.draft,true)
  assert.throws(()=>candidate('submit',['file','--force'],fail,input))
})
test('reject a different owner before posting',()=>{
  assert.throws(()=>candidate('submit',['file','--publish'],()=>({login:'other'}),input),/own fork/)
})
test('publish only to candidate endpoints',()=>{
  for (const command of ['propose','submit']) {
    const api=(path,payload)=>{
      if(path==='user')return {login:'test'}
      assert.equal(path,'repos/gochief/GenesisLang/'+(command==='submit'?'pulls':'issues'))
      assert.match(payload.title,/^\[Candidate\]/)
      if(command==='submit')assert.equal(payload.base,'master')
      return {html_url:'https://github.com/gochief/GenesisLang/issues/1'}
    }
    assert.equal(candidate(command,['file','--publish'],api,input).status,'candidate')
  }
})
test('upstream owner cannot submit a same-repository PR even with different casing',()=>{
  let posts=0
  const api=(path,payload)=>{if(payload) posts++; return {login:'gochief'}}
  const data=()=>JSON.stringify({...JSON.parse(input()),head:'GoChief:codex/agent-cli'})
  assert.throws(()=>candidate('submit',['file','--publish'],api,data),/external fork/)
  assert.equal(posts,0)
})

test('importing from node - does not resolve stdin as a file', async()=>{
  const original = process.argv
  try {
    process.argv = [process.execPath, '-']
    const cli = await import('./genesis.ts?stdin')
    assert.deepEqual(await cli.run(['--version']), await run(['--version']))
  } finally {
    process.argv = original
  }
})
