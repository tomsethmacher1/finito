// Finito-Simulation ohne Grafik: nimmt die echten Regeln aus dem gebauten Spielcode (src/*.js)
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const DIR=path.dirname(fileURLToPath(import.meta.url)),SRC=path.join(DIR,'regeln');
const rd=f=>fs.readFileSync(path.join(SRC,f),'utf8');
// Datei in Bloecke teilen: neue Anweisung beginnt am Zeilenanfang
const blocks=t=>{const o=[];for(const l of t.split('\n'))if(/^[\s}]/.test(l)&&o.length)o[o.length-1]+='\n'+l;else o.push(l);return o};
const B={b:blocks(rd('b.js')),c:blocks(rd('c.js')),d:blocks(rd('d.js'))};
const get=(f,start)=>{const r=B[f].filter(x=>x.startsWith(start));if(r.length!==1)throw Error(`Regelcode nicht eindeutig: ${f} "${start}" (${r.length})`);return r[0]};
const F=n=>'function '+n+'(';
const okill=get('d',F('onKill'));for(const s of ["q.k++;q.lvl=min(20,q.lvl+1);q.ult++","match.ts[a.team]=(match.ts[a.team]||0)+1"])if(!okill.includes(s))throw Error('onKill hat sich geaendert, bitte sim.mjs anpassen');
const code=[
 get('b',F('ray')),get('b','const sees='),
 get('c','const W=['),get('c','const WC='),get('c','const HERO=['),
 get('d','let zn=false'),get('d','const LIM='),get('d','const foe='),get('d','const GR='),get('d',F('floorAt')),get('d',F('solve')),get('d',F('ceil')),get('d',F('move')),
 get('d',F('rayMan')),get('d','const targets='),get('d','const MR='),get('d','const SR='),get('d',F('cast')),get('d',F('ultTick')),get('d',F('shockTick')),get('d',F('abilityFx')),
 get('d',F('receive')),get('d',F('hostTick')),get('d','const SHD='),get('d','const SP='),
 ...['const SDW=','const sdNew=','const siteAt=',F('sdEnd'),F('sdGive'),F('sdHost'),F('sdPlant'),F('sdDefuse')].map(x=>get('d',x)),
].join('\n');
// Beschleunigung: nur Hindernisse in der Naehe pruefen; Ergebnis bleibt gleich
const swap=(t,a,b)=>{if(!t.includes(a))throw Error('Beschleunigung passt nicht: '+a);return t.split(a).join(b)};
let fast=code;const sw1=(n,f,a,b)=>{const o=get(f,F(n));fast=fast.replace(o,()=>swap(o,a,b))};
sw1('ray','b','of cols){','of rayC(ox,oz,dx,dz,far)){');sw1('floorAt','d','of cols)','of nearC(x,z))');sw1('solve','d','of cols)','of nearC(e.x,e.z))');sw1('ceil','d','of cols)','of nearC(e.x,e.z))');
const all=rd('d.js'),i0=all.indexOf('/* ================= Bots ================= */'),i1=all.indexOf('/* ================= Hauptschleife ================= */');
const bots=all.slice(i0,i1).replace('btSync();if(!bots.size)','if(!bots.size)');if(bots===all.slice(i0,i1))throw Error('btSync nicht gefunden');
const inz=get('d','const pts2=');
const lo=get('d',F('lerpOthers')),gleit=lo.slice(lo.indexOf('e.age+=dt'),lo.indexOf('e.pitch=lerp('))+'e.pitch=lerp(e.pitch,e.tp,k);';if(!gleit.startsWith('e.age+=dt')||gleit.length<200)throw Error('lerpOthers hat sich geaendert');
const MAPS=JSON.parse(fs.readFileSync(path.join(DIR,'maps.json'),'utf8'));
const stub=['scene','S','cam','camera','announce','say','burst','puff','wave','rift','windRing','makeArrow','makeDragon','shellTick','bloodTick','stormTick','fxUlt','auras','dcTick','popDc','domeM','wallM','CRK','canvas','finU','ac','lpF','fxo','remoteShot','readDc','dropDc','ragEnd','takePotX','dcBoom','changed','hurtMe','bindMe','gotAim','lockon','innerWidth','innerHeight','tex','poseActor','actorX','impact','chainG','chainM','castAll','pulses','showX','$','document','setTimeout','esc','muted','noteKill','ULT'];
const mk=new Function('MAPS','STUB','EXT',`"use strict";
const {min,max,abs,floor,sqrt,hypot,sin,cos,PI}=Math;const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
let rs=1;const random=()=>{rs=(rs+0x6d2b79f5)|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rnd=(a,b)=>a+random()*(b-a),f2=v=>Math.round(v*100)/100,f3=v=>Math.round(v*1000)/1000;
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}clone(){return new V3(this.x,this.y,this.z)}addScaledVector(d,t){this.x+=d.x*t;this.y+=d.y*t;this.z+=d.z*t;return this}applyEuler(){return this}add(){return this}}
const THREE=new Proxy({Vector3:V3},{get:(t,k)=>t[k]||STUB}),PI2=PI*2;
${stub.map(s=>`let ${s}=STUB;`).join('')}
const HSK=c=>5+(c||0),hid=()=>false;esc=v=>String(v);document={hidden:false};
const cols=[];let curMap=0,AR=70,HX=0,HZ=0,now=0,host=true,mode=0,playing=true,show=null,hi=null,vic=null,rep=null,cutF=null,lonely=0,joinT=0,claimAt=0,seq=1,evs=[],recE=[],sdK='',spk=null,TIME_=0,trig=false;
let arrows=[],drakes=[],waves=[],shake=0;const crkP=[0,1].map(()=>({visible:false,position:{set(){}},rotation:{},material:{},userData:{l:0}}));let crI=0;const dragons=[0,1].map(()=>({visible:false,position:{set(){}},rotation:{},userData:{tick(){}}}));
const DR=5,cfg={},CFG=MAPS.map(m=>m.cfg),SP_=0,POT=[],others=new Map(),seen=new Map();
const me={id:'me',x:9999,y:0,z:9999,vx:0,vy:0,vz:0,yaw:0,pitch:0,duck:0,alive:false,castT:0,root:0,lady:0,daze:0,mute:0,aim:0,prot:0,rdy:false};
const ents=()=>[...others.values()],byId=id=>others.get(id),gV=()=>0,net={peers:()=>[]},lockonX=0;let match={};
const STAT=EXT.stat={};
const takePot=i=>{const q=POT[i];if(q)q.t=now+(SQ()?999:20)};
function onKill(k,v,head,w){const a=byId(k),b=byId(v);if(!a||!b)return;if(bots.has(a.id)&&a!==b){const q=bots.get(a.id);q.k++;q.lvl=min(20,q.lvl+1);q.ult++;if(q.cls==0)q.boost=now+3;q.S.k++;if(w>4)q.S.uk++}if(bots.has(b.id))bots.get(b.id).S.d++;if(!sd&&match.ph=='play')match.ts[a.team]=(match.ts[a.team]||0)+1}
${process.env.SLOW?code:fast}
${inz}
${bots}
const BS=3,GW=48,grids={};let grid=null,stamp=1;const none=[];const nearC=(x,z)=>grid[(floor(x/BS)+24)*GW+floor(z/BS)+24]||none,rayB=[];
function gridOf(k){if(grids[k])return grids[k];const g=[];for(const c of cols){const r=1.3,x0=c.b?c.x0:c.x-c.r,x1=c.b?c.x1:c.x+c.r,z0=c.b?c.z0:c.z-c.r,z1=c.b?c.z1:c.z+c.r;for(let i=max(0,floor((x0-r)/BS)+24);i<=min(GW-1,floor((x1+r)/BS)+24);i++)for(let j=max(0,floor((z0-r)/BS)+24);j<=min(GW-1,floor((z1+r)/BS)+24);j++)(g[i*GW+j]??=[]).push(c)}return grids[k]=g}
function rayC(ox,oz,dx,dz,far){const S=++stamp,o=rayB;o.length=0;let i=floor(ox/BS)+24,j=floor(oz/BS)+24;const si=dx>0?1:-1,sj=dz>0?1:-1,ax=abs(dx)>1e-9?BS/abs(dx):1e9,az=abs(dz)>1e-9?BS/abs(dz):1e9;let tx=abs(dx)>1e-9?((dx>0?(i-23)*BS:(i-24)*BS)-ox)/dx:1e9,tz=abs(dz)>1e-9?((dz>0?(j-23)*BS:(j-24)*BS)-oz)/dz:1e9,t=0;while(t<=far&&i>=0&&j>=0&&i<GW&&j<GW){const l=grid[i*GW+j];if(l)for(const c of l)if(c.st!==S){c.st=S;o.push(c)}if(tx<tz){t=tx;tx+=ax;i+=si}else{t=tz;tz+=az;j+=sj}}return o}
const navs={};
function setMap(k){curMap=k;const m=MAPS[k];cols.length=0;for(const c of m.cols)cols.push(c);HX=m.hx;HZ=m.hz;grid=gridOf(k);ZONES.splice(0,99,...m.cfg.zone);POT.length=0;for(const p of m.cfg.pot)POT.push({p,t:0});nav=navs[k]||null;if(!nav){navBuild();navs[k]=nav}}
// Ein Match vorbereiten: o={mode:'dm'|'tdm'|'zone'|'sd',map,lv,n,seed,side(i)->Netze}
function start(o){rs=(o.seed*2654435761)|0;now=100;arrows=[];drakes=[];shocks.length=0;others.clear();seen.clear();bots.clear();btOld.clear();evs=[];bseq=0;host=true;lonely=0;zn=o.mode=='zone';sd=o.mode=='sd'?(o.n>>1):0;mode=o.mode=='tdm'||o.mode=='sd'||o.team?1:0;setMap(o.map);
 match={id:o.seed%1000+1,ph:'play',rem:o.time||TIME,bl:o.lv,tm:{},ts:[0,0],map:o.map,z:floor(random()*ZONES.length),zt:ZT,zp:{},win:'',sd:null};if(sd)match.sd=sdNew();sdK=match.id+':0';
 for(let i=1;i<=o.n;i++){const id='bot'+i,b={id,name:'B'+i,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,duck:0,ground:true,lift:0,hp:100,sh:0,alive:false,k:0,d:0,lvl:0,ult:0,cls:[0,1,2,4][floor(random()*4)],sk:i%4,wc:random()<.5?0:1,w:0,mag:0,resp:now,prot:0,mid:match.id,evs:[],path:null,pi:0,goal:null,think:0,see:0,tg:null,lk:null,ex:0,ey:0,cd:now+4+random()*6,sdS:'',bot:1,S:{k:0,d:0,uk:0,dg:0,dt:0,plant:0,defuse:0,zone:0,goal:{},near:0,eng:0,engN:0}};b.w=WC[b.wc].w;b.mag=W[b.w].mag;const s=o.team||mode?((i-1)%2)^(o.flip?1:0):i%2^(o.flip?1:0);b.side=s;b.nc=o.nets[s].c;b.ns=o.nets[s].s;b.st_=b.S.goal;if(mode)match.tm[id]=(i-1)%2;b.q=btPack(b);bots.set(id,b)}
 // Teams stehen vorher fest: ungerade Nummern Team 0; bei flip tauschen die Netze die Teams
 for(const b of bots.values())if(mode)b.side=match.tm[b.id]^(o.flip?1:0),b.nc=o.nets[b.side].c,b.ns=o.nets[b.side].s;opt=o}
let opt=null;let SCEN=null;
// Andere Spieler gleiten wie im echten Spiel zu ihrer gemeldeten Position (aus lerpOthers)
function bewegen(dt){for(const e of others.values()){${gleit}}}
function step(dt){now+=dt;if(sd&&match.sd)sdK=match.id+':'+match.sd.r;const k0=match.sd?.r;bewegen(dt);receive(dt);if(SCEN)SCEN();ultTick(dt);shockTick(dt);if(match.sd&&match.sd.r!==k0){for(const p of POT)p.t=0;arrows=[];drakes=[]}}
return{start,step,get match(){return match},bots,others,get now(){return now},ents,CFG,W,setPos(f){for(const b of bots.values())f(b)},btNearP:(p,r)=>btNear(p,r),nav:()=>nav,sees,nodeRnd:()=>{const n=floor(random()*nav.x.length);return[nav.x[n],nav.y[n],nav.z[n]]},random,LIM,ZL,SDW,set scen(v){SCEN=v}}`
);

const D=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:D,apply:()=>D,construct:()=>D,set:()=>true,has:()=>true});
export const EXT={};export const sim=mk(MAPS,D,EXT);
