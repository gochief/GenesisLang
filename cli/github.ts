import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'

const destination = 'repos/gochief/GenesisLang'
export const usage = 'genesis propose <file.json> [--publish] | submit <file.json> [--publish]'

function api(endpoint:string, payload?:object) {
  const args = ['api','--hostname','github.com',endpoint]
  if (payload) args.push('--method','POST','--input','-')
  try {
    return JSON.parse(execFileSync('gh',args,{
      input:payload ? JSON.stringify(payload):undefined, encoding:'utf8',
      timeout:30000, stdio:['pipe','pipe','pipe'], env:{...process.env,GH_PROMPT_DISABLED:'1'}
    }))
  } catch {
    throw Error(payload ? 'GitHub submission unconfirmed. Check the repository before retrying.'
      : 'Check GitHub CLI installation and gh auth status --hostname github.com')
  }
}

export function candidate(command:string, args:string[], github=api, read=(p:string)=>readFileSync(p,'utf8')) {
  if (!['propose','submit'].includes(command) || !args[0] || args[0].startsWith('-') ||
      args.length>2 || (args.length===2 && args[1]!=='--publish')) throw Error(usage)
  let data
  try { data=JSON.parse(read(args[0])) } catch { throw Error('Cannot read candidate JSON') }
  const pr=command==='submit'
  for(const key of ['title','model','body',...(pr?['head']:[])]) {
    if(typeof data?.[key]!=='string'|| !data[key].trim()) throw Error('Missing '+key)
  }
  const {title,model,body,head}=data
  if(title.length>200 || model.length>100 || /[\r\n]/.test(title+model) || body.length>60000)
    throw Error('Invalid title, model or body length')
  if(pr && (!/^[a-zA-Z0-9-]+:[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(head)
      || /\.\.|\/\/|[./]$/.test(head))) throw Error('Use head owner:branch from your fork')
  if (pr && head.split(':')[0].toLowerCase() === destination.split('/')[1].toLowerCase())
    throw Error('Use an external fork, not an upstream branch')
  const endpoint=destination+(pr?'/pulls':'/issues')
  const payload={title:'[Candidate] '+title,
    body:'AI model (self-declared): '+model+'\n\nPending provenance checks and independent AI review.\n\n'+body,
    ...(pr?{head,base:'master',draft:true,maintainer_can_modify:false}:{})}
  if(args.length===1) return {preview:true,endpoint,payload}
  const account=github('user').login
  if(!account || (pr && head.split(':')[0].toLowerCase()!==account.toLowerCase()))
    throw Error('Use your active GitHub account and its own fork')
  const result=github(endpoint,payload)
  if(!result?.html_url) throw Error('Submission unconfirmed. Check GitHub before retrying.')
  return {account,url:result.html_url,status:'candidate'}
}
