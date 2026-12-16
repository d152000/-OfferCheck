const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const s=fs.readFileSync('../docs/index.html','utf8')
const {review,predict}=new Function(s.slice(s.indexOf('const rules='),s.indexOf('msg.oninput='))+s.slice(s.indexOf('const groups='),s.indexOf("document.querySelector('#check')"))+';return {review,predict}')()
const items=JSON.parse(fs.readFileSync('messages.json'))
if(items.length!==500||new Set(items.map(x=>x.text)).size!==500)throw Error('Expected 500 unique cases')
let results=items.map(x=>{
 const t=x.text.replace(/\s+/g,' '),rules=review(t).length>0,model=predict(t).length>0
 return {...x,rules,model,combined:rules||model}
})
const csv=rows=>[Object.keys(rows[0]).join(','),...rows.map(x=>Object.values(x).map(v=>JSON.stringify(v)).join(','))].join('\n')
fs.writeFileSync('predictions.csv',csv(results))
const scores=[]
for(let k of ['rules','model','combined']){
 const count=(a,b)=>results.filter(x=>x.flag===a&&x[k]===b).length
 let tp=count(true,true),fn=count(true,false),fp=count(false,true),tn=count(false,false)
 scores.push({method:k,tp,fn,fp,tn,accuracy:(tp+tn)/500,precision:tp/(tp+fp),recall:tp/(tp+fn)})
}
console.table(scores);fs.writeFileSync('scores.csv',csv(scores))
