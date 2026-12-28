import {twinHost,scope} from './dom.js'
import {productionBuffer} from './buffers.js'
const $=id=>scope.getElementById(id)
const pct=(n,g)=>g?(n/g).toLocaleString('pt-BR',{style:'percent',maximumFractionDigits:2}):'—'
const note='Buffer real = produção acima da meta. O saldo para amanhã é o saldo inicial mais a produção, menos o consumo. Percentuais sobre a meta de cada produto. Os controles QC ainda não têm tempo medido.'
function snapshot(sim,day,summary){
 const line=Object.values(summary.opening).reduce((a,b)=>a+b,0)
 const title='Fechamento do dia '+day
 const context='P400-8   /   Gêmeo Digital   /   08:00 a 17:54   /   '+sim.total/60+' min úteis   /   '+(sim.policy?.protectionMinutes==null?'Simulação':'Proteção '+sim.policy.protectionMinutes+' min')
 const metrics=[['Meta de drivers',sim.goal],['Drivers prontos',sim.forecast.finished],['Tampas em processo',summary.support.pending],['Em processo na linha',line]]
 const records=summary.transfers.map(r=>{
  const {real}=productionBuffer(r.made,r.goal,r.ideal)
  return {...r,real,delta:r.ideal==null?null:r.balance-r.ideal}
 })
 return {title,context,metrics,records,name:'EAP-P400-8-dia-'+day+'-fechamento'}
}
async function pdf(data){
 const {closingPdf:reportPdf}=await twinHost.loadFeature('reports')
 const styles={0:{cellWidth:49,fontStyle:'bold'},1:{cellWidth:34}}
 for(let i=2;i<10;i++)styles[i]={halign:'right',cellWidth:[16,18,23,20,27,26,26,32][i-2]}
 styles[6].fontStyle='bold'
 styles[6].textColor='#166452'
 const section={title:'Saldos por operação',styles,note,
 head:['Origem e equipe','Destino','Meta','Inicial','Produção','Usadas','Transferir','Ideal','Real','Saldo vs. ideal'],
 rows:data.records.map(r=>[
  [r.origin,r.team].filter(Boolean).join('\n'),[r.to,r.via].filter(Boolean).join('\n'),r.goal,r.before,r.made,r.used,
  r.balance+'\n'+pct(r.balance,r.goal),r.ideal??'—',r.real+'\n'+pct(r.real,r.goal),r.delta==null?'—':r.delta>0?'+'+r.delta:r.delta
 ])}
 return reportPdf({...data,sections:[section]}).output('blob')
}
async function excel(data){
 const {default:ExcelJS}=await twinHost.loadFeature('excel')
 const book=new ExcelJS.Workbook()
 book.creator='EAP · Capacidade Produtiva'
 const s=book.addWorksheet('Fechamento',{views:[{state:'frozen',ySplit:6,xSplit:1,showGridLines:false}],pageSetup:{orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'6:6'}})
 const headers=['Origem','Equipe','Destino','Etapa intermediária','Meta','Inicial','Produção','Usadas','Transferir','% da meta','Buffer ideal','Buffer real','% real','Saldo vs. ideal']
 s.columns=[19,31,18,22,11,11,14,12,14,14,15,15,13,18].map(width=>({width}))
 function paint(cell,bg,fg,bold=false,size=11){
  cell.font={name:'Calibri',size,bold,color:{argb:'FF'+fg}}
  cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+bg}}
  cell.alignment={vertical:'middle',horizontal:cell.col<=4?'left':'right',wrapText:true,indent:1}
 }
 function band(n,value,bg,fg,h,size){
  s.mergeCells(n,1,n,14)
  const c=s.getCell(n,1);c.value=value;paint(c,bg,fg,true,size);s.getRow(n).height=h
 }
 band(1,'EAP   /   ESTRANHO AUDIO PARTS     •     '+data.title,'203548','FFFFFF',30,16)
 band(2,data.context+'     •     '+new Date().toLocaleString('pt-BR'),'EFF4F7','203548',23,11)
 band(4,data.metrics.map(([label,n])=>label+'   '+n).join('          '),'E4F4EE','166452',28,12)
 const header=s.getRow(6);header.values=headers;header.height=34
 header.eachCell(c=>paint(c,'203548','FFFFFF',true))
 data.records.forEach((r,i)=>{
  const n=7+i
  const formula=(formula,result)=>({formula,result})
  const row=s.getRow(n)
  row.values=[r.origin,r.team,r.to,r.via,r.goal,r.before,r.made,r.used,formula('F'+n+'+G'+n+'-H'+n,r.balance),r.goal?formula('I'+n+'/E'+n,r.balance/r.goal):null,r.ideal,formula('MAX(0,G'+n+'-E'+n+')',r.real),r.goal?formula('L'+n+'/E'+n,r.real/r.goal):null,r.delta==null?null:formula('I'+n+'-K'+n,r.delta)]
  row.height=Math.max(32,16*Math.ceil(Math.max(r.team.length/22,r.origin.length/13,r.to.length/13)))
  row.eachCell({includeEmpty:true},(c,k)=>{
   paint(c,k===9?'E4F4EE':i%2?'EFF4F7':'FFFFFF',k===9?'166452':'203548',k===9||k===1)
   if(k===10||k===13)c.numFmt='0.00%'
  })
 })
 s.autoFilter='A6:N'+(6+data.records.length)
 band(8+data.records.length,note,'EFF4F7','40536A',40,10)
 return new Blob([await book.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
export function bindExports(sim,day,summary){
 const data=snapshot(sim,day,summary)
 $('exportStatus').textContent=''
 for(const [id,render,ext] of [['closingPdf',pdf,'pdf'],['closingExcel',excel,'xlsx']]){
  const btn=$(id)
  btn.onclick=async()=>{
   btn.disabled=true; $('exportStatus').textContent='Gerando arquivo…'
   try{
    const blob=await render(data)
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob);a.download=data.name+'.'+ext;a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    $('exportStatus').textContent=''
   }catch(e){console.error(e);$('exportStatus').textContent='Falha ao exportar '+ext}
   finally{btn.disabled=false}
  }
 }
}
