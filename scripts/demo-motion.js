// Animated walkthrough of Hintily's own dashboard and live answer panel.
// The account, resume context and interview question are synthetic demo data.
export const DURATION = 13.5
export async function createRenderer(canvas) {
  const W=1280,H=720,SCALE=2, main=canvas.getContext("2d")
  canvas.width=W*SCALE;canvas.height=H*SCALE
  main.setTransform(SCALE,0,0,SCALE,0,0)
  const backdrop=document.createElement("canvas");backdrop.width=W*SCALE;backdrop.height=H*SCALE
  const dashboard=backdrop.getContext("2d")
  dashboard.setTransform(SCALE,0,0,SCALE,0,0)
  let ctx=main
  const logo=new Image();logo.src="/assets/logo.png";await logo.decode();await document.fonts.load('650 26px Inter')
  const C={brand:"#5140e8",ink:"#19192e",muted:"#74768b",border:"#e1e2ed",panel:"#ffffff",back:"#f6f6fb",purple:"#eeeaff",dark:"#151621",darkBorder:"#3b3a51",darkCard:"#242432",light:"#f6f6fd",soft:"#a5a8be",green:"#79dfb7",greenBg:"#21443a"}
  const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>{const x=clamp(n);return x*x*(3-2*x)}
  function box(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=1.4;ctx.strokeStyle=stroke;ctx.stroke()}}
  function text(value,x,y,size=18,color=C.ink,weight=500,align="left"){ctx.font=`${weight} ${size}px Inter, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(value,x,y)}
  function dot(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
  function pill(x,y,label,fill,color,size=14){ctx.font=`600 ${size}px Inter, sans-serif`;const w=ctx.measureText(label).width+25;box(x,y,w,28,8,fill);text(label,x+w/2,y+14,size,color,600,"center");return w}
  function line(x1,y1,x2,y2,color=C.border,w=1.2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
  function wrap(value,x,y,max,size=20,lh=29,color=C.light,weight=500,visible=Infinity){ctx.font=`${weight} ${size}px Inter,sans-serif`;const words=value.split(" "),lines=[];let row="";for(const word of words){const next=row?`${row} ${word}`:word;if(ctx.measureText(next).width>max&&row){lines.push(row);row=word}else row=next}if(row)lines.push(row);let remaining=visible;for(const [i,l] of lines.entries()){if(remaining>0)text(l.slice(0,remaining),x,y+i*lh,size,color,weight);remaining-=l.length+1}return lines.length*lh}
  function icon(kind,x,y,color=C.brand){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.lineCap="round";ctx.lineJoin="round";if(kind==="overview"){for(const [a,b] of [[0,0],[9,0],[0,9],[9,9]])box(x+a,y+b,7,7,1,null,color)}else if(kind==="history"){ctx.beginPath();ctx.arc(x+8,y+8,7,0,Math.PI*2);ctx.stroke();line(x+8,y+8,x+8,y+3,color,2);line(x+8,y+8,x+12,y+8,color,2)}else if(kind==="credit"){box(x,y+1,17,13,2,null,color);line(x,y+6,x+17,y+6,color,2)}else if(kind==="clock"){ctx.beginPath();ctx.arc(x+8,y+8,7,0,Math.PI*2);ctx.stroke();line(x+8,y+8,x+8,y+3,color,2);line(x+8,y+8,x+11,y+11,color,2)}}
  function dashboardFrame(active){ctx=dashboard;ctx.fillStyle=C.back;ctx.fillRect(0,0,W,H)
    box(0,0,238,H,0,"#fff");line(238,0,238,H,C.border);ctx.drawImage(logo,24,27,36,36);text("hintily",72,45,28,C.ink,760)
    box(15,96,208,45,9,C.purple);icon("overview",30,110);text("Overview",60,119,17,C.brand,650);icon("history",30,167,C.muted);text("Session history",60,175,17,C.muted,550);icon("credit",30,221,C.muted);text("Plans & credits",60,229,17,C.muted,550)
    box(16,541,205,102,12,"#f3f1ff","#e6e1fa");text("Credit balance",31,562,13,C.muted,600);text(active?"2 credits":"3 credits",31,590,24,C.ink,730);text(active?"60 minutes available":"90 minutes available",31,617,12,C.muted);dot(35,679,15,"#e5e0ff");text("P",35,679,13,C.brand,650,"center");text("Demo account",59,675,14,C.ink,650);text("Illustrative session",59,692,10,C.muted,500)
    text("Overview",272,47,33,C.ink,720);text("Prepare and manage your interview sessions.",272,83,16,C.muted,500);box(1044,29,207,46,10,C.brand);text("+  New session",1147,52,16,"#fff",650,"center")
    const stat=[{label:"Available credits",value:active?"2":"3",sub:"No expiry",icon:"credit"},{label:"Available time",value:active?"60 min":"90 min",sub:"30 minutes per credit",icon:"clock"},{label:"Sessions",value:"3",sub:"1 completed",icon:"history"}]
    stat.forEach((s,i)=>{const x=272+i*328;box(x,112,310,122,12,"#fff",C.border);icon(s.icon,x+17,132);text(s.label,x+45,141,14,C.muted,600);text(s.value,x+18,180,31,C.ink,730);text(s.sub,x+18,213,12,C.muted,500)})
    box(272,256,979,395,13,"#fff",C.border);text("Recent sessions",290,284,20,C.ink,680);text("View history  ›",1232,284,14,C.brand,600,"right");line(290,306,1232,306)
    const items=[{role:"Software Engineer",company:"Example Company",sub:"Today · 30 min · Role-specific resume",tag:active?"Active":"Ready",action:active?"In progress":"Start session"},{role:"Data Analyst",company:"Sample Analytics",sub:"Tomorrow · 30 min · PDF resume",tag:"Ready",action:"Start session"},{role:"Backend Developer",company:"Demo Studio",sub:"Previous session · 30 min",tag:"Completed",action:"View"}]
    for(let i=0;i<items.length;i++){const row=items[i],y=320+i*106;box(290,y+10,44,44,10,"#f0edff");text(i===0?"SE":i===1?"DA":"BD",312,y+32,13,C.brand,700,"center");text(row.role,350,y+19,17,C.ink,650);text(row.company,350,y+40,13,C.muted,500);text(row.sub,350,y+59,12,C.muted,500);pill(815,y+19,row.tag,row.tag==="Active"||row.tag==="Completed"?"#e7f7ee":"#f0edff",row.tag==="Active"||row.tag==="Completed"?"#2a8260":C.brand,12);box(1065,y+16,167,37,8,i===0&&!active?C.brand:"#fff",i===0&&!active?null:C.border);text(row.action,1148,y+34,14,i===0&&!active?"#fff":C.ink,600,"center");if(i<2)line(290,y+92,1232,y+92)}
    ctx=main
  }
  const q="Can you explain how a REST API works?"
  const heading="REST API (Representational State Transfer)"
  const description="A REST API lets applications communicate over HTTP using resources identified by URLs."
  const bullets=["GET retrieves data; POST creates resources.","The server returns a status code and often JSON.","For example, GET /users/42 retrieves one user."]
  return t=>{
    const active=t>=1.0,alpha=ease((t-1.2)/.65),detected=t>=4.0,answering=t>=4.8,complete=t>=9.1
    dashboardFrame(active);ctx.clearRect(0,0,W,H)
    ctx.drawImage(backdrop,0,0,W,H)
    if(alpha){ctx.fillStyle=`rgba(29,24,56,${.10*alpha})`;ctx.fillRect(0,0,W,H)}
    if(t<1.0){const radius=12+t*12;ctx.strokeStyle=`rgba(81,64,232,${1-t})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(1150,354,radius,0,Math.PI*2);ctx.stroke();return}
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(640,360);const scale=.965+.035*alpha;ctx.scale(scale,scale);ctx.translate(-640,-360)
    // A floating toolbar and panel based on the Hintily desktop experience.
    ctx.shadowColor="#0a0a2b45";ctx.shadowBlur=24*SCALE;ctx.shadowOffsetY=10*SCALE;box(318,72,644,57,13,C.dark);ctx.shadowBlur=0;ctx.shadowOffsetY=0
    ctx.drawImage(logo,333,85,30,30);text("Hintily",375,101,19,C.light,700);dot(478,101,4,detected?C.green:"#f5a4ad");text(detected?"Question detected":"Listening",490,101,14,detected?C.green:C.light,600)
    text(`00:${String(Math.floor(t-1)).padStart(2,"0")}`,729,101,15,C.soft,600,"right");box(750,83,125,35,8,"#2d2e42");text("Screenshot",812,100,13,C.light,600,"center");box(884,83,64,35,8,"#b7334f");text("End",916,100,13,"#fff",650,"center")
    ctx.shadowColor="#100c2855";ctx.shadowBlur=32*SCALE;ctx.shadowOffsetY=14*SCALE;box(284,145,712,488,17,C.dark,C.darkBorder);ctx.shadowBlur=0;ctx.shadowOffsetY=0
    box(297,157,117,39,8,"#3a355e");text("Answers",355,177,15,C.light,650,"center");text("Transcript",478,177,15,C.soft,550,"center");text("Settings",586,177,15,C.soft,550,"center");pill(837,163,"Auto-answer on","#30275b","#c7bfff",13);line(284,207,996,207,C.darkBorder)
    box(302,224,676,91,11,"#1e2030",C.darkBorder);dot(324,247,5,detected?C.green:"#ad9fff");text(detected?"QUESTION DETECTED":"LIVE TRANSCRIPTION",339,247,12,detected?C.green:"#a99bff",650)
    const qProgress=Math.floor(clamp((t-1.8)/2.15)*q.length);if(qProgress>0)wrap(q,323,280,625,20,28,C.light,600,qProgress);else text("Listening for the interviewer…",323,280,18,C.soft,500)
    for(let i=0;i<12;i++){const h=3+Math.abs(Math.sin(t*8+i*.7))*15;box(886+i*6,246-h/2,3,h,1,detected?C.green:"#a99bff")}
    box(302,329,676,277,12,"#252534","#454366")
    if(!detected){dot(640,420,30,"#322956");ctx.drawImage(logo,625,405,30,30);text("Ready to suggest an answer",640,469,22,C.light,650,"center");text("Question suggestions appear here as the conversation unfolds.",640,500,15,C.soft,500,"center")}
    else{dot(324,351,5,complete?C.green:"#c4baff");text(complete?"ANSWER READY":answering?"GENERATING ANSWER…":"PREPARING ANSWER…",338,351,12,complete?C.green:"#c4baff",670)
      if(answering){const progress=clamp((t-4.8)/4.3);let chars=Math.floor(progress*(heading.length+description.length+bullets.reduce((n,b)=>n+b.length+1,0)+2));let y=386;y+=wrap(heading,323,y,632,19,26,C.light,720,chars)+12;chars-=heading.length+1;y+=wrap(description,323,y,632,17,25,"#e2e2ef",500,chars)+10;chars-=description.length+1;for(const b of bullets){if(chars>0){dot(329,y,3,"#a99bff");wrap(b,341,y,611,16,23,"#e2e2ef",500,chars)}chars-=b.length+1;y+=26}if(!complete){ctx.globalAlpha=.5+.5*Math.sin(t*9)**2;box(323,583,6,13,2,"#a99bff");ctx.globalAlpha=alpha}}
      else for(let i=0;i<3;i++)dot(325+16*i,389,3+Math.abs(Math.sin(t*6+i))*2,"#a99bff")
    }
    text("Illustrative answer • session resume context can personalize suggestions",302,620,12,C.soft,500)
    ctx.restore()
  }
}
