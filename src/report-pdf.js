import {jsPDF} from 'jspdf';
import {autoTable} from 'jspdf-autotable';

const clean=value=>String(value??'').replace(/−/g,'-').replace(/→/g,' > ').replace(/\u00a0/g,' ');
export function reportPdf({title,context,sections}){
  const pdf=new jsPDF({orientation:sections.some(s=>s.head.length>5)?'landscape':'portrait',unit:'mm',format:'a4',compress:true});
  const w=pdf.internal.pageSize.getWidth(),h=pdf.internal.pageSize.getHeight(),m=13;
  const ink='#172334',muted='#40536a',accent='#256656';
  pdf.setProperties({title,author:'EAP'});
  const text=(value,x,y,size,bold=false,color=ink,align='left')=>{
    pdf.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(color);
    pdf.text(clean(value),x,y,{align});
  };
  const stamp=new Date().toLocaleString('pt-BR');
  let y=30;
  for(const section of sections){
    pdf.setFont('helvetica','bold').setFontSize(12);
    const lines=pdf.splitTextToSize(clean(section.title),w-2*m);
    if(y+lines.length*5+34>h-16){pdf.addPage();y=30;}
    for(const line of lines){text(line,m,y,12,true);y+=5;}
    const bars=section.bars, max=bars?Math.max(1,...bars.flat()):1;
    autoTable(pdf,{
      startY:y,margin:{left:m,right:m,top:29,bottom:17},theme:'striped',
      head:[section.head.map(clean)],body:section.rows.length?section.rows.map(row=>row.map(clean)):
        [[{content:'Nenhum registro para os filtros aplicados.',colSpan:section.head.length}]],
      styles:{font:'helvetica',fontSize:10,textColor:ink,cellPadding:2.4,overflow:'linebreak',valign:'middle'},
      headStyles:{fillColor:[32,53,72],textColor:255},alternateRowStyles:{fillColor:[239,244,247]},
      rowPageBreak:'avoid',showHead:'everyPage',horizontalPageBreak:section.head.length>10,horizontalPageBreakRepeat:0,
      horizontalPageBreakBehaviour:'immediately',
      columnStyles:bars?{3:{cellWidth:64,minCellHeight:14}}:section.head[3]==="Saldo de estoque"?{0:{cellWidth:32},2:{cellWidth:40},3:{cellWidth:40},4:{cellWidth:42},5:{cellWidth:46}}:{},
      didDrawCell:({section:area,column,row,cell})=>{
        if(!bars||area!=='body'||column.index!==3)return;
        bars[row.index].forEach((value,i)=>{
          if(value>0)pdf.setFillColor(i?'#64758e':accent).rect(cell.x+2,cell.y+cell.height/2-4+i*5,60*value/max,3,'F');
        });
      }
    });
    y=pdf.lastAutoTable.finalY+10;
  }
  const pages=pdf.getNumberOfPages();
  for(let page=1;page<=pages;page++){
    pdf.setPage(page);
    text('EAP   /   ESTRANHO AUDIO PARTS',m,10,9,true,accent);
    text(stamp,w-m,10,9,false,muted,'right');
    text(title,m,18,16,true);
    text(context,m,23.5,10,false,muted);
    pdf.setDrawColor('#bdcbd5').line(m,h-13,w-m,h-13);
    text('EAP   /   Capacidade Produtiva',m,h-8,9,false,muted);
    text(page+' / '+pages,w-m,h-8,9,true,ink,'right');
  }
  return pdf;
}
