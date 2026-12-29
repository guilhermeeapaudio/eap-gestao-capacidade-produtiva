import {jsPDF} from 'jspdf';
import {autoTable} from 'jspdf-autotable';

const clean=value=>String(value??'').replace(/−/g,'-').replace(/→/g,' > ').replace(/\u00a0/g,' ');
// Keep the original JPEG stream. Mask white in the PDF, then clip only its blank margins.
function reportMark(pdf,logo,x,y){
  const jpeg=pdf.processJPEG;
  pdf.processJPEG=function(...args){return {...jpeg.apply(this,args),transparency:[255,255,255]};};
  try{
    pdf.saveGraphicsState();
    pdf.rect(x,y,25,11,null).clip().discardPath();
    pdf.addImage(logo,'JPEG',x-5.5,y-12.5,36,36,'eap-original');
    pdf.restoreGraphicsState();
  }finally{pdf.processJPEG=jpeg;}
}

export function reportPdf({title,context,sections,metrics},logo=__EAP_REPORT_IMAGE__){
  const pdf=new jsPDF({orientation:sections.some(s=>s.head.length>5)?'landscape':'portrait',unit:'mm',format:'a4',compress:true});
  const w=pdf.internal.pageSize.getWidth(),h=pdf.internal.pageSize.getHeight(),m=13;
  const ink='#172334',muted='#40536a',accent='#256656';
  pdf.setProperties({title,author:'EAP'});
  const text=(value,x,y,size,bold=false,color=ink,align='left')=>{
    pdf.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(color);
    pdf.text(clean(value),x,y,{align});
  };
  const stamp=new Date().toLocaleString('pt-BR');
  let y=32;
  if(metrics){
    const width=(w-2*m-12)/4
    metrics.forEach(([label,value],i)=>{
      const x=m+i*(width+4)
      pdf.setFillColor(i===3?'#e4f4ee':'#eff4f7').roundedRect(x,27,width,17,2.6,2.6,'F')
      text(label,x+4,33,9,true,muted)
      text(value,x+4,41,15,true,i===3?accent:ink)
    })
    y=51
  }
  for(const section of sections){
    pdf.setFont('helvetica','bold').setFontSize(12);
    const lines=pdf.splitTextToSize(clean(section.title),w-2*m-4);
    if(y+lines.length*5+34>h-16){pdf.addPage();y=30;}
    pdf.setFillColor(accent).roundedRect(m,y-3.6,1.2,4.2,.6,.6,'F');
    for(const line of lines){text(line,m+3.5,y,12,true);y+=5;}
    let top;
    const bars=section.bars, max=bars?Math.max(1,...bars.flat()):1;
    autoTable(pdf,{
      startY:y,margin:{left:m,right:m,top:29,bottom:17},theme:'striped',
      head:[section.head.map(clean)],body:section.rows.length?section.rows.map(row=>row.map(clean)):
        [[{content:'Nenhum registro para os filtros aplicados.',colSpan:section.head.length}]],
      styles:{font:'helvetica',fontSize:9.3,textColor:ink,cellPadding:{top:.82,bottom:.82,left:1.8,right:1.8},overflow:'linebreak',valign:'middle',halign:'center'},
      willDrawPage:({cursor})=>{top=cursor.y;},
      willDrawCell:({section:area,cell})=>{
        if(area!=='head'||Math.abs(cell.x-m)>.01)return;
        pdf.setFillColor(32,53,72).roundedRect(m,cell.y,w-2*m,cell.height,2.2,2.2,'F');
        pdf.setFillColor(32,53,72).rect(m,cell.y+cell.height-2.3,w-2*m,2.3,'F');
      },
      didDrawPage:({cursor})=>{
        pdf.setDrawColor('#d2dce3').setLineWidth(.22).roundedRect(m,top,w-2*m,cursor.y-top+1.9,2.2,2.2,'S');
      },
      headStyles:{fillColor:false,textColor:255,cellPadding:2},alternateRowStyles:{fillColor:[239,244,247]},
      rowPageBreak:'avoid',showHead:'everyPage',horizontalPageBreak:section.head.length>10,horizontalPageBreakRepeat:0,
      horizontalPageBreakBehaviour:'immediately',
      columnStyles:section.styles??(bars?{3:{cellWidth:64,minCellHeight:14}}:section.head[3]==="Saldo de estoque"?{0:{cellWidth:32},2:{cellWidth:40},3:{cellWidth:40},4:{cellWidth:42},5:{cellWidth:46}}:{}),
      didDrawCell:({section:area,column,row,cell})=>{
        if(!bars||area!=='body'||column.index!==3)return;
        bars[row.index].forEach((value,i)=>{
          if(value>0)pdf.setFillColor(i?'#64758e':accent).rect(cell.x+2,cell.y+cell.height/2-4+i*5,60*value/max,3,'F');
        });
      }
    });
    y=pdf.lastAutoTable.finalY+9;
    if(section.note){
      pdf.setFont('helvetica','normal').setFontSize(9);const lines=pdf.splitTextToSize(section.note,w-2*m-3)
      if(y+lines.length*4>h-14){pdf.addPage();y=32}
      for(const l of lines){text(l,m+1,y,9,false,muted);y+=4}
    }
  }
  const pages=pdf.getNumberOfPages();
  for(let page=1;page<=pages;page++){
    pdf.setPage(page);
    reportMark(pdf,logo,m,9);
    pdf.setDrawColor('#ccd6dd').setLineWidth(.3).line(m+29,8,m+29,21);
    text('ESTRANHO AUDIO PARTS',m+34,10,9,true,accent);
    text(stamp,w-m,10,9,false,muted,'right');
    text(title,m+34,16.5,16,true);
    text(context,m+34,22,10,false,muted);
    pdf.setDrawColor('#bdcbd5').line(m,h-13,w-m,h-13);
    text('EAP   /   Capacidade Produtiva',m,h-8,9,false,muted);
    pdf.setFillColor('#eef3f6').roundedRect(w-m-25,h-11.5,25,6,3,3,'F');
    text(page+' / '+pages,w-m-12.5,h-7.4,9,true,ink,'center');
  }
  return pdf;
}
