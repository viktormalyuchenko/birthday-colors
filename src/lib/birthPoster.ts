export const heights = { story:1920, portrait:1350, square:1080, og:630 };
export type Format = keyof typeof heights;
export type Props = { date:string; name:string; hex:string; ink:string; words:string[]; feature:string };

function luminance(hex:string) {
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    .map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
  return 0.2126*r+0.7152*g+0.0722*b;
}

function palette(hex:string) {
  const bg=luminance(hex);
  const light=bg<=0.179;
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const cool=b>r || g>r;
  // Keep the headline saturated where possible. Midtones need a deeper ink.
  function fit(start:string) {
    for(let i=0;i<=100;i++){
      const candidate="#"+[1,3,5].map(j=>{
        const c=parseInt(start.slice(j,j+2),16);
        return Math.round(c+((light?255:0)-c)*i/100).toString(16).padStart(2,"0");
      }).join("");
      const l=luminance(candidate);
      if((Math.max(bg,l)+0.05)/(Math.min(bg,l)+0.05)>=4.5) return candidate;
    }
    return light?"#ffffff":"#000000";
  }
  return {
    accent:fit(light?(cool?"#EDFA61":"#9AF5F1"):cool?"#872255":g>b+55?"#6532C6":"#A52055"),
    ink:fit(light?"#FFF6DE":"#20172F")
  };
}

export function paint(ctx:CanvasRenderingContext2D,p:Omit<Props,"ink">,format:Format,fonts="Inter, Arial, sans-serif") {
  const story=format==="story";
  const square=format==="square";
  const h=heights[format];
  const {ink,accent}=palette(p.hex);
  const paper="#FFF9EE", dark="#1D1925";
  ctx.textBaseline="middle";
  ctx.textAlign="left";
  ctx.fillStyle=p.hex;
  ctx.fillRect(0,0,ctx.canvas.width,h);
  const glow=ctx.createRadialGradient(970,0,0,970,0,340);
  glow.addColorStop(0,accent+"32");
  glow.addColorStop(1,accent+"00");
  ctx.fillStyle=glow;
  ctx.fillRect(0,0,ctx.canvas.width,720);
  function box(x:number,y:number,w:number,h:number,r:number,color:string){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fill();
  }
  function font(size:number,weight=800){
    ctx.font=weight+" "+size+"px "+fonts;
  }
  function label(text:string,x:number,y:number,size:number,width:number,color:string,weight=800){
    font(size,weight);
    ctx.fillStyle=color;
    ctx.fillText(text,x,y,width);
  }
  function block(text:string,y:number,size:number,height:number,x:number,color:string,weight=900){
    const width=1080-2*x;
    let lines:string[];
    do {
      font(size,weight);
      lines=[""];
      for(const word of text.replaceAll("-","- ").split(" ")){
        const i=lines.length-1;
        const test=(lines[i]+(lines[i].endsWith("-")?"":" ")+word).trim();
        if(lines[i] && ctx.measureText(test).width>width) lines.push(word);
        else lines[i]=test;
      }
      if(lines.length*size*1.1<=height && lines.every(l=>ctx.measureText(l).width<=width)) break;
      size-=2;
    } while(size>36);
    lines.forEach((l,i)=>label(l,x,y+(i-(lines.length-1)/2)*size*1.1,size,width,color,weight));
  }
  if(format==="og"){
    label("ЦВЕТ РОЖДЕНИЯ",64,86,39,660,ink,900);
    box(776,44,360,84,42,ink);
    ctx.textAlign="center";
    label(p.date,956,86,37,315,p.hex);
    ctx.textAlign="left";
    ctx.save();
    ctx.translate(60,0);
    block(p.name,299,166,272,6,accent);
    ctx.restore();
    box(64,471,350,102,38,paper);
    label(p.hex,104,522,48,270,dark);
    box(438,471,698,102,38,ink);
    label("colorstrology.ru",484,522,51,606,p.hex,900);
    return;
  }
  const top=story?126: square?75:90;
  label("Colorstrology",70,top,38,544,ink);
  box(650,top-42,360,84,42,ink);
  ctx.textAlign="center";
  label(p.date,830,top,37,315,p.hex);
  ctx.textAlign="left";
  label("МОЙ ЦВЕТ РОЖДЕНИЯ",70,story?391:square?169:214,story?46:40,940,ink,900);
  block(p.name,story?620:square?302:389,story?202:square?146:176,story?346:square?193:270,70,accent);
  label(p.hex,70,story?853:square?435:571,story?53:44,940,ink);
  let x=70,y=story?989:square?512:668;
  if(!story){
    ctx.save();
    font(37,700);
    const total=p.words.reduce((sum,w)=>sum+ctx.measureText(w).width+76,0);
    const scale=Math.min(square?0.8:1,940/total);
    ctx.translate(70,y);
    ctx.scale(scale,scale);
    ctx.translate(-70,-y);
  }
  for(const [i,word] of p.words.entries()){
    font(37,700);
    const w=Math.min(932,ctx.measureText(word).width+58);
    if(story && x+w>1012){x=70;y+=116;}
    ctx.save();
    ctx.translate(x+w/2,y);
    ctx.rotate(i%2?0.045:-0.045);
    box(-w/2,-44,w,88,35,paper);
    ctx.textAlign="center";
    label(word,0,1,37,w-54,dark,700);
    ctx.restore();
    x+=w+18;
  }
  if(!story) ctx.restore();
  const panel=story?1354:square?588:792;
  const footer=story?1670:square?866:1098;
  box(70,panel,940,248,42,"#FFFFFF");
  label("ХАРАКТЕР ЦВЕТА",109,panel+57,29,860,"#655C76");
  block(p.feature,panel+157,46,152,109,dark,700);
  box(70,footer,940,175,42,ink);
  label("Узнай свой цвет по дате рождения",110,footer+55,34,860,p.hex,500);
  label("colorstrology.ru",110,footer+120,59,860,p.hex,900);
}
