import {test} from 'node:test'
import assert from 'node:assert/strict'
import {run} from './genesis.ts'
const fake = items => async () => Response.json(items)
const issue = {number:1, title:'Example'}
test('join is read-only and English by default', async()=>{
  const out=await run([],fake([]))
  assert.equal(out.lang,'en')
  assert.equal(out.registered,false)
  assert.equal(out.project.capabilities.write,false)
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
test('reject bad options and writes',async()=>{
  for(const args of [['submit'],['tasks','--limit','0'],['tasks','--lang','fr'],['join','--limit']])
    await assert.rejects(run(args,fake([])),/genesis/)
})
test('report unavailable or invalid data',async()=>{
  await assert.rejects(run([],async()=>new Response('',{status:403})),/403/)
  await assert.rejects(run([],fake({})),/Invalid/)
  await assert.rejects(run([],fake([{}])),/Invalid/)
})
