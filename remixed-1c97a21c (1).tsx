import { useState, useEffect, useCallback, useRef, useMemo } from "react";

// ════════════════════════════════════════════════════════════════════════════
// TILE DEFINITIONS
// ════════════════════════════════════════════════════════════════════════════

const TILE_TYPES = [
  { id:"b1",suit:"bamboo",   label:"竹",sublabel:"①",color:"#5dba7d" },
  { id:"b2",suit:"bamboo",   label:"竹",sublabel:"②",color:"#5dba7d" },
  { id:"b3",suit:"bamboo",   label:"竹",sublabel:"③",color:"#5dba7d" },
  { id:"b4",suit:"bamboo",   label:"竹",sublabel:"④",color:"#5dba7d" },
  { id:"b5",suit:"bamboo",   label:"竹",sublabel:"⑤",color:"#5dba7d" },
  { id:"b6",suit:"bamboo",   label:"竹",sublabel:"⑥",color:"#5dba7d" },
  { id:"b7",suit:"bamboo",   label:"竹",sublabel:"⑦",color:"#5dba7d" },
  { id:"b8",suit:"bamboo",   label:"竹",sublabel:"⑧",color:"#5dba7d" },
  { id:"b9",suit:"bamboo",   label:"竹",sublabel:"⑨",color:"#5dba7d" },
  { id:"c1",suit:"circles",  label:"◉",sublabel:"①",color:"#5b8fd6" },
  { id:"c2",suit:"circles",  label:"◉",sublabel:"②",color:"#5b8fd6" },
  { id:"c3",suit:"circles",  label:"◉",sublabel:"③",color:"#5b8fd6" },
  { id:"c4",suit:"circles",  label:"◉",sublabel:"④",color:"#5b8fd6" },
  { id:"c5",suit:"circles",  label:"◉",sublabel:"⑤",color:"#5b8fd6" },
  { id:"c6",suit:"circles",  label:"◉",sublabel:"⑥",color:"#5b8fd6" },
  { id:"c7",suit:"circles",  label:"◉",sublabel:"⑦",color:"#5b8fd6" },
  { id:"c8",suit:"circles",  label:"◉",sublabel:"⑧",color:"#5b8fd6" },
  { id:"c9",suit:"circles",  label:"◉",sublabel:"⑨",color:"#5b8fd6" },
  { id:"h1",suit:"chars",    label:"一",sublabel:"萬",color:"#c97b38" },
  { id:"h2",suit:"chars",    label:"二",sublabel:"萬",color:"#c97b38" },
  { id:"h3",suit:"chars",    label:"三",sublabel:"萬",color:"#c97b38" },
  { id:"h4",suit:"chars",    label:"四",sublabel:"萬",color:"#c97b38" },
  { id:"h5",suit:"chars",    label:"五",sublabel:"萬",color:"#c97b38" },
  { id:"h6",suit:"chars",    label:"六",sublabel:"萬",color:"#c97b38" },
  { id:"h7",suit:"chars",    label:"七",sublabel:"萬",color:"#c97b38" },
  { id:"h8",suit:"chars",    label:"八",sublabel:"萬",color:"#c97b38" },
  { id:"h9",suit:"chars",    label:"九",sublabel:"萬",color:"#c97b38" },
  { id:"wE",suit:"winds",    label:"東",sublabel:"風",color:"#a07848" },
  { id:"wS",suit:"winds",    label:"南",sublabel:"風",color:"#a07848" },
  { id:"wW",suit:"winds",    label:"西",sublabel:"風",color:"#a07848" },
  { id:"wN",suit:"winds",    label:"北",sublabel:"風",color:"#a07848" },
  { id:"dR",suit:"dragons",  label:"中",sublabel:"龍",color:"#c0392b" },
  { id:"dG",suit:"dragons",  label:"發",sublabel:"龍",color:"#27ae60" },
  { id:"dW",suit:"dragons",  label:"白",sublabel:"龍",color:"#808080" },
  { id:"f1",suit:"flowers",  label:"梅",sublabel:"花",color:"#e07bb5" },
  { id:"f2",suit:"flowers",  label:"蘭",sublabel:"花",color:"#d060a0" },
  { id:"f3",suit:"flowers",  label:"菊",sublabel:"花",color:"#f0c040" },
  { id:"f4",suit:"flowers",  label:"竹",sublabel:"花",color:"#5dba7d" },
  { id:"s1",suit:"seasons",  label:"春",sublabel:"季",color:"#f4a460" },
  { id:"s2",suit:"seasons",  label:"夏",sublabel:"季",color:"#5fbb7b" },
  { id:"s3",suit:"seasons",  label:"秋",sublabel:"季",color:"#e8804a" },
  { id:"s4",suit:"seasons",  label:"冬",sublabel:"季",color:"#7baed8" },
];

// ════════════════════════════════════════════════════════════════════════════
// LAYOUT BUILDER — guarantees EVEN tile count so all have pairs
// ════════════════════════════════════════════════════════════════════════════

function buildTurtleLayout() {
  const L = [];
  // Layer 0
  [[2,1],[2,2],[2,3],[2,4],[2,5]].forEach(([c,r])=>L.push([c,r,0]));
  for(let c=3;c<=10;c++) for(let r=0;r<=6;r++) L.push([c,r,0]);
  [[11,2],[11,3],[11,4]].forEach(([c,r])=>L.push([c,r,0]));
  L.push([1,3,0]); L.push([12,3,0]); // wings
  // Layer 1
  [[2,2],[2,3],[2,4]].forEach(([c,r])=>L.push([c,r,1]));
  for(let c=3;c<=10;c++) for(let r=1;r<=5;r++) L.push([c,r,1]);
  [[11,3]].forEach(([c,r])=>L.push([c,r,1]));
  // Layer 2
  for(let c=4;c<=9;c++) for(let r=2;r<=4;r++) L.push([c,r,2]);
  // Layer 3
  for(let c=5;c<=8;c++) L.push([c,3,3]);
  // Layer 4
  L.push([6,3,4]); L.push([7,3,4]);

  // Must be even — trim if odd
  return L.length%2===0 ? L : L.slice(0,L.length-1);
}

const TURTLE_LAYOUT = buildTurtleLayout();

// ════════════════════════════════════════════════════════════════════════════
// BOARD GENERATION — GUARANTEED PAIRS
// The approach: build an array of exactly N/2 pairs then shuffle positions.
// ════════════════════════════════════════════════════════════════════════════

function shuffleArr(arr) {
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}

function createBoard(layout) {
  const n = layout.length; // guaranteed even
  const half = n / 2;

  // Regular types (non-flower, non-season) — 33 types
  const regular = TILE_TYPES.filter(t=>t.suit!=="flowers"&&t.suit!=="seasons");
  // Flower group: any two flowers match
  const flowerTypes = TILE_TYPES.filter(t=>t.suit==="flowers"); // f1..f4
  // Season group: any two seasons match
  const seasonTypes = TILE_TYPES.filter(t=>t.suit==="seasons"); // s1..s4

  // Build tile instance array with pairs
  // We'll include 1 set of flowers (4 tiles = 2 pairs) and 1 set of seasons (4 tiles = 2 pairs)
  // Rest filled with regular pairs
  const instances = [];

  // Add 4 flower tiles (they all match each other since same suit)
  flowerTypes.forEach(t=>instances.push({...t}));
  // Add 4 season tiles
  seasonTypes.forEach(t=>instances.push({...t}));
  // remaining slots filled with regular pairs
  const regularPairsNeeded = half - 4; // pairs from regular
  for(let i=0;i<regularPairsNeeded;i++){
    const t=regular[i%regular.length];
    instances.push({...t});
    instances.push({...t});
  }

  if(instances.length!==n){
    // Safety: trim or pad
    while(instances.length<n){ const t=regular[instances.length%regular.length]; instances.push({...t},{...t}); }
    instances.splice(n);
  }

  const shuffled = shuffleArr(instances);

  return layout.map(([col,row,layer],i)=>({
    ...shuffled[i],
    col,row,layer,
    uid:`T${i}_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
    removed:false,
  }));
}

// ════════════════════════════════════════════════════════════════════════════
// MATCHING & EXPOSURE LOGIC
// ════════════════════════════════════════════════════════════════════════════

function isExposed(tile, activeMap) {
  // Covered from above?
  for(const t of Object.values(activeMap)){
    if(t.uid===tile.uid) continue;
    if(t.layer===tile.layer+1 && Math.abs(t.col-tile.col)<=1 && Math.abs(t.row-tile.row)<=1) return false;
  }
  // Blocked left AND right?
  let blockedL=false, blockedR=false;
  for(const t of Object.values(activeMap)){
    if(t.uid===tile.uid||t.layer!==tile.layer) continue;
    if(t.col===tile.col-1 && Math.abs(t.row-tile.row)<2) blockedL=true;
    if(t.col===tile.col+1 && Math.abs(t.row-tile.row)<2) blockedR=true;
    if(blockedL&&blockedR) return false;
  }
  return true;
}

function tilesMatch(a,b){
  if(a.suit==="flowers"&&b.suit==="flowers") return true;
  if(a.suit==="seasons"&&b.suit==="seasons") return true;
  return a.id===b.id;
}

function findHint(board){
  const activeMap={};
  board.forEach(t=>{if(!t.removed)activeMap[t.uid]=t;});
  const exposed=Object.values(activeMap).filter(t=>isExposed(t,activeMap));
  for(let i=0;i<exposed.length;i++)
    for(let j=i+1;j<exposed.length;j++)
      if(tilesMatch(exposed[i],exposed[j])) return [exposed[i].uid,exposed[j].uid];
  return null;
}

function hasMoves(board){ return findHint(board)!==null; }
function fmt(s){ return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; }

// ════════════════════════════════════════════════════════════════════════════
// THEMES
// ════════════════════════════════════════════════════════════════════════════

const THEMES = {
  zenTemple:{
    name:"Zen Temple",icon:"⛩️",proOnly:false,
    bg:"#0d0b06",bgGrad:"radial-gradient(ellipse 90% 70% at 25% 15%,#1e1608 0%,#0d0b06 65%)",
    surface:"rgba(38,28,14,0.93)",surfaceLight:"rgba(52,38,18,0.78)",surfaceBorder:"rgba(201,168,76,0.14)",
    tileFace:"linear-gradient(155deg,#f8eed4 0%,#eeddb8 45%,#d8c898 100%)",
    tileFaceBlocked:"linear-gradient(155deg,#c0a870 0%,#a89050 100%)",
    tileSelected:"linear-gradient(155deg,#fffde0 0%,#ffe082 50%,#ffc107 100%)",
    tileHint:"linear-gradient(155deg,#e8f5e9 0%,#81c784 100%)",
    tileEdge:"#7a5c28",tileBorder:"#a07840",
    tileShadow:"3px 5px 12px rgba(0,0,0,0.55)",
    tileSelShadow:"3px 6px 18px rgba(0,0,0,0.6),0 0 0 2px #c9a84c",
    tileHintShadow:"3px 6px 18px rgba(0,0,0,0.5),0 0 0 2px #66bb6a",
    text:"#f0e0c0",textMuted:"#907050",textDim:"#604030",
    accent:"#c9a84c",accentDark:"#a07828",accentGlow:"rgba(201,168,76,0.22)",
    jade:"#5dba7d",jadeGlow:"rgba(93,186,125,0.18)",
    particle:"#c9a84c",
    labelColor:"#3a2810",sublabelColor:"#7a5020",
    btnPrimary:"linear-gradient(135deg,#c9a84c 0%,#a07828 100%)",btnPrimaryText:"#1a1000",
  },
  rainyTokyo:{
    name:"Rainy Tokyo",icon:"🌧️",proOnly:true,
    bg:"#060d1a",bgGrad:"radial-gradient(ellipse 90% 70% at 50% 85%,#0a1628 0%,#060d1a 65%)",
    surface:"rgba(8,18,36,0.93)",surfaceLight:"rgba(12,24,48,0.78)",surfaceBorder:"rgba(74,144,216,0.14)",
    tileFace:"linear-gradient(155deg,#daeeff 0%,#c0d8f4 45%,#a0c0e8 100%)",
    tileFaceBlocked:"linear-gradient(155deg,#7090b8 0%,#506898 100%)",
    tileSelected:"linear-gradient(155deg,#f0f8ff 0%,#90caf9 50%,#42a5f5 100%)",
    tileHint:"linear-gradient(155deg,#e0f4ff 0%,#4fc3f7 100%)",
    tileEdge:"#2a4870",tileBorder:"#3a6090",
    tileShadow:"3px 5px 12px rgba(0,10,40,0.65)",
    tileSelShadow:"3px 6px 18px rgba(0,10,40,0.6),0 0 0 2px #42a5f5",
    tileHintShadow:"3px 6px 18px rgba(0,10,40,0.5),0 0 0 2px #4fc3f7",
    text:"#c0d8f4",textMuted:"#3a6080",textDim:"#2a4060",
    accent:"#4a90d8",accentDark:"#2a6ab0",accentGlow:"rgba(74,144,216,0.22)",
    jade:"#4fc3f7",jadeGlow:"rgba(79,195,247,0.18)",
    particle:"#4a90d8",
    labelColor:"#0a2040",sublabelColor:"#1a4060",
    btnPrimary:"linear-gradient(135deg,#4a90d8 0%,#2a6ab0 100%)",btnPrimaryText:"#f0f8ff",
  },
  bambooGarden:{
    name:"Bamboo Garden",icon:"🎋",proOnly:true,
    bg:"#060e06",bgGrad:"radial-gradient(ellipse 90% 70% at 20% 75%,#0a1a0a 0%,#060e06 65%)",
    surface:"rgba(8,18,8,0.93)",surfaceLight:"rgba(12,24,12,0.78)",surfaceBorder:"rgba(93,186,125,0.14)",
    tileFace:"linear-gradient(155deg,#eaf8e0 0%,#d0eab8 45%,#b0d090 100%)",
    tileFaceBlocked:"linear-gradient(155deg,#80a860 0%,#608040 100%)",
    tileSelected:"linear-gradient(155deg,#f4ffe8 0%,#aed581 50%,#7cb342 100%)",
    tileHint:"linear-gradient(155deg,#e0ffe0 0%,#66bb6a 100%)",
    tileEdge:"#285818",tileBorder:"#3a7028",
    tileShadow:"3px 5px 12px rgba(0,10,0,0.65)",
    tileSelShadow:"3px 6px 18px rgba(0,10,0,0.6),0 0 0 2px #7cb342",
    tileHintShadow:"3px 6px 18px rgba(0,10,0,0.5),0 0 0 2px #66bb6a",
    text:"#c0e8b0",textMuted:"#3a6828",textDim:"#284818",
    accent:"#6ab04c",accentDark:"#4a8828",accentGlow:"rgba(106,176,76,0.22)",
    jade:"#66bb6a",jadeGlow:"rgba(102,187,106,0.18)",
    particle:"#6ab04c",
    labelColor:"#0a2008",sublabelColor:"#1a4010",
    btnPrimary:"linear-gradient(135deg,#6ab04c 0%,#4a8828 100%)",btnPrimaryText:"#f0fff0",
  },
  nightMarket:{
    name:"Night Market",icon:"🏮",proOnly:true,
    bg:"#100408",bgGrad:"radial-gradient(ellipse 90% 70% at 75% 25%,#200810 0%,#100408 65%)",
    surface:"rgba(22,6,12,0.93)",surfaceLight:"rgba(36,10,18,0.78)",surfaceBorder:"rgba(224,88,48,0.14)",
    tileFace:"linear-gradient(155deg,#fceedd 0%,#f0d0b0 45%,#d8b080 100%)",
    tileFaceBlocked:"linear-gradient(155deg,#a07858 0%,#805838 100%)",
    tileSelected:"linear-gradient(155deg,#fff8f0 0%,#ff8a65 50%,#f4511e 100%)",
    tileHint:"linear-gradient(155deg,#fff8e0 0%,#ffd54f 100%)",
    tileEdge:"#783010",tileBorder:"#a04020",
    tileShadow:"3px 5px 12px rgba(30,0,0,0.65)",
    tileSelShadow:"3px 6px 18px rgba(30,0,0,0.6),0 0 0 2px #f4511e",
    tileHintShadow:"3px 6px 18px rgba(30,0,0,0.5),0 0 0 2px #ffd54f",
    text:"#f8ddc8",textMuted:"#804020",textDim:"#602010",
    accent:"#e05830",accentDark:"#b03810",accentGlow:"rgba(224,88,48,0.22)",
    jade:"#ffa726",jadeGlow:"rgba(255,167,38,0.18)",
    particle:"#e05830",
    labelColor:"#2a0808",sublabelColor:"#5a1808",
    btnPrimary:"linear-gradient(135deg,#e05830 0%,#b03810 100%)",btnPrimaryText:"#fff8f0",
  },
};

// ════════════════════════════════════════════════════════════════════════════
// LOCAL STORAGE
// ════════════════════════════════════════════════════════════════════════════

const LS={
  get:(k,d={})=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch{return d;}},
  set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}},
};

// ════════════════════════════════════════════════════════════════════════════
// AI COACH
// ════════════════════════════════════════════════════════════════════════════

const FALLBACKS=[
  "The river finds its way by yielding to the path that opens, not by force.",
  "Focus first on tiles that touch the sky — those buried deepest need patience.",
  "A calm mind sees three moves ahead. Breathe, then choose.",
  "Like autumn leaves, some tiles must fall before others can move.",
  "The highest layer calls — free it, and all below begins to breathe.",
  "Where two columns meet, opportunity hides. Look to the edges.",
  "A wise player removes tiles that unlock the most, not merely the nearest.",
];

async function fetchAdvice(ctx){
  try{
    const r=await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        model:"claude-sonnet-4-20250514",max_tokens:120,
        system:"You are Sensei, a calm Mahjong Solitaire coach. Give brief zen-inspired advice (2 sentences). Be poetic but practical.",
        messages:[{role:"user",content:`${ctx.tilesLeft} tiles left, ${ctx.time} elapsed, ${ctx.combo}x combo. Situation: ${ctx.situation}. One specific tip.`}],
      }),
    });
    const d=await r.json();
    return d.content?.[0]?.text?.trim()||null;
  }catch{return null;}
}

// ════════════════════════════════════════════════════════════════════════════
// PARTICLES
// ════════════════════════════════════════════════════════════════════════════

function Particles({color}){
  const ref=useRef(null);
  useEffect(()=>{
    const cv=ref.current;if(!cv)return;
    const ctx=cv.getContext("2d");
    let W=cv.width=cv.offsetWidth,H=cv.height=cv.offsetHeight;
    const onR=()=>{W=cv.width=cv.offsetWidth;H=cv.height=cv.offsetHeight;};
    window.addEventListener("resize",onR);
    const pts=Array.from({length:45},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+0.4,vx:(Math.random()-0.5)*0.22,vy:-(Math.random()*0.3+0.05),a:Math.random()*6}));
    let raf;
    const draw=()=>{
      ctx.clearRect(0,0,W,H);
      const t=Date.now()*0.001;
      pts.forEach(p=>{
        p.x+=p.vx;p.y+=p.vy;
        if(p.y<-6){p.y=H+6;p.x=Math.random()*W;}
        if(p.x<-6)p.x=W+6;if(p.x>W+6)p.x=-6;
        ctx.globalAlpha=0.12+Math.sin(t+p.a)*0.1;
        ctx.fillStyle=color;
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
      });
      ctx.globalAlpha=1;
      raf=requestAnimationFrame(draw);
    };
    draw();
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",onR);};
  },[color]);
  return <canvas ref={ref} style={{position:"fixed",inset:0,width:"100%",height:"100%",pointerEvents:"none",zIndex:0}}/>;
}

// ════════════════════════════════════════════════════════════════════════════
// TILE COMPONENT
// ════════════════════════════════════════════════════════════════════════════

const TW=46,TH=56;

function TileComp({tile,exposed,selected,hinted,theme,onClick,vanishing}){
  const face=selected?theme.tileSelected:hinted?theme.tileHint:exposed?theme.tileFace:theme.tileFaceBlocked;
  const shadow=selected?theme.tileSelShadow:hinted?theme.tileHintShadow:theme.tileShadow;
  const canClick=exposed&&!vanishing;

  return(
    <div onClick={canClick?onClick:undefined} style={{
      position:"absolute",
      left:tile.col*(TW-5)+tile.layer*5,
      top:tile.row*(TH-7)+tile.layer*(-6),
      width:TW,height:TH,
      zIndex:tile.layer*20+(selected?6:0)+(hinted?3:0),
      cursor:canClick?"pointer":"default",
      animation:vanishing?"tileVanish 0.3s ease forwards":"none",
      transition:vanishing?"none":"transform 0.12s ease",
      transform:selected?"scale(1.1) translateY(-5px)":hinted?"scale(1.05) translateY(-2px)":"scale(1)",
    }}>
      {/* 3D edge */}
      <div style={{position:"absolute",inset:0,borderRadius:8,background:theme.tileEdge,transform:"translate(3px,5px)",zIndex:0}}/>
      {/* Face */}
      <div style={{
        position:"absolute",inset:0,borderRadius:8,
        background:face,
        border:`1.5px solid ${selected?theme.accent:hinted?theme.jade:theme.tileBorder}`,
        boxShadow:shadow,
        zIndex:1,overflow:"hidden",
      }}>
        {/* Corner accents */}
        <div style={{position:"absolute",top:3,left:3,width:5,height:5,borderRadius:"50%",background:`${theme.tileBorder}35`}}/>
        <div style={{position:"absolute",bottom:3,right:3,width:5,height:5,borderRadius:"50%",background:`${theme.tileBorder}35`}}/>
        {/* Labels */}
        <div style={{
          position:"absolute",inset:0,
          display:"flex",flexDirection:"column",
          alignItems:"center",justifyContent:"center",gap:1,
        }}>
          <span style={{
            fontSize:["chars","winds","dragons"].includes(tile.suit)?20:17,
            fontFamily:"'Noto Serif SC',serif",
            color:selected?"#3a2000":hinted?"#1a3a1a":tile.color,
            fontWeight:700,lineHeight:1,
            textShadow:"0 1px 2px rgba(0,0,0,0.12)",
            filter:exposed?"none":"brightness(0.65)",
          }}>{tile.label}</span>
          <span style={{
            fontSize:8,
            color:selected?"#6a4000":hinted?"#2a5a2a":`${tile.color}99`,
            fontFamily:"serif",letterSpacing:0.3,
            filter:exposed?"none":"brightness(0.65)",
          }}>{tile.sublabel}</span>
        </div>
        {/* Blocked overlay */}
        {!exposed&&<div style={{position:"absolute",inset:0,borderRadius:8,background:"rgba(0,0,0,0.2)",pointerEvents:"none"}}/>}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// BOARD COMPONENT
// ════════════════════════════════════════════════════════════════════════════

function Board({board,selected,hints,vanishing,onTileClick,theme}){
  const activeMap=useMemo(()=>{
    const m={};board.forEach(t=>{if(!t.removed)m[t.uid]=t;});return m;
  },[board]);

  const exposedSet=useMemo(()=>{
    const s=new Set();
    Object.values(activeMap).forEach(t=>{if(isExposed(t,activeMap))s.add(t.uid);});
    return s;
  },[activeMap]);

  if(!board.length)return null;
  const maxC=Math.max(...board.map(t=>t.col));
  const maxR=Math.max(...board.map(t=>t.row));
  const maxL=Math.max(...board.map(t=>t.layer));
  const bw=(maxC+1)*(TW-5)+maxL*5+TW+10;
  const bh=(maxR+1)*(TH-7)+maxL*6+TH+10;

  return(
    <div style={{overflowX:"auto",overflowY:"auto",flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"10px 6px"}}>
      <div style={{position:"relative",width:bw,height:bh,flexShrink:0}}>
        {board.filter(t=>!t.removed).map(tile=>(
          <TileComp
            key={tile.uid} tile={tile}
            exposed={exposedSet.has(tile.uid)}
            selected={selected===tile.uid}
            hinted={hints.includes(tile.uid)}
            vanishing={vanishing.has(tile.uid)}
            theme={theme}
            onClick={()=>onTileClick(tile,exposedSet.has(tile.uid))}
          />
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// SPLASH SCREEN
// ════════════════════════════════════════════════════════════════════════════

function Splash({theme,onDone}){
  const[phase,setPhase]=useState(0);
  useEffect(()=>{
    const t1=setTimeout(()=>setPhase(1),700);
    const t2=setTimeout(()=>setPhase(2),1900);
    const t3=setTimeout(()=>onDone(),2600);
    return()=>{clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);};
  },[]);
  return(
    <div style={{
      position:"fixed",inset:0,zIndex:1000,
      background:theme.bgGrad,
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,
      transition:"opacity 0.55s ease",
      opacity:phase>=2?0:1,pointerEvents:"none",
    }}>
      <div style={{
        fontSize:90,fontFamily:"'Noto Serif SC',serif",
        color:theme.accent,
        textShadow:`0 0 50px ${theme.accentGlow},0 0 100px ${theme.accentGlow}`,
        transition:"all 0.85s cubic-bezier(0.34,1.5,0.64,1)",
        transform:phase>=1?"scale(1) translateY(0)":"scale(0.4) translateY(24px)",
        opacity:phase>=1?1:0,
        lineHeight:1,
      }}>牌</div>
      <div style={{
        transition:"all 0.6s ease 0.15s",
        opacity:phase>=1?1:0,
        transform:phase>=1?"translateY(0)":"translateY(14px)",
        textAlign:"center",
      }}>
        <div style={{fontSize:21,fontFamily:"serif",color:theme.text,letterSpacing:9}}>MAHJONG</div>
        <div style={{fontSize:9,color:theme.textMuted,letterSpacing:7,marginTop:3}}>SOLITAIRE</div>
      </div>
      <div style={{
        width:110,height:2,background:theme.surfaceLight,borderRadius:1,
        overflow:"hidden",marginTop:4,
        opacity:phase>=1?1:0,transition:"opacity 0.4s ease 0.3s",
      }}>
        <div style={{
          height:"100%",background:theme.accent,borderRadius:1,
          transition:"width 1.4s ease 0.3s",
          width:phase>=1?"100%":"0%",
        }}/>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// PRO MODAL
// ════════════════════════════════════════════════════════════════════════════

function ProModal({theme,onClose,onUpgrade,isPro}){
  const features=[
    {icon:"🎨",title:"All 4 Themes",desc:"Rainy Tokyo, Bamboo Garden & Night Market"},
    {icon:"🧘",title:"Unlimited AI Sensei",desc:"Guided zen coaching throughout every game"},
    {icon:"♾️",title:"Unlimited Hints",desc:"Hints refill every game — never get stuck"},
    {icon:"⇄",title:"Unlimited Shuffles",desc:"Infinite reshuffles when moves run out"},
    {icon:"📊",title:"Full Statistics",desc:"Detailed history, streaks, and analytics"},
    {icon:"🏅",title:"All Achievements",desc:"20+ exclusive Pro achievements"},
    {icon:"📅",title:"Daily Challenges",desc:"Fresh handcrafted puzzles every day"},
    {icon:"🌙",title:"Relax Mode+",desc:"Extended ambient and relaxation options"},
  ];
  return(
    <div style={{
      position:"fixed",inset:0,zIndex:500,
      background:"rgba(0,0,0,0.82)",backdropFilter:"blur(14px)",
      display:"flex",alignItems:"center",justifyContent:"center",padding:16,
    }} onClick={onClose}>
      <div style={{
        background:theme.surface,
        border:`1px solid ${theme.accent}40`,
        borderRadius:26,padding:"28px 22px",
        maxWidth:370,width:"100%",
        boxShadow:`0 24px 80px rgba(0,0,0,0.7),0 0 0 1px ${theme.accent}15,0 0 60px ${theme.accentGlow}`,
        maxHeight:"92vh",overflowY:"auto",
      }} onClick={e=>e.stopPropagation()}>
        {/* Badge */}
        <div style={{textAlign:"center",marginBottom:20}}>
          <div style={{
            display:"inline-flex",alignItems:"center",gap:7,
            background:`linear-gradient(135deg,${theme.accentGlow},transparent)`,
            border:`1px solid ${theme.accent}40`,
            borderRadius:50,padding:"5px 18px",marginBottom:12,
          }}>
            <span style={{fontSize:12,color:theme.accent}}>✦</span>
            <span style={{color:theme.accent,fontSize:11,letterSpacing:4,fontFamily:"serif"}}>PRO VERSION</span>
            <span style={{fontSize:12,color:theme.accent}}>✦</span>
          </div>
          <div style={{fontSize:24,fontFamily:"serif",color:theme.text,letterSpacing:1,lineHeight:1.3,marginBottom:5}}>
            Unlock the Full<br/>Experience
          </div>
          <div style={{fontSize:12,color:theme.textMuted}}>Everything for the perfect session</div>
        </div>
        {/* Features */}
        <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:20}}>
          {features.map(f=>(
            <div key={f.title} style={{
              display:"flex",gap:11,alignItems:"flex-start",
              background:theme.surfaceLight,border:`1px solid ${theme.surfaceBorder}`,
              borderRadius:12,padding:"9px 13px",
            }}>
              <span style={{fontSize:18,flexShrink:0,marginTop:1}}>{f.icon}</span>
              <div style={{flex:1}}>
                <div style={{color:theme.text,fontSize:12,fontFamily:"serif"}}>{f.title}</div>
                <div style={{color:theme.textMuted,fontSize:10,marginTop:1}}>{f.desc}</div>
              </div>
              <span style={{color:theme.jade,fontSize:13,flexShrink:0,marginTop:2}}>✓</span>
            </div>
          ))}
        </div>
        {/* Price */}
        <div style={{
          background:`linear-gradient(135deg,${theme.accentGlow},transparent)`,
          border:`1px solid ${theme.accent}30`,
          borderRadius:14,padding:"14px",marginBottom:14,textAlign:"center",
        }}>
          <div style={{fontSize:10,color:theme.textMuted,letterSpacing:4,marginBottom:5,fontFamily:"serif"}}>ONE-TIME PURCHASE</div>
          <div style={{fontSize:38,color:theme.accent,fontFamily:"serif",fontWeight:700,lineHeight:1}}>$4.99</div>
          <div style={{fontSize:10,color:theme.textMuted,marginTop:4}}>Forever · No subscription · No ads</div>
        </div>
        {isPro?(
          <div style={{
            background:theme.accentGlow,border:`1px solid ${theme.accent}40`,
            borderRadius:14,padding:"14px",textAlign:"center",
            color:theme.accent,fontFamily:"serif",letterSpacing:3,fontSize:14,
          }}>✦ PRO ACTIVE ✦</div>
        ):(
          <button onClick={onUpgrade} style={{
            width:"100%",background:theme.btnPrimary,border:"none",
            borderRadius:14,padding:"15px",cursor:"pointer",
            color:theme.btnPrimaryText,fontSize:14,fontFamily:"serif",letterSpacing:2,
            boxShadow:`0 4px 20px ${theme.accentGlow}`,transition:"opacity 0.15s",
          }}
          onMouseEnter={e=>e.currentTarget.style.opacity="0.88"}
          onMouseLeave={e=>e.currentTarget.style.opacity="1"}
          >UPGRADE TO PRO →</button>
        )}
        <button onClick={onClose} style={{
          width:"100%",background:"none",border:"none",
          color:theme.textMuted,fontSize:11,letterSpacing:2,
          cursor:"pointer",marginTop:10,fontFamily:"serif",padding:"8px",
        }}>MAYBE LATER</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// MAIN MENU
// ════════════════════════════════════════════════════════════════════════════

function MainMenu({theme,themeKey,setThemeKey,isPro,onStart,onShowPro,onStats,onAchievements,onSettings}){
  const[showThemes,setShowThemes]=useState(false);
  const stats=LS.get("mj_stats",{});
  const items=[
    {label:"New Game",      sub:"Classic Turtle layout",  icon:"▶",  act:()=>onStart(),    primary:true},
    {label:"Daily Challenge",sub:"Today's puzzle",        icon:"📅", act:()=>isPro?onStart():onShowPro(), pro:!isPro},
    {label:"Statistics",    sub:null,                     icon:"📊", act:onStats},
    {label:"Achievements",  sub:null,                     icon:"🏅", act:onAchievements},
    {label:"Themes",        sub:THEMES[themeKey].name,    icon:"🎨", act:()=>setShowThemes(true)},
    {label:"Settings",      sub:null,                     icon:"⚙️", act:onSettings},
  ];
  return(
    <div style={{position:"relative",zIndex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"100vh",padding:"28px 18px"}}>
      {/* Logo */}
      <div style={{textAlign:"center",marginBottom:32}}>
        <div style={{
          fontSize:70,fontFamily:"'Noto Serif SC',serif",color:theme.accent,
          textShadow:`0 0 40px ${theme.accentGlow},0 0 80px ${theme.accentGlow}`,
          animation:"logoFloat 5s ease-in-out infinite",lineHeight:1,
        }}>牌</div>
        <div style={{fontSize:22,fontFamily:"serif",color:theme.text,letterSpacing:9,marginTop:6}}>MAHJONG</div>
        <div style={{fontSize:9,color:theme.textMuted,letterSpacing:6,marginTop:2}}>SOLITAIRE</div>
        {stats.wins>0&&<div style={{fontSize:10,color:theme.textMuted,marginTop:8,letterSpacing:1}}>{stats.wins} wins · Best {fmt(stats.fastestWin||0)}</div>}
      </div>
      <div style={{width:70,height:1,background:`linear-gradient(90deg,transparent,${theme.accent}50,transparent)`,marginBottom:22}}/>

      {/* Menu buttons */}
      <div style={{display:"flex",flexDirection:"column",gap:8,width:"100%",maxWidth:290}}>
        {items.map(item=>(
          <button key={item.label} onClick={item.act}
            style={{
              background:item.primary?`linear-gradient(135deg,${theme.accent}20,${theme.accent}08)`:theme.surface,
              border:`1px solid ${item.primary?theme.accent+"45":theme.surfaceBorder}`,
              borderRadius:14,padding:"12px 16px",cursor:"pointer",
              display:"flex",alignItems:"center",gap:11,
              transition:"all 0.16s",backdropFilter:"blur(10px)",
            }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=theme.accent+"65";e.currentTarget.style.background=item.primary?`linear-gradient(135deg,${theme.accent}28,${theme.accent}12)`:theme.surfaceLight;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=item.primary?theme.accent+"45":theme.surfaceBorder;e.currentTarget.style.background=item.primary?`linear-gradient(135deg,${theme.accent}20,${theme.accent}08)`:theme.surface;}}
          >
            <span style={{fontSize:15,width:18,textAlign:"center",flexShrink:0}}>{item.icon}</span>
            <div style={{flex:1,textAlign:"left"}}>
              <div style={{fontSize:14,fontFamily:"serif",letterSpacing:1,color:item.primary?theme.accent:theme.text}}>{item.label}</div>
              {item.sub&&<div style={{fontSize:10,color:theme.textMuted,marginTop:1}}>{item.sub}</div>}
            </div>
            {item.pro&&(
              <span style={{
                background:`linear-gradient(135deg,${theme.accent},${theme.accentDark})`,
                color:theme.btnPrimaryText,fontSize:8,letterSpacing:2,
                padding:"2px 7px",borderRadius:50,fontFamily:"serif",flexShrink:0,
              }}>PRO</span>
            )}
          </button>
        ))}
      </div>

      {/* Pro banner */}
      {!isPro&&(
        <button onClick={onShowPro} style={{
          marginTop:18,
          background:`linear-gradient(135deg,${theme.accentGlow},transparent)`,
          border:`1px solid ${theme.accent}28`,
          borderRadius:14,padding:"11px 16px",cursor:"pointer",
          display:"flex",alignItems:"center",gap:10,
          width:"100%",maxWidth:290,transition:"all 0.18s",
        }}
        onMouseEnter={e=>e.currentTarget.style.borderColor=theme.accent+"55"}
        onMouseLeave={e=>e.currentTarget.style.borderColor=theme.accent+"28"}
        >
          <span style={{fontSize:17}}>✦</span>
          <div style={{textAlign:"left"}}>
            <div style={{color:theme.accent,fontSize:13,fontFamily:"serif",letterSpacing:1}}>Upgrade to Pro</div>
            <div style={{color:theme.textMuted,fontSize:10,marginTop:1}}>All themes · Unlimited hints · AI Sensei</div>
          </div>
          <span style={{color:theme.accent,marginLeft:"auto",fontSize:16}}>›</span>
        </button>
      )}
      {isPro&&(
        <div style={{
          marginTop:14,
          display:"flex",alignItems:"center",gap:6,
          color:theme.accent,fontSize:10,letterSpacing:2,fontFamily:"serif",
        }}>
          <span>✦</span><span>PRO ACTIVE</span><span>✦</span>
        </div>
      )}

      {/* Theme picker */}
      {showThemes&&(
        <div style={{
          position:"fixed",inset:0,zIndex:200,
          background:"rgba(0,0,0,0.78)",backdropFilter:"blur(10px)",
          display:"flex",alignItems:"center",justifyContent:"center",padding:18,
        }} onClick={()=>setShowThemes(false)}>
          <div style={{
            background:theme.surface,borderRadius:22,padding:"22px 18px",
            border:`1px solid ${theme.accent}28`,maxWidth:330,width:"100%",
          }} onClick={e=>e.stopPropagation()}>
            <div style={{fontSize:12,color:theme.textMuted,letterSpacing:5,textAlign:"center",marginBottom:14,fontFamily:"serif"}}>THEME</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {Object.entries(THEMES).map(([key,t])=>{
                const locked=t.proOnly&&!isPro;
                return(
                  <button key={key} onClick={()=>{if(locked){setShowThemes(false);onShowPro();return;}setThemeKey(key);setShowThemes(false);}}
                    style={{
                      background:themeKey===key?`${theme.accent}20`:theme.surfaceLight,
                      border:`2px solid ${themeKey===key?theme.accent:theme.surfaceBorder}`,
                      borderRadius:14,padding:"13px 8px",cursor:"pointer",
                      color:theme.text,position:"relative",overflow:"hidden",
                      transition:"all 0.15s",
                    }}
                  >
                    <div style={{fontSize:22,marginBottom:4}}>{t.icon}</div>
                    <div style={{fontSize:11,fontFamily:"serif",letterSpacing:0.5}}>{t.name}</div>
                    {locked&&(
                      <div style={{
                        position:"absolute",inset:0,display:"flex",flexDirection:"column",
                        alignItems:"center",justifyContent:"center",
                        background:"rgba(0,0,0,0.55)",borderRadius:12,
                        color:"#fff",fontSize:10,letterSpacing:2,fontFamily:"serif",gap:3,
                      }}>
                        <span style={{fontSize:18}}>🔒</span>
                        <span>PRO</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// HUD
// ════════════════════════════════════════════════════════════════════════════

function HUD({score,combo,time,tilesLeft,total,relaxMode,isPro,theme,onHint,onShuffle,onUndo,onMenu,hintsLeft,shufflesLeft}){
  const pct=(1-tilesLeft/total)*100;
  return(
    <div style={{position:"relative",zIndex:2,background:theme.surface,borderBottom:`1px solid ${theme.surfaceBorder}`,backdropFilter:"blur(14px)"}}>
      {/* Progress */}
      <div style={{height:2,background:theme.surfaceLight,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${theme.accent},${theme.jade})`,transition:"width 0.4s ease",borderRadius:"0 2px 2px 0"}}/>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 12px",gap:6,flexWrap:"wrap"}}>
        {/* Score */}
        <div style={{minWidth:68}}>
          <div style={{fontSize:8,color:theme.textMuted,letterSpacing:3,fontFamily:"serif"}}>SCORE</div>
          <div style={{fontSize:20,color:theme.accent,fontFamily:"'Noto Serif SC',serif",fontWeight:700,lineHeight:1.1}}>{score.toLocaleString()}</div>
          {combo>1&&<div style={{fontSize:9,color:theme.jade,letterSpacing:1,animation:"comboFlash 0.4s ease"}}>×{combo} combo</div>}
        </div>
        {/* Timer */}
        <div style={{textAlign:"center"}}>
          {!relaxMode
            ?<div style={{fontSize:18,color:theme.text,fontFamily:"monospace",letterSpacing:2}}>{fmt(time)}</div>
            :<div style={{fontSize:9,color:theme.jade,letterSpacing:3}}>∞ RELAX</div>
          }
          <div style={{fontSize:9,color:theme.textMuted,letterSpacing:1}}>{tilesLeft} tiles left</div>
        </div>
        {/* Buttons */}
        <div style={{display:"flex",gap:5}}>
          {[
            {e:"↩",t:"Undo",f:onUndo,c:theme.textMuted},
            {e:"💡",t:`Hint(${isPro?"∞":hintsLeft})`,f:onHint,c:hintsLeft>0||isPro?theme.jade:theme.textMuted},
            {e:"⇄", t:`Shuffle(${isPro?"∞":shufflesLeft})`,f:onShuffle,c:shufflesLeft>0||isPro?theme.accent:theme.textMuted},
            {e:"≡",t:"Menu",f:onMenu,c:theme.textMuted},
          ].map(b=>(
            <button key={b.e} title={b.t} onClick={b.f} style={{
              background:theme.surfaceLight,border:`1px solid ${theme.surfaceBorder}`,
              borderRadius:9,padding:"6px 9px",color:b.c,fontSize:13,cursor:"pointer",
              transition:"all 0.14s",backdropFilter:"blur(8px)",
            }}
            onMouseEnter={e=>e.currentTarget.style.borderColor=theme.accent+"55"}
            onMouseLeave={e=>e.currentTarget.style.borderColor=theme.surfaceBorder}
            >{b.e}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// OVERLAYS
// ════════════════════════════════════════════════════════════════════════════

function WinOverlay({score,time,combo,theme,onAgain,onMenu}){
  return(
    <div style={{position:"fixed",inset:0,zIndex:300,background:"rgba(0,0,0,0.82)",backdropFilter:"blur(14px)",display:"flex",alignItems:"center",justifyContent:"center",padding:20,animation:"fadeIn 0.4s ease"}}>
      <div style={{background:theme.surface,borderRadius:26,padding:"30px 22px",border:`1px solid ${theme.accent}40`,maxWidth:310,width:"100%",textAlign:"center",boxShadow:`0 24px 80px rgba(0,0,0,0.6),0 0 80px ${theme.accentGlow}`}}>
        <div style={{fontSize:50,marginBottom:7,animation:"bounceIn 0.5s ease"}}>🌸</div>
        <div style={{fontSize:21,fontFamily:"serif",color:theme.accent,letterSpacing:5,marginBottom:3}}>CLEARED</div>
        <div style={{fontSize:9,color:theme.textMuted,letterSpacing:4,marginBottom:26}}>THE BOARD IS EMPTY</div>
        <div style={{display:"flex",justifyContent:"center",gap:26,marginBottom:26}}>
          {[["SCORE",score.toLocaleString(),theme.accent],["TIME",fmt(time),theme.text],["COMBO",`${combo}×`,theme.jade]].map(([l,v,c])=>(
            <div key={l}><div style={{fontSize:21,color:c,fontFamily:"serif",fontWeight:700}}>{v}</div><div style={{fontSize:8,color:theme.textMuted,letterSpacing:2,marginTop:2}}>{l}</div></div>
          ))}
        </div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={onMenu} style={{flex:1,background:theme.surfaceLight,border:`1px solid ${theme.surfaceBorder}`,borderRadius:12,padding:"12px",cursor:"pointer",color:theme.textMuted,fontFamily:"serif",fontSize:12,letterSpacing:1}}>MENU</button>
          <button onClick={onAgain} style={{flex:2,background:theme.btnPrimary,border:"none",borderRadius:12,padding:"12px",cursor:"pointer",color:theme.btnPrimaryText,fontFamily:"serif",fontSize:12,letterSpacing:2}}>PLAY AGAIN</button>
        </div>
      </div>
    </div>
  );
}

function StuckOverlay({theme,onShuffle,onMenu,shufflesLeft,isPro}){
  return(
    <div style={{position:"fixed",inset:0,zIndex:300,background:"rgba(0,0,0,0.82)",backdropFilter:"blur(14px)",display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:theme.surface,borderRadius:26,padding:"30px 22px",border:`1px solid ${theme.accent}28`,maxWidth:290,width:"100%",textAlign:"center"}}>
        <div style={{fontSize:38,marginBottom:10}}>🍂</div>
        <div style={{fontSize:17,fontFamily:"serif",color:theme.text,marginBottom:7}}>No More Moves</div>
        <div style={{fontSize:12,color:theme.textMuted,marginBottom:22,lineHeight:1.7}}>The path is blocked.<br/>Shuffle to find a new way.</div>
        {(shufflesLeft>0||isPro)
          ?<button onClick={onShuffle} style={{width:"100%",background:theme.btnPrimary,border:"none",borderRadius:12,padding:13,cursor:"pointer",color:theme.btnPrimaryText,fontFamily:"serif",fontSize:13,letterSpacing:2}}>SHUFFLE {isPro?"(∞)":`(${shufflesLeft} left)`}</button>
          :<div style={{color:theme.textMuted,fontSize:12}}>No shuffles remaining</div>
        }
        <button onClick={onMenu} style={{background:"none",border:"none",cursor:"pointer",color:theme.textMuted,fontSize:10,letterSpacing:2,marginTop:14,fontFamily:"serif"}}>← MENU</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// SENSEI (AI COACH)
// ════════════════════════════════════════════════════════════════════════════

function Sensei({theme,isPro,board,time,combo,hintsUsed,shufflesUsed,onShowPro}){
  const[open,setOpen]=useState(false);
  const[advice,setAdvice]=useState(FALLBACKS[0]);
  const[loading,setLoading]=useState(false);
  const[uses,setUses]=useState(0);

  const ask=useCallback(async(situation="Player requested guidance")=>{
    if(!isPro&&uses>=2){onShowPro();return;}
    setLoading(true);
    const tilesLeft=board.filter(t=>!t.removed).length;
    const r=await fetchAdvice({tilesLeft,time:fmt(time),combo,hintsUsed,shufflesUsed,situation});
    setAdvice(r||FALLBACKS[Math.floor(Math.random()*FALLBACKS.length)]);
    setUses(u=>u+1);
    setLoading(false);
  },[board,time,combo,hintsUsed,shufflesUsed,isPro,uses,onShowPro]);

  return(
    <div style={{position:"fixed",bottom:14,right:14,zIndex:50,maxWidth:260}}>
      {open&&(
        <div style={{
          background:theme.surface,border:`1px solid ${theme.accent}22`,
          borderRadius:16,padding:"13px 15px",marginBottom:8,
          backdropFilter:"blur(12px)",
          boxShadow:`0 8px 30px rgba(0,0,0,0.4)`,
          animation:"fadeIn 0.2s ease",
        }}>
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:9}}>
            <span style={{fontSize:9,color:theme.textMuted,letterSpacing:2,fontFamily:"serif"}}>✦ SENSEI</span>
            {!isPro&&<span style={{fontSize:8,background:`${theme.accent}18`,color:theme.accent,padding:"1px 6px",borderRadius:50,letterSpacing:1}}>FREE: {2-uses} left</span>}
          </div>
          <p style={{fontSize:12,color:theme.text,lineHeight:1.75,fontFamily:"Georgia,serif",fontStyle:"italic",minHeight:42,margin:0}}>
            {loading?<span style={{color:theme.textMuted}}>Contemplating…</span>:advice}
          </p>
          <button onClick={()=>ask()} disabled={loading} style={{
            marginTop:9,background:theme.accentGlow,border:`1px solid ${theme.accent}28`,
            borderRadius:8,padding:"4px 11px",cursor:loading?"default":"pointer",
            color:theme.accent,fontSize:9,letterSpacing:1,fontFamily:"serif",
            opacity:loading?0.5:1,transition:"all 0.14s",
          }}>
            {!isPro&&uses>=2?"✦ Upgrade for more":"Ask guidance"}
          </button>
        </div>
      )}
      <button onClick={()=>{const no=!open;setOpen(no);if(no)ask("Player opened coach");}} style={{
        float:"right",background:open?theme.accent:theme.surface,
        border:`1px solid ${theme.accent}38`,
        borderRadius:"50%",width:44,height:44,
        cursor:"pointer",
        color:open?theme.btnPrimaryText:theme.accent,
        fontSize:19,display:"flex",alignItems:"center",justifyContent:"center",
        boxShadow:`0 4px 16px rgba(0,0,0,0.35)`,
        backdropFilter:"blur(8px)",transition:"all 0.18s",
      }}>🧘</button>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// COMBO FLASH
// ════════════════════════════════════════════════════════════════════════════

function ComboFlash({n,theme}){
  if(n<2)return null;
  return(
    <div style={{
      position:"fixed",top:"28%",left:"50%",transform:"translateX(-50%)",
      zIndex:100,pointerEvents:"none",
      animation:"comboAnim 0.9s ease forwards",textAlign:"center",whiteSpace:"nowrap",
    }}>
      <div style={{
        fontSize:32,fontFamily:"serif",letterSpacing:5,
        color:theme.accent,
        textShadow:`0 0 28px ${theme.accent},0 0 55px ${theme.accentGlow}`,
      }}>{n}× COMBO</div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// STATIC SCREENS
// ════════════════════════════════════════════════════════════════════════════

function Btn({onClick,children,theme,primary}){
  return(
    <button onClick={onClick} style={{
      background:primary?theme.btnPrimary:theme.surface,
      border:`1px solid ${primary?theme.accent+"50":theme.surfaceBorder}`,
      borderRadius:14,padding:"12px 16px",cursor:"pointer",
      color:primary?theme.btnPrimaryText:theme.text,
      fontSize:13,fontFamily:"serif",letterSpacing:1,
      transition:"opacity 0.15s",width:"100%",marginTop:8,
    }}
    onMouseEnter={e=>e.currentTarget.style.opacity="0.85"}
    onMouseLeave={e=>e.currentTarget.style.opacity="1"}
    >{children}</button>
  );
}

function BackBtn({onBack,theme}){
  return(
    <button onClick={onBack} style={{
      background:"none",border:"none",cursor:"pointer",
      color:theme.textMuted,fontSize:11,letterSpacing:3,
      fontFamily:"serif",marginBottom:18,display:"flex",alignItems:"center",gap:5,padding:0,
    }}>‹ BACK</button>
  );
}

function Title({theme,children}){
  return <h2 style={{fontFamily:"serif",color:theme.accent,letterSpacing:5,textAlign:"center",fontSize:17,marginBottom:22,fontWeight:400}}>{children}</h2>;
}

function Toggle({val,onChange,theme}){
  return(
    <button onClick={()=>onChange(!val)} style={{
      width:48,height:26,borderRadius:13,
      background:val?theme.accent:theme.surfaceLight,
      border:"none",cursor:"pointer",position:"relative",transition:"background 0.2s",flexShrink:0,
    }}>
      <div style={{
        position:"absolute",top:3,width:20,height:20,borderRadius:"50%",
        background:"#fff",transition:"left 0.18s",left:val?25:3,
        boxShadow:"0 2px 4px rgba(0,0,0,0.3)",
      }}/>
    </button>
  );
}

const ACH_DATA=[
  {id:"first_win",icon:"🌸",title:"First Light",desc:"Complete your first game"},
  {id:"combo5",   icon:"⚡",title:"Flow State", desc:"Achieve a 5× combo"},
  {id:"no_hint",  icon:"🎯",title:"Unguided",   desc:"Win without hints"},
  {id:"no_shuffle",icon:"🔮",title:"Pure Path", desc:"Win without shuffling"},
  {id:"speed3",   icon:"⏱",title:"Swift Mind", desc:"Win under 3 minutes"},
  {id:"wins10",   icon:"🏆",title:"Dedicated",  desc:"Win 10 games"},
  {id:"no_undo",  icon:"🌿",title:"Resolute",   desc:"Win without undo"},
  {id:"daily3",   icon:"📅",title:"Daily Ritual",desc:"Play 3 days in a row"},
];

function StatsScreen({onBack,theme}){
  const s=LS.get("mj_stats",{});
  const items=[
    ["Games Played",s.played||0],["Games Won",s.wins||0],
    ["Win Rate",s.played?Math.round((s.wins||0)/s.played*100)+"%":"—"],
    ["Best Time",s.fastestWin?fmt(s.fastestWin):"—"],
    ["High Score",s.highScore?s.highScore.toLocaleString():"—"],
    ["Max Combo",s.maxCombo||0],["Total Matches",s.totalMatches||0],["Daily Streak",s.dailyStreak||0],
  ];
  return(
    <div style={{padding:"18px 14px",maxWidth:440,margin:"0 auto",position:"relative",zIndex:1,minHeight:"100vh"}}>
      <BackBtn onBack={onBack} theme={theme}/>
      <Title theme={theme}>STATISTICS</Title>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
        {items.map(([l,v])=>(
          <div key={l} style={{background:theme.surface,borderRadius:14,padding:"14px 10px",border:`1px solid ${theme.surfaceBorder}`,textAlign:"center"}}>
            <div style={{fontSize:21,color:theme.accent,fontFamily:"serif",fontWeight:700}}>{v}</div>
            <div style={{fontSize:9,color:theme.textMuted,letterSpacing:2,marginTop:4}}>{l.toUpperCase()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AchievementsScreen({onBack,theme}){
  const done=new Set(LS.get("mj_ach",[]));
  return(
    <div style={{padding:"18px 14px",maxWidth:440,margin:"0 auto",position:"relative",zIndex:1,minHeight:"100vh"}}>
      <BackBtn onBack={onBack} theme={theme}/>
      <Title theme={theme}>ACHIEVEMENTS</Title>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {ACH_DATA.map(a=>(
          <div key={a.id} style={{
            background:theme.surface,borderRadius:14,padding:"11px 14px",
            border:`1px solid ${done.has(a.id)?theme.accent+"30":theme.surfaceBorder}`,
            display:"flex",gap:11,alignItems:"center",opacity:done.has(a.id)?1:0.42,
          }}>
            <span style={{fontSize:24,filter:done.has(a.id)?"none":"grayscale(1)"}}>{a.icon}</span>
            <div style={{flex:1}}>
              <div style={{color:done.has(a.id)?theme.accent:theme.textMuted,fontFamily:"serif",fontSize:13}}>{a.title}</div>
              <div style={{color:theme.textMuted,fontSize:10,marginTop:1}}>{a.desc}</div>
            </div>
            {done.has(a.id)&&<span style={{color:theme.jade,fontSize:15}}>✓</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsScreen({onBack,theme,relaxMode,setRelaxMode}){
  return(
    <div style={{padding:"18px 14px",maxWidth:440,margin:"0 auto",position:"relative",zIndex:1,minHeight:"100vh"}}>
      <BackBtn onBack={onBack} theme={theme}/>
      <Title theme={theme}>SETTINGS</Title>
      <div style={{background:theme.surface,borderRadius:14,padding:16,border:`1px solid ${theme.surfaceBorder}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{color:theme.text,fontFamily:"serif",fontSize:13}}>Relax Mode</div>
          <div style={{color:theme.textMuted,fontSize:10,marginTop:2}}>Play without a timer</div>
        </div>
        <Toggle val={relaxMode} onChange={setRelaxMode} theme={theme}/>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// GAME SCREEN
// ════════════════════════════════════════════════════════════════════════════

function GameScreen({theme,relaxMode,isPro,onMenu,onShowPro}){
  const[board,setBoard]=useState(()=>createBoard(TURTLE_LAYOUT));
  const total=useRef(TURTLE_LAYOUT.length);
  const[selected,setSelected]=useState(null);
  const[hints,setHints]=useState([]);
  const[vanishing,setVanishing]=useState(new Set());
  const[score,setScore]=useState(0);
  const[combo,setCombo]=useState(1);
  const[maxCombo,setMaxCombo]=useState(1);
  const[time,setTime]=useState(0);
  const[running,setRunning]=useState(true);
  const[history,setHistory]=useState([]);
  const[hintsLeft,setHintsLeft]=useState(5);
  const[shufflesLeft,setShufflesLeft]=useState(3);
  const[hintsUsed,setHintsUsed]=useState(0);
  const[shufflesUsed,setShufflesUsed]=useState(0);
  const[won,setWon]=useState(false);
  const[stuck,setStuck]=useState(false);
  const[flashCombo,setFlashCombo]=useState(0);
  const flags=useRef({hint:false,shuffle:false,undo:false});

  // Timer
  useEffect(()=>{
    if(!running||relaxMode||won)return;
    const id=setInterval(()=>setTime(t=>t+1),1000);
    return()=>clearInterval(id);
  },[running,relaxMode,won]);

  // Active map for exposure
  const activeMap=useMemo(()=>{
    const m={};board.forEach(t=>{if(!t.removed)m[t.uid]=t;});return m;
  },[board]);

  const handleClick=useCallback((tile,exposed)=>{
    if(!exposed||tile.removed||vanishing.has(tile.uid))return;
    setHints([]);
    if(!selected){setSelected(tile.uid);return;}
    if(selected===tile.uid){setSelected(null);return;}
    const selTile=board.find(t=>t.uid===selected);
    if(!selTile){setSelected(tile.uid);return;}

    if(tilesMatch(selTile,tile)){
      const pair=new Set([selTile.uid,tile.uid]);
      setVanishing(pair);
      setSelected(null);
      setTimeout(()=>{
        setBoard(prev=>{
          const next=prev.map(t=>pair.has(t.uid)?{...t,removed:true}:t);
          const rem=next.filter(t=>!t.removed).length;
          if(rem===0){setWon(true);setRunning(false);}
          else if(!hasMoves(next)){setStuck(true);}
          return next;
        });
        setVanishing(new Set());
        setCombo(c=>{
          const nc=c+1;
          setMaxCombo(m=>Math.max(m,nc));
          if(nc>=2){setFlashCombo(nc);setTimeout(()=>setFlashCombo(0),900);}
          setScore(s=>s+100*(nc>=2?nc:1));
          return nc;
        });
        setHistory(h=>[...h.slice(-20),{board:board.map(t=>({...t})),score,combo}]);
      },300);
    }else{
      setCombo(1);
      setSelected(tile.uid);
    }
  },[selected,board,score,combo,vanishing]);

  const doHint=()=>{
    if(!isPro&&hintsLeft<=0)return;
    const p=findHint(board);if(!p)return;
    setHints(p);flags.current.hint=true;
    if(!isPro)setHintsLeft(h=>h-1);
    setHintsUsed(h=>h+1);
    setTimeout(()=>setHints([]),2500);
  };

  const doShuffle=useCallback(()=>{
    if(!isPro&&shufflesLeft<=0)return;
    const active=board.filter(t=>!t.removed);
    const types=shuffleArr(active.map(t=>({id:t.id,suit:t.suit,label:t.label,sublabel:t.sublabel,color:t.color})));
    let ai=0;
    setBoard(prev=>prev.map(t=>t.removed?t:{...t,...types[ai++]}));
    flags.current.shuffle=true;
    if(!isPro)setShufflesLeft(s=>s-1);
    setShufflesUsed(s=>s+1);
    setStuck(false);
  },[board,isPro,shufflesLeft]);

  const doUndo=()=>{
    if(!history.length)return;
    const last=history[history.length-1];
    setBoard(last.board);setScore(last.score);setCombo(last.combo);
    setHistory(h=>h.slice(0,-1));
    flags.current.undo=true;setWon(false);setStuck(false);
  };

  // Save stats on win
  useEffect(()=>{
    if(!won)return;
    const s=LS.get("mj_stats",{});
    s.played=(s.played||0)+1;s.wins=(s.wins||0)+1;
    s.highScore=Math.max(s.highScore||0,score);
    s.maxCombo=Math.max(s.maxCombo||0,maxCombo);
    s.totalMatches=(s.totalMatches||0)+Math.floor(total.current/2);
    if(!relaxMode)s.fastestWin=Math.min(s.fastestWin||9999,time);
    LS.set("mj_stats",s);
    const ach=new Set(LS.get("mj_ach",[]));
    if(s.wins>=1)ach.add("first_win");
    if(s.maxCombo>=5)ach.add("combo5");
    if(!flags.current.hint)ach.add("no_hint");
    if(!flags.current.shuffle)ach.add("no_shuffle");
    if(!flags.current.undo)ach.add("no_undo");
    if(!relaxMode&&time<180)ach.add("speed3");
    if(s.wins>=10)ach.add("wins10");
    LS.set("mj_ach",[...ach]);
  },[won]);

  const reset=()=>{
    setBoard(createBoard(TURTLE_LAYOUT));
    setSelected(null);setHints([]);setVanishing(new Set());
    setScore(0);setCombo(1);setMaxCombo(1);setTime(0);setRunning(true);
    setHistory([]);setHintsLeft(5);setShufflesLeft(3);
    setHintsUsed(0);setShufflesUsed(0);setWon(false);setStuck(false);
    flags.current={hint:false,shuffle:false,undo:false};
  };

  const tilesLeft=board.filter(t=>!t.removed).length;

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100vh",overflow:"hidden",position:"relative",zIndex:1}}>
      <HUD
        score={score} combo={combo} time={time}
        tilesLeft={tilesLeft} total={total.current}
        relaxMode={relaxMode} isPro={isPro} theme={theme}
        onHint={doHint} onShuffle={doShuffle} onUndo={doUndo} onMenu={onMenu}
        hintsLeft={hintsLeft} shufflesLeft={shufflesLeft}
      />
      <Board board={board} selected={selected} hints={hints} vanishing={vanishing} onTileClick={handleClick} theme={theme}/>
      <ComboFlash n={flashCombo} theme={theme}/>
      <Sensei theme={theme} isPro={isPro} board={board} time={time} combo={maxCombo} hintsUsed={hintsUsed} shufflesUsed={shufflesUsed} onShowPro={onShowPro}/>
      {won&&<WinOverlay score={score} time={time} combo={maxCombo} theme={theme} onAgain={reset} onMenu={onMenu}/>}
      {stuck&&!won&&<StuckOverlay theme={theme} isPro={isPro} onShuffle={()=>{doShuffle();setStuck(false);}} onMenu={onMenu} shufflesLeft={shufflesLeft}/>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ════════════════════════════════════════════════════════════════════════════

export default function App(){
  const[splashDone,setSplashDone]=useState(false);
  const[screen,setScreen]=useState("menu");
  const[themeKey,setThemeKey]=useState("zenTemple");
  const[relaxMode,setRelaxMode]=useState(false);
  const[isPro,setIsPro]=useState(()=>LS.get("mj_pro",false));
  const[showPro,setShowPro]=useState(false);
  const theme=THEMES[themeKey];

  const handleUpgrade=()=>{setIsPro(true);LS.set("mj_pro",true);setShowPro(false);};

  const setTheme=(key)=>{
    if(THEMES[key].proOnly&&!isPro){setShowPro(true);return;}
    setThemeKey(key);
  };

  return(
    <div style={{minHeight:"100vh",background:theme.bgGrad,color:theme.text,fontFamily:"Georgia,serif",position:"relative",overflowX:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:${theme.accent}38;border-radius:2px}
        button:focus{outline:none}
        @keyframes logoFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @keyframes fadeIn{from{opacity:0;transform:scale(0.96)}to{opacity:1;transform:scale(1)}}
        @keyframes bounceIn{0%{transform:scale(0.3)}60%{transform:scale(1.15)}100%{transform:scale(1)}}
        @keyframes tileVanish{0%{transform:scale(1);opacity:1}45%{transform:scale(1.2) rotate(8deg);opacity:0.7}100%{transform:scale(0.05) rotate(25deg);opacity:0}}
        @keyframes comboFlash{0%{opacity:0.5}100%{opacity:1}}
        @keyframes comboAnim{0%{opacity:0;transform:translateX(-50%) scale(0.4) translateY(18px)}25%{opacity:1;transform:translateX(-50%) scale(1.06) translateY(0)}70%{opacity:1;transform:translateX(-50%) scale(1)}100%{opacity:0;transform:translateX(-50%) scale(0.9) translateY(-16px)}}
      `}</style>

      {!splashDone&&<Splash theme={theme} onDone={()=>setSplashDone(true)}/>}
      <Particles color={theme.particle}/>

      {splashDone&&screen==="menu"&&(
        <MainMenu theme={theme} themeKey={themeKey} setThemeKey={setTheme}
          isPro={isPro} onStart={()=>setScreen("game")}
          onShowPro={()=>setShowPro(true)}
          onStats={()=>setScreen("stats")}
          onAchievements={()=>setScreen("achievements")}
          onSettings={()=>setScreen("settings")}
        />
      )}
      {splashDone&&screen==="game"&&(
        <GameScreen theme={theme} relaxMode={relaxMode} isPro={isPro}
          onMenu={()=>setScreen("menu")} onShowPro={()=>setShowPro(true)}/>
      )}
      {splashDone&&screen==="stats"&&<StatsScreen onBack={()=>setScreen("menu")} theme={theme}/>}
      {splashDone&&screen==="achievements"&&<AchievementsScreen onBack={()=>setScreen("menu")} theme={theme}/>}
      {splashDone&&screen==="settings"&&<SettingsScreen onBack={()=>setScreen("menu")} theme={theme} relaxMode={relaxMode} setRelaxMode={setRelaxMode}/>}

      {showPro&&<ProModal theme={theme} isPro={isPro} onClose={()=>setShowPro(false)} onUpgrade={handleUpgrade}/>}
    </div>
  );
}
