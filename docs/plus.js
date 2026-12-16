const el=id=>document.getElementById(id),tell=(id,t)=>el(id).textContent=t
const directory={'microsoft.com':'https://careers.microsoft.com/','apple.com':'https://www.apple.com/careers/us/','ibm.com':'https://www.ibm.com/careers'}
function domain(input){
 const raw=input.trim()
 if(!/^(?:https?:\/\/)?[a-z0-9.-]+(?:\/[^\s]*)?$/i.test(raw))return null
 try{
 const host=new URL(/^https?:/i.test(raw)?raw:'https://'+raw).hostname
 const parsed=tldts.parse(host,{allowPrivateDomains:true})
 if(!parsed.domain||(!parsed.isIcann&&!parsed.isPrivate)||host.includes('xn--')||host.split('.').some(s=>!s||s.startsWith('-')||s.endsWith('-')))return null
 return parsed.domain
 }catch{return null}
}
function resetMatch(){tell('match','Compare again after changing details.')}
el('compare').oninput=resetMatch
el('firm').onchange=()=>{
 const d=el('firm').value;el('official').value=d;el('official').readOnly=!!d
 const link=document.createElement('a');link.href=directory[d]||'';link.target='_blank';link.rel='noopener';link.textContent='Open official careers page ↗'
 el('careers').replaceChildren(...(d?[link]:[]));resetMatch()
}
el('extract').onclick=()=>{
 const emails=[...new Set(msg.value.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/ig)||[])]
 el('sender').value=emails.length===1?emails[0]:''
 tell('match',emails.length===1?'Confirm this is the sender’s address before comparing.':emails.length?'Multiple addresses found. Enter the sender manually.':'No email found. Enter the recruiter’s address.')
}
el('compare').onsubmit=e=>{
 e.preventDefault()
 const a=domain(el('official').value),b=domain(el('sender').value.split('@')[1])
 tell('match',!a||!b?'Unable to compare. Use complete, standard website and email domains.':
 a!==b?'Different domains · '+b+' versus '+a+'. This may be an agency or impersonation. Confirm directly with the employer before replying.':
 ['gmail.com','outlook.com','yahoo.com','hotmail.com','icloud.com','proton.me'].includes(a)?'Shared email provider. This cannot establish company affiliation.':
 'Same registered domain · '+a+'. Sender addresses can be spoofed. Verify the specific opening and person independently.')
}
const labels=[...rules.map(x=>x[1]),...groups.slice(0,4).map(x=>x[0])]
let profile={},session=[]
const dateAt=n=>new Date(Date.now()-n*86400000).toISOString().slice(0,10)
const demo=[[],[0,4],[2,1],[3],[],[7],[5],[4],[],[8],[6,2],[]].map((v,i)=>[dateAt(i*2),v])
function visibleRows(){
 const days=Number(el('days').value)
 return ({session,saved:profile.rows||[],demo}[el('scope').value]).filter(([d])=>!days||d>=dateAt(days-1))
}
function draw(){
 const rows=visibleRows(),n=rows.length,f=rows.filter(r=>r[1].length).length
 const counts=labels.map((l,i)=>[l,rows.filter(r=>r[1].includes(i)).length]).sort((a,b)=>b[1]-a[1])
 el('chart').innerHTML='<div class="metrics"><div>Checks<b>'+n+'</b></div><div>Flagged<b>'+f+'</b></div><div>Flagged share<b>'+(n?Math.round(f*100/n)+'%':'—')+'</b></div>'+(n?counts.map(([l,c])=>'<div class="bar">'+l+'<span><i style="width:'+100*c/n+'%"></i></span>'+c+'</div>').join(''):'No checks in this view. Run a check or choose fictional example data.')
 el('csv').disabled=!n;el('clearStats').hidden=el('scope').value!=='session'
}
el('clearStats').onclick=()=>{session=[];draw()}
el('days').onchange=el('scope').onchange=draw
el('csv').onclick=()=>{
 const rows=[['Source','UTC date','Flagged',...labels],...visibleRows().map(([d,v])=>[el('scope').value,d,v.length?'Yes':'No',...labels.map((_,i)=>+v.includes(i))])]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));a.download='OfferCheck-'+el('scope').value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function track(hits,ml){
 const tags=[...new Set([...hits,...ml].map(x=>labels.indexOf(x[1])).values())].filter(i=>i>=0)
 session.unshift([dateAt(0),tags]);el('scope').value='session';draw()
}
el('clearBtn').addEventListener('click',()=>{el('sender').value='';resetMatch()})
draw()
