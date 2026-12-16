const pick=document.getElementById('file'),zone=document.getElementById('drop'),note=document.getElementById('status')
let busy=false
const initial=note.textContent
document.querySelector('#choose').onclick=()=>pick.click()
pick.onchange=()=>{const f=pick.files[0];pick.value='';if(f)readFile(f)}
zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
zone.ondragleave=()=>zone.classList.remove('over')
zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');if(e.dataTransfer.files.length)readFile(e.dataTransfer.files[0])}
document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=async()=>{
try{const name='demo.'+b.dataset.demo,r=await fetch(name);if(!r.ok)throw Error();readFile(new File([await r.blob()],name),true)}catch{note.textContent='Example unavailable. Choose a file instead.'}})
document.querySelectorAll('.samples button,#clearBtn').forEach(b=>b.addEventListener('click',()=>note.textContent=initial))
async function readFile(f,demo=false){
if(busy)return
if(!/\.(pdf|png|jpe?g|webp)$/i.test(f.name)||!f.size||f.size>10000000){note.textContent='Choose a nonempty PDF, PNG, JPG or WebP up to 10 MB.';return}
if(msg.value.trim()&&!confirm('Replace the current text if this file is readable?'))return
busy=true
document.querySelectorAll('button').forEach(b=>b.disabled=true)
msg.readOnly=true
msg.oninput()
let worker,task,bitmap,pages=[],label='',scans=0
const base=new URL('lib/',location.href).href
async function scan(canvas){
scans++
note.textContent=label+' Loading English text recognition…'
worker??=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',workerBlobURL:false,corePath:base+'tesseract-core-lstm.wasm.js',langPath:base,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')note.textContent=label+' Reading text · '+Math.round(100*m.progress)+'%'}})
return (await worker.recognize(canvas)).data.text.trim()
}
try{
note.textContent='Opening file…'
if(/\.pdf$/i.test(f.name)){
const pdf=await import('./lib/pdf.min.mjs')
pdf.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs'
task=pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,disableAutoFetch:true})
const doc=await task.promise
if(doc.numPages>10){note.textContent='Choose a PDF with 10 pages or fewer.';return}
for(let i=1;i<=doc.numPages;i++){
label='Page '+i+' of '+doc.numPages+'.'
note.textContent=label
const page=await doc.getPage(i)
let t=(await page.getTextContent()).items.map(item=>(item.str||'')+(item.hasEOL?'\n':' ')).join('').trim()
if(t.length<55){
const v=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(3,2600/Math.max(v.width,v.height))})
const c=document.createElement('canvas');c.width=viewport.width;c.height=viewport.height
await page.render({canvasContext:c.getContext('2d'),viewport}).promise
const recognized=await scan(c)
if(recognized.length>t.length+8||!t)t=recognized
}
pages.push(t);page.cleanup()
}
}else{
bitmap=await createImageBitmap(f)
const c=document.createElement('canvas'),scale=Math.min(2,2600/Math.max(bitmap.width,bitmap.height))
c.width=bitmap.width*scale;c.height=bitmap.height*scale
const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height)
pages.push(await scan(c))
}
const text=pages.join('\n\n').trim()
if(!text){note.textContent='No readable text. Try a sharper screenshot or paste the message.';return}
msg.value=text;msg.oninput()
note.textContent=(demo?'Fictional example · ':'')+pages.length+' page(s) · '+scans+' OCR pass(es). '+(pages.some(t=>!t)?'Some pages were unreadable. ':'')+'Check for missing text, correct errors, then select Check message.'
}catch(err){note.textContent=err.name==='PasswordException'?'Password-protected PDF. Use an unlocked copy.':'Could not read this file. Try a clear screenshot or paste the text.'}
finally{busy=false;msg.readOnly=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);bitmap?.close();worker?.terminate();task?.destroy()}
}
