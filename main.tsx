import React,{useState as state,useEffect as effect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Layers,LayoutDashboard,Map,BookOpen,SquareTerminal,CodeXml,Network,Boxes,Stethoscope,MessagesSquare,BrainCircuit,Timer,FileText,ChartColumn,Bookmark,Settings,Search,Menu,ArrowRight,ChevronRight,Flame,Check,Play,Sun,Moon,X,Clock,Target,GraduationCap,Terminal as Term,Copy,Download,Languages,Container,GitBranch,Cloud} from 'lucide-react'
import {createClient} from '@supabase/supabase-js'
import {Terminal} from '@xterm/xterm'
import {FitAddon} from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import {records} from './topics'
import {path,names,topics,question,categories,labs,study,nodes,plans,project,snippets,signal} from './course'
import {telugu} from './te'
import {Art} from './art'
import './style.css'
const all=['Dashboard','Learning path','Courses','Hands-on labs','Playground','Architecture','Projects','Troubleshooting','Interview prep','Mock test','AI coach','Resume builder','Progress','Saved items','Settings']
const icons=[LayoutDashboard,Map,BookOpen,SquareTerminal,CodeXml,Network,Boxes,Stethoscope,MessagesSquare,Timer,BrainCircuit,FileText,ChartColumn,Bookmark,Settings]
const courseIcons=[GitBranch,Container,Network,Term,CodeXml,GitBranch,Boxes,Layers,GitBranch,Boxes,Layers,Cloud,Container,GitBranch,ChartColumn,ChartColumn,Target,Boxes,Search]
const env=import.meta.env
const auth=env.VITE_SUPABASE_URL&&env.VITE_SUPABASE_ANON_KEY?createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_ANON_KEY):null
const initial=()=>JSON.parse(localStorage.getItem('msk2')||'{}')
const day=(n=0)=>{let t=new Date();t.setDate(t.getDate()-n);return t.toDateString()}
const dot=(n:number)=>String(n).padStart(2,'0')
const linux='https://bellard.org/jslinux/vm.html?cpu=x86_64&mem=256&url=alpine-x86_64.cfg'
const Monaco=React.lazy(()=>import('./editor'))
function saveText(text:string,file:string){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function Account({user}:{user:string}){
const [register,mode]=state(false),[busy,wait]=state(false),[message,note]=state('')
const providers=(['google','github'] as const).filter(provider=>(env.VITE_AUTH_PROVIDERS||'').split(',').includes(provider))
const redirectTo=window.location.origin+'/'
if(!auth)return <p>Guest mode is active. Account sign-in has not been connected.</p>
if(user)return <><button onClick={async()=>{const {error}=await auth.auth.signOut({scope:'local'});if(error)note(error.message)}}>Sign out on this device</button><p role="status">{message}</p></>
return <>
<p>You can continue as a guest. Use a personal device for account access.</p>
<div className="wrap">{providers.map(provider=><button key={provider} disabled={busy} onClick={async()=>{const {error}=await auth.auth.signInWithOAuth({provider,options:{redirectTo}});if(error)note(error.message)}}>Continue with {provider==='github'?'GitHub':'Google'}</button>)}</div>
<form onSubmit={async e=>{
 e.preventDefault()
 if(busy)return
 const form=e.currentTarget,f=new FormData(form),credentials={email:String(f.get('email')).trim(),password:String(f.get('password'))}
 wait(true);note('')
 try{
 const result=register?await auth.auth.signUp({...credentials,options:{emailRedirectTo:redirectTo}}):await auth.auth.signInWithPassword(credentials)
 if(result.error)note(result.error.message)
 else {form.reset();note(result.data.session?'Signed in.':'Check your email for a confirmation link if registration is available.')}
 }catch{note('Could not connect to the sign-in service. Try again later.')}finally{wait(false)}
}}>
<input name="email" type="email" autoComplete="email" required aria-label="Email" placeholder="Email"/>
<input name="password" type="password" autoComplete={register?'new-password':'current-password'} required minLength={register?8:1} aria-label="Password" placeholder={register?'At least 8 characters':'Password'}/>
<button className="primary" disabled={busy}>{busy?'Please wait…':register?'Create account':'Sign in'}</button>
</form>
<button className="link" disabled={busy} onClick={()=>{mode(!register);note('')}}>{register?'Already registered? Sign in':'New here? Register by email'}</button>
<p role="status">{message}</p></>}
function App(){
const [d,set]=state<any>(initial),[page,P]=state(0),[i,I]=state(initial().last??3),[query,Q]=state(''),[menu,M]=state(false),[user,U]=state(''),[info,F]=state('')
const update=(o:any)=>set((old:any)=>({...old,...o}))
effect(()=>{localStorage.setItem('msk2',JSON.stringify(d));document.documentElement.className=d.dark?'night':''},[d])
effect(()=>{if(!auth)return;const {data}=auth.auth.onAuthStateChange((_,s)=>U(s?.user.email||''));return ()=>data.subscription.unsubscribe()},[])
function go(p:number,j=i){M(false);Q('');F('');P(p);I(j);update({last:j});window.scrollTo(0,0)}
const done=(j:number)=>(d['lab'+j]||0)+(d['solo'+j]||0)+(d['case'+j]||0),total=path.reduce((a,j)=>a+done(j),0)
const reviewed=Object.keys(d).filter(k=>k.startsWith('seen')&&d[k]).length,te=d.te
const touch=(change:any)=>update({...change,['day'+day()]:true})
let streak=0;for(let n=d['day'+day()]?0:1;n<4000&&d['day'+day(n)];n++)streak++
const lesson=names[i],s=study[i],rows=labs[i],jNow=path.find(j=>done(j)<14)??3,course=page===0&&done(i)===14?jNow:i
const action=(p:number,title:string,j=i)=><button className="primary" onClick={()=>go(p,j)}>{title}<ArrowRight/></button>
const tag=(j:number)=>{let Icon=courseIcons[j];return <span className={'tile t'+(j%5)}><Icon/></span>}
const title=(t:string,sub:string)=><div className="heading"><h1>{t}</h1><p>{sub}</p></div>
const topicSelect=<select aria-label="Select tool" value={i} onChange={e=>go(page,+e.target.value)}>{path.map(j=><option key={j} value={j}>{names[j]}</option>)}</select>
const bar=(n:number,m:number)=><progress value={n} max={m}/>
const tools=(list:number[])=>list.map(j=><button key={j} className="listrow" onClick={()=>go(2,j)}>{tag(j)}<span className="grow"><strong>{names[j]}</strong><small>{topics[j].length} concepts · 50 questions</small></span>{bar(done(j),14)}<small>{done(j)}/14</small><ChevronRight/></button>)
const saved=(key:string)=><button aria-label="Bookmark" className={d[key]?'on':''} onClick={()=>update({[key]:!d[key]})}><Bookmark fill={d[key]?'currentColor':'none'}/>{d[key]?'Saved':'Save'}</button>
const nav=(p:number,j:number,q:number)=>{update({['question'+j]:q});go(p,j)}
const daily=(Math.floor(Date.now()/86400000)%950),dailyTool=Math.floor(daily/50)
const result=path.filter(j=>(names[j]+' '+topics[j].flat().join(' ')+' '+study[j][0]+' '+labs[j].map(x=>x[3]).join(' ')).toLowerCase().includes(query.toLowerCase()))
const metrics=[['Lab steps',total,266,SquareTerminal],['Cases solved',path.filter(j=>d['case'+j]===4).length,19,Stethoscope],['Questions reviewed',reviewed,950,MessagesSquare],['Study streak',streak,'days',Flame]]
function dashboard(){return <>
<div className="heading flex justify-between items-center gap-3"><div><h1>{te?'మళ్లీ స్వాగతం':'Welcome back'}{user?', '+user.split('@')[0]:''}</h1><p>{te?'రోజూ ప్రాక్టీస్ చేసి ఇంటర్వ్యూకు సిద్ధం అవ్వండి.':'Build your skills with focused, hands-on practice.'}</p></div><button className="outline" onClick={()=>go(1)}><Map/>Study plan</button></div>
<div className="hero"><Art/><div className="heroText"><b className="eyebrow"><span className="live"/> {done(course)?'CONTINUE LEARNING':'YOUR LEARNING PATH'}</b><h2>{names[course]} {course===3?'for DevOps':'in practice'}</h2><p>{te?records[course][1]:study[course][0].split('. ')[0]+'.'}</p><div className="flex gap-4 items-center flex-wrap">{action(2,done(course)?'Continue course':'Start course',course)}<span>{done(course)} of 14 steps</span></div></div></div>
<div className="metrics">{metrics.map(([label,value,max,Icon]:any,k)=><button key={label} onClick={()=>go([3,7,8,12][k])}><span className={'tile t'+k}><Icon/></span><div><small>{label}</small><b>{value} <em>{k===3?'days':'/ '+max}</em></b></div></button>)}</div>
<div className="split"><section><div className="between"><h2>Course roadmap</h2><button className="link" onClick={()=>go(1)}>View all <ArrowRight/></button></div>{tools(path.slice(0,5))}</section><div><section className="daily"><b className="eyebrow"><Target/> DAILY CHALLENGE</b><h3>{names[dailyTool]}</h3><p>{question(dailyTool,daily%50)[0]}</p><button className="link" onClick={()=>nav(8,dailyTool,daily%50)}>Try question <ArrowRight/></button></section><section><h3>Quick practice</h3>{[4,7,9].map(k=><button className="listrow" key={k} onClick={()=>go(k)}>{React.createElement(icons[k])}<span className="grow">{all[k]}</span><ChevronRight/></button>)}</section></div></div></>}
function detail(){return <><section><div className="between">{tag(i)}{saved('book'+i)}</div><h2>{lesson} essentials</h2><p>{s[0]}</p>{te&&<p className="te">{records[i][1]}</p>}<div className="wrap"><button className="link" onClick={()=>go(5)}>Explore architecture →</button></div><h3>Check your environment</h3><p>On a prepared workstation, verify the CLI or selected environment before making changes.</p><pre>{records[i][2]}</pre><div className="wrap">{action(3,'Guided lab')}{action(7,'Solve incident')}{action(8,'Interview prep')}</div></section>
<section><h2>Core concepts</h2>{topics[i].map(([term,def],k)=><details key={term}><summary>{dot(k+1)} · {term}</summary><p>{term} {def}.</p><button className="link" onClick={()=>nav(8,i,k+10)}>Practice a related question →</button></details>)}</section>
<section><div className="between"><h2>Command reference</h2><button onClick={()=>saveText(rows.map(r=>r[3]+'\n'+r[5]).join('\n\n'),lesson+'.txt')}><Download/>Cheat sheet</button></div>{rows.map(r=><details key={r[3]}><summary>{r[1]}</summary><p>{r[2]}</p><pre>{r[3]}<button onClick={()=>navigator.clipboard.writeText(String(r[3]))}><Copy/></button></pre><p>{r[5]}</p></details>)}</section>
<section><h2>Operational checklist</h2><p>Record {signal[i]}. Compare with a healthy baseline and confirm recovery with a user-facing check.</p><p>{s[12]}</p>{te&&<details><summary>తెలుగులో సమస్య, పరిష్కారం</summary><p>{telugu[i][0]}</p><p>{telugu[i][1]}</p></details>}<h3>Personal notes</h3><textarea value={d['notes'+i]||''} onChange={e=>update({['notes'+i]:e.target.value})} placeholder="Saved on this device"/></section></>}
function interview(){
let key='question'+i,n=d[key]||0,[q,a]=question(i,n),k=i+'-'+n
return <><section><div className="wrap">{categories.map((v,j)=><button key={v} className={Math.floor(n/10)===j?'on':''} onClick={()=>update({[key]:j*10})}>{v}</button>)}</div><div className="wrap">{Array.from({length:10},(_,h)=>h+10*Math.floor(n/10)).map(j=><button key={j} className={n===j?'primary':''} onClick={()=>update({[key]:j})}>{d['seen'+i+'-'+j]?'✓ ':''}{j+1}</button>)}</div></section><section key={k}><div className="between"><small>{lesson} · {n+1} / 50</small>{saved('pin'+k)}</div><h2>{q}</h2>{te&&<p className="te">మరొక ప్రశ్న · {telugu[i][2]}</p>}<textarea placeholder="Explain the evidence, your decision and how you would verify it…" value={d['draft'+k]||''} onChange={e=>update({['draft'+k]:e.target.value})}/><details><summary>Compare with model answer</summary><p>{a}</p><p>Check your answer for a concrete example, a trade-off and a measurable outcome.</p><button className="primary" onClick={()=>touch({['seen'+k]:true,[key]:(n+1)%50})}>Mark reviewed & next <ArrowRight/></button></details><button className="link" onClick={()=>{update({coach:1});go(10)}}>Discuss with AI coach →</button></section></>}
function content(){
if(query)return <section><h2>Search courses</h2>{result.length?tools(result):<p>No match. Try “port”, “Git” or “volume”.</p>}</section>
if(!page)return dashboard()
return <>{title(all[page],['','Complete the 19 tool modules, then rehearse a production release.','Concepts, reference commands and your notes.','Practice in a scripted terminal without affecting real services.','Experiment with commands or edit configuration files.','Select each stage to inspect the workflow.','Practice release decisions and work through project briefs.','Diagnose, correct and verify a simulated incident.','950 structured prompts across five categories. Draft answers before reviewing.','Ten timed questions drawn from the course library.','Optional on-device AI, with local study material always available.','Use your own verified experience. Print or save your draft as a PDF.','Activity saved in this browser.','Your bookmarks, answers and notes.','Manage your local workspace and sign-in.'][page])}
{[2,3,4,5,7,8,10].includes(page)&&<div className="wrap">{topicSelect}{te&&<span className="te">{page===7?telugu[i][0]:records[i][1]}</span>}</div>}
{page===1&&<><section><h2>30-day interview plan</h2><p>Days 1–19 cover one tool per day. Use days 20–27 for the eight project briefs. Finish with a release rehearsal, a timed test and a resume review.</p>{tools(path)}</section><section>{plans.map((v,k)=><button className="listrow" key={k} onClick={()=>{update({plan:k+1});go(6)}}>Day {20+k} · {v[0]}<ChevronRight/></button>)}{[6,9,11].map((v,k)=><button key={v} className="listrow" onClick={()=>{update({plan:0});go(v)}}>Day {28+k} · {['Release simulation','Timed test','Resume review'][k]}</button>)}</section></>}
{page===2&&detail()}
{(page===3||page===7)&&<Lab {...{i,d,touch,go}} key={i+'-'+page} incident={page===7}/>}
{page===4&&<Playground {...{i,d,update}} key={i}/>}
{page===5&&<section><h2>{lesson} workflow</h2><div className="flow">{nodes[i].map((v,k)=><button key={k} className={(d.stage||0)===k?'on':''} onClick={()=>update({stage:k})}>{dot(k+1)} · {v}<ChevronRight/></button>)}</div>{rows.filter(r=>r[0]===(d.stage||0)).map(r=><div key={String(r[3])}><h3>{r[1]}</h3><pre>{r[3]}</pre><p>{r[5]}</p></div>)}{i===2&&!d.stage&&<p>The cluster pulls the image published by the Docker lab.</p>}{action(3,'Practice this workflow')}</section>}
{page===6&&<Projects {...{d,touch,go,update}}/>}
{page===8&&interview()}
{page===9&&<Test {...{d,touch}}/>}
{page===10&&<Coach key={i} {...{i,d,update}}/>}
{page===11&&<section className="resume">{['Name and target role','Contact and portfolio','Professional summary','Skills','Experience and measurable results','Projects and responsibilities','Education and certifications'].map((x,j)=><div key={j}><h3>{x}</h3><textarea value={d['cv'+j]||''} onChange={e=>update({['cv'+j]:e.target.value})} placeholder={j===4?'Action → tool → verified impact':x}/><p className="print">{d['cv'+j]}</p></div>)}<button className="primary" onClick={()=>window.print()}>Print / Save PDF</button></section>}
{page===12&&<section><h2>{total} / 266 practice steps</h2>{bar(total,266)}<p>{reviewed} interview prompts reviewed · {d.score??'—'} / 10 last mock test · {d.release||0} / 11 release decisions</p>{tools(path)}</section>}
{page===13&&<section>{!path.some(j=>d['book'+j]||d['notes'+j])&&!Object.keys(d).some(k=>(k.startsWith('pin')||k.startsWith('draft'))&&d[k])&&<p>Save a course or question to find it here.</p>}{tools(path.filter(j=>d['book'+j]||d['notes'+j]))}{Object.keys(d).filter(k=>(k.startsWith('pin')||k.startsWith('draft'))&&d[k]).map(k=>k.replace(/^(pin|draft)/,'')).filter((v,j,a)=>a.indexOf(v)===j).map(k=>{let [j,n]=k.split('-').map(Number);return <button className="listrow" key={k} onClick={()=>nav(8,j,n)}>{names[j]} · {question(j,n)[0]}</button>})}</section>}
{page===14&&<><section><h2>Preferences</h2><div className="wrap"><button onClick={()=>update({te:!te})}><Languages/>{te?'English only':'Add Telugu summaries'}</button><button onClick={()=>update({dark:!d.dark})}><Moon/>Toggle theme</button></div><p>Progress, interview drafts, notes and resume data stay in this browser, including when you sign in. Use a personal device.</p><button onClick={()=>saveText(JSON.stringify(d),'msk-backup.json')}><Download/>Export local data</button></section><section><h2>{user||'Guest workspace'}</h2><Account user={user}/></section></>}
</>}
return <><div className={'rail '+(menu?'show':'')}><div className="brand"><span><Layers/></span>MSK's DevOps Flow<button className="mobile" onClick={()=>M(false)}><X/></button></div>{all.map((a,k)=><React.Fragment key={a}>{[0,5,8,12].includes(k)&&<b className="label">{({0:'Workspace',5:'Apply',8:'Career',12:'Personal'})[k]}</b>}<button className={page===k?'active':''} onClick={()=>go(k)}>{React.createElement(icons[k])}{a}</button></React.Fragment>)}<small className="version">VERSION 2.0</small></div>
<main><header><button className="mobile" onClick={()=>M(true)}><Menu/></button><label><Search/><input placeholder="Search courses and commands" value={query} onChange={e=>Q(e.target.value)}/>{query&&<button onClick={()=>Q('')}><X/></button>}</label><button onClick={()=>update({te:!te})} title="Toggle Telugu summaries"><Languages/>{te?'తెలుగు':'EN'}</button><button aria-label="Theme" onClick={()=>update({dark:!d.dark})}>{d.dark?<Sun/>:<Moon/>}</button><button aria-label="Account settings" title="Account settings" className="avatar" onClick={()=>go(14)}>{user?user[0].toUpperCase():'G'}</button></header><div className="body">{content()}</div></main></>}
function Lab({i,d,touch,incident,go}){
const [solo,S]=state(false),[v,V]=state(''),[error,E]=state(''),[hint,H]=state(false),[root,R]=state('')
const key=(incident?'case':solo?'solo':'lab')+i,n=d[key]||0,s=study[i],steps=incident?Array.from({length:4},(_,j)=>[j,['Inspect the symptom','Confirm the cause','Apply the correction','Verify the result'][j],s[3],s[4+2*j],s[5+2*j],j===3?s[12]:'Inspect the output before continuing.']):labs[i],row=steps[n]
function reset(){V('');E('');H(false)}
function run(input:string){if(!row)return;const ans=String(row[3]);if(input.trim().replaceAll("'",'"')!==ans){E('Check '+(input.split(' ')[0]===ans.split(' ')[0]?'the target and flags.':'the command name.')+' This exercise accepts its specific command.');return}touch({[key]:n+1});reset()}
return <>{!incident&&<div className="wrap">{['Guided','Independent'].map((v,k)=><button className={solo===!!k?'on':''} key={v} onClick={()=>{S(!!k);reset()}}>{v}</button>)}</div>}
<div className="split lab"><section><small>{incident?'INCIDENT · '+([2,19,18].includes(i)?'P1':i%3?'P2':'P3'):'SIMULATION'} · {n}/{steps.length}</small><progress value={n} max={steps.length}/>{row?<><h2>{row[1]}</h2><p>{row[2]}</p>{incident&&n===2&&<textarea placeholder="What is the likely root cause? Record your hypothesis." value={root} onChange={e=>R(e.target.value)}/>}
{!solo&&!incident?<><pre>{row[3]}</pre><button className="primary" onClick={()=>run(String(row[3]))}><Play/>Run command</button></>:<><button className="link" onClick={()=>H(!hint)}>Hint</button>{hint&&<p>Start with {String(row[3]).split(' ')[0]}. Review the target in the output.</p>}<details key={n}><summary>Show expected command</summary><pre>{row[3]}</pre></details></>}</>:<><h2>Exercise complete</h2><p>{incident?s[12]:steps[4][5]}</p>{incident&&d.te&&<p className="te">{telugu[i][1]}</p>}{root&&<p>Your hypothesis: {root}</p>}<button className="primary" onClick={()=>go(8)}>Interview practice</button></>}<button className="link" onClick={()=>{touch({[key]:0});reset();R('')}}>Restart</button></section>
<section className="terminal"><small>● SIMULATED · {names[i]}</small>{steps.slice(0,n).map(r=><div key={r[3]}><strong>❯ {r[3]}</strong><pre>{r[4]||'Success'}</pre>{!incident&&<p>{r[5]}</p>}</div>)}{row&&<form onSubmit={e=>{e.preventDefault();run(v)}}><input aria-label="Lab command" placeholder="Type a command" value={v} onChange={e=>V(e.target.value)}/><button>Run</button></form>}<p role="status">{error}</p></section></div></>}
function Shell({i}){
const ref=useRef<HTMLDivElement>(null)
effect(()=>{const t=new Terminal({theme:{background:'#101b31',foreground:'#e0eaff'},fontSize:14,convertEol:true}),fit=new FitAddon();t.loadAddon(fit);t.open(ref.current!);const resize=new ResizeObserver(()=>fit.fit());resize.observe(ref.current!);let line=''
const cmds=Object.fromEntries(labs[i].map(x=>[String(x[3]),String(x[4]||x[5])]))
for(let j=4;j<12;j+=2)cmds[study[i][j]]=study[i][j+1]
t.writeln(names[i]+' sandbox • type help to list supported commands.');t.write('$ ')
t.onData(data=>{for(let c of data){if(c==='\r'||c==='\n'){t.writeln('');if(line==='clear')t.clear();else if(line)t.writeln(line==='help'?Object.keys(cmds).join('\n'):Object.hasOwn(cmds,line)?cmds[line]:'Outside this simulation. Type help.');line='';t.write('$ ')}else if(c==='\x7f'&&line){line=line.slice(0,-1);t.write('\b \b')}else if(c>=' '&&c<='~'){line+=c;t.write(c)}}})
return()=>{resize.disconnect();t.dispose()}},[i])
return <div ref={ref} style={{height:300}}/>}
function Playground({i,d,update}){
const [k,K]=state(0),[msg,F]=state(''),[file,source,desc]=snippets[k],v=d['file'+k]??''
return <><section><div className="between"><h2>Command sandbox</h2><a target="_blank" rel="noreferrer" href={linux}>Launch real Alpine Linux ↗</a></div><p>Below is a scripted terminal. The external JSLinux console runs a separate virtual machine for shell practice. Do not enter credentials there.</p><div className="terminal"><Shell i={i}/></div></section><section><h2>Configuration editor</h2><div className="wrap">{snippets.map(([f],j)=><button className={k===j?'on':''} key={f} onClick={()=>{K(j);F('')}}>{f}</button>)}</div><p>{desc}</p><React.Suspense fallback={<p>Loading editor…</p>}><Monaco value={v} change={value=>{update({['file'+k]:value});F('')}}/></React.Suspense><div className="wrap"><button className="primary" onClick={()=>F(v.trim()===source?'Exact sample match.':'Your draft differs from the sample. Compare below. This is a text comparison only.')}>Compare</button><button onClick={()=>saveText(v,file)}>Download</button></div><p>{msg}</p><details><summary>Show sample</summary><pre>{source}</pre></details></section></>}
function Projects({d,update,touch,go}){
let k=d.plan||0,n=d.release||0,row=project[n],brief=plans[k-1]
const [msg,F]=state(''),[ok,O]=state(false)
function advance(){F('');O(false)}
return <><select className="mb-4" value={k} onChange={e=>{update({plan:+e.target.value});advance()}}><option value={0}>Checkout release simulation</option>{plans.map((a,j)=><option value={j+1} key={j}>{a[0]}</option>)}</select>
{brief?<section><h2>{brief[0]}</h2><p>{brief[1]}</p>{brief[2].map(j=><button className="listrow" key={j} onClick={()=>go(3,j)}>{names[j]} · {d['lab'+j]||0}/5 <ArrowRight/></button>)}<h3>Incident drill</h3><p>{brief[3]}</p><textarea placeholder="Write your deployment, rollback and verification plan." value={d['brief'+k]||''} onChange={e=>update({['brief'+k]:e.target.value})}/></section>:<section><small>CHECKOUT RELEASE · {n}/11</small><progress value={n} max={11}/>{row?<><h2>{row[1]}</h2><p>{row[2]}</p>{[0,1].map(j=><button key={j} className="listrow" onClick={()=>{let right=[0,1,0,0,1,0,0,1,0,0,1][n]===j;O(right);F(right?String(row[5]):'Reconsider the failure risk. Check the scope, evidence and rollback path before proceeding.')}}>{row[j+3]}</button>)}<p>{msg}</p>{ok&&<button className="primary" onClick={()=>{touch({release:n+1});advance()}}>Continue</button>}</>:<><h2>Service recovered</h2><button onClick={()=>touch({release:0})}>Retry</button></>}<h3>Release timeline</h3>{project.slice(0,n).map(r=><p key={r[1]}>{r[1]} · {r[5]}</p>)}</section>}</>}
function Test({d,touch}){
const [quiz,B]=state<any[]>([]),[answers,A]=state<number[]>([]),[end,T]=state(0),[now,N]=state(Date.now())
function begin(retry?:any[]){let items=retry||[...path].sort(()=>Math.random()-.5).slice(0,10).map(j=>{let k=Math.floor(Math.random()*10),o=[k,(k+1)%10,(k+3)%10,(k+7)%10].sort(()=>Math.random()-.5);return [j,k,o]});B(items);A([]);N(Date.now());T(Date.now()+items.length*60000)}
const wrong=quiz.filter(([j,k,o],h)=>o[answers[h]]!==k)
function finish(){touch({score:d.activeRetry?d.score:quiz.length-wrong.length,activeRetry:false});T(0)}
effect(()=>{if(!end)return;let id=setInterval(()=>{N(Date.now());if(Date.now()>=end)finish()},500);return()=>clearInterval(id)},[end,answers])
return <section>{!end?<div className="wrap"><button className="primary" onClick={()=>{touch({activeRetry:false});begin()}}>Start 10-minute test</button>{!!quiz.length&&<><h3>Score {quiz.length-wrong.length}/{quiz.length}</h3>{!!wrong.length&&<button onClick={()=>{touch({activeRetry:true});begin(wrong)}}>Retry missed questions</button>}</>}</div>:<div className="between"><b>{Math.max(0,Math.ceil((end-now)/1000))} seconds left</b><button onClick={finish}>Submit test</button></div>}
{quiz.map(([j,k,o],h)=><div className="test" key={h}><h3>{h+1}. {question(j,k)[0]}</h3>{o.map((id,z)=><button disabled={!end} className={'listrow '+(answers[h]===z?'on':'')} key={id} onClick={()=>{let a=answers.slice();a[h]=z;A(a)}}>{!end&&id===k?'✓ ':''}{topics[j][id][1]}</button>)}{!end&&<p>{question(j,k)[1]}</p>}</div>)}</section>}
function Coach({i,d,update}){
const [out,F]=state(''),[val,V]=state(d.coach===1?d['draft'+i+'-'+(d['question'+i]||0)]||'':''),[busy,B]=state(false),mode=d.coach||0,n=d['question'+i]||0,q=question(i,n)
const context=[study[i][0],q.join(' '),study[i].slice(3).join(' ')][mode]
async function ask(){let model:any;B(true);try{let LM=(window as any).LanguageModel;if(!LM||await LM.availability()==='unavailable')throw Error()
model=await LM.create({initialPrompts:[{role:'system',content:'You are a DevOps coach. Give short, practical guidance. For interview answers give strengths, missing details and a follow-up. Do not request credentials.'}]});F(await model.prompt(names[i]+' '+['Tutor','Mock interview feedback','Incident triage'][mode]+' Context: '+context+' Learner: '+val))}catch{F('On-device AI is unavailable in this browser. Use the course reference below for self-review.')}finally{model?.destroy();B(false)}}
return <section><div className="wrap">{['Tutor','Mock interview','Troubleshooting'].map((v,k)=><button disabled={busy} className={mode===k?'on':''} key={v} onClick={()=>{F('');V('');update({coach:k})}}>{v}</button>)}</div><h2>{mode===1?q[0]:mode===2?study[i][3]:'Ask about '+names[i]}</h2><textarea placeholder="Ask a question or enter a practice answer. Leave out credentials." value={val} onChange={e=>V(e.target.value)}/><p>Uses your browser’s LanguageModel API when available. First use may download a local model. Review answers before applying changes.</p><button className="primary" disabled={!val.trim()||busy} onClick={ask}>{busy?'Loading local model…':'Ask device AI'}</button><p style={{whiteSpace:'pre-wrap'}}>{out}</p><details><summary>Course reference · no AI needed</summary><p>{context}</p><p>{study[i][12]}</p></details></section>}
createRoot(document.getElementById('root')!).render(<App/>)
