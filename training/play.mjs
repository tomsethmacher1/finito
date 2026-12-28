// Ein Match (oder eine Kampfszene) spielen und bewerten. Seite 0 = Kandidat, Seite 1 = Gegner
import {sim} from './sim.mjs';
const DT=.04;export const MODES=['dm','tdm','zone','sd'];
const small=[0,1,2,3],big=[4,6,4,6];
// Kampfszene: kleine Teams treffen auf echten Maps in 9 bis 32 m Abstand aufeinander
export function fight({seed,lv,nets,flip}){const r=seed*7919%1000,n=[2,2,4,4,6][seed%5],map=r%8;let was=new Map();sim.scen=null;
 sim.start({mode:'tdm',map,lv,n,seed,nets,flip,time:9999});const hp=new Map(),B=[...sim.bots.values()];let place=()=>{for(const b of B){if(b.alive&&!was.get(b.id)){const foes=B.filter(o=>o.alive&&was.get(o.id)&&o.side!==b.side),f=foes[Math.floor(sim.random()*foes.length)]||{x:0,y:0,z:0};let best=null;for(let i=0;i<30;i++){const p=sim.nodeRnd(),d=Math.hypot(p[0]-f.x,p[2]-f.z);if(d>9&&d<32){best=p;if(sim.random()<.4)break}}if(best){b.x=best[0];b.y=best[1];b.z=best[2];b.prot=sim.now+.4;b.ult=sim.random()<.35?6:0;b.cd=sim.now+sim.random()*4;b.hp=sim.random()<.25?35+sim.random()*60:100;const o=foes[0];if(o){b.lk={x:o.x+sim.random()*8-4,y:o.y,z:o.z+sim.random()*8-4,t:sim.now};o.lk||={x:b.x+sim.random()*8-4,y:b.y,z:b.z+sim.random()*8-4,t:sim.now}}}}was.set(b.id,b.alive)}};
 sim.scen=place;const T=40;let dmg=[0,0];for(const b of B)hp.set(b.id,100);for(let t=0;t<T;t+=DT){sim.step(DT);for(const b of B){const h=b.alive?b.hp:0,o=hp.get(b.id);if(h<o)dmg[1-b.side]+=o-h;hp.set(b.id,h)}}sim.scen=null;
 const k=[0,0],d=[0,0],uk=[0,0];for(const b of B){k[b.side]+=b.S.k;d[b.side]+=b.S.d;uk[b.side]+=b.S.uk}
 return{r:((k[0]-k[1])+.003*(dmg[0]-dmg[1]))/Math.sqrt(n),k,d,uk,dmg,win:k[0]>k[1]?1:k[0]<k[1]?0:.5}}
// Ganzes Match nach den Siegbedingungen des Modus. Der Sieg zaehlt am meisten
export function game({seed,lv,nets,flip,mode}){const M=mode=='sd'?big:small,map=M[seed%4],n=mode=='sd'?[6,8][(seed>>2)%2]:mode=='tdm'?4:6;sim.scen=null;sim.start({mode,map,lv,n,seed,nets,flip});let i=0;const g=[{},{}],obj=[0,0];let pl=null,lz=null;
 while(sim.match.ph=='play'&&i<60000){const b0=sim.match.sd?.b?.s;sim.step(DT);i++;const q=sim.match.sd;if(q&&q.b.s!==b0){if(q.b.s==2)obj[sim.bots.get(q.b.by)?.side??0]++;if(q.b.s==3)obj[[...sim.bots.values()].find(b=>sim.match.tm[b.id]===1-q.at)?.side??0]++}}
 const m=sim.match,B=[...sim.bots.values()],k=[0,0],d=[0,0],sc=[0,0];for(const b of B){k[b.side]+=b.S.k;d[b.side]+=b.S.d;if(mode=='zone')sc[b.side]+=(m.zp[b.id]||0);for(const x in b.S.goal)g[b.side][x]=(g[b.side][x]||0)+b.S.goal[x]}
 let win=.5,mar=0;if(mode=='dm'||mode=='zone'){win=sim.bots.get(m.win)?.side===0?1:0;mar=mode=='dm'?(k[0]-k[1])/(1.5*sim.LIM[0]):(sc[0]-sc[1])/(1.5*sim.ZL)}else{const t0=B.find(b=>b.side===0),t=m.tm[t0.id];const s=mode=='sd'?m.sd.w:m.ts;mar=(s[t]-s[1-t])/(mode=='sd'?sim.SDW:sim.LIM[1]);win=m.win===''?.5:+m.win===t?1:0}
 if(mode=='zone'){obj[0]=sc[0];obj[1]=sc[1]}return{r:(win*2-1)+1.2*Math.max(-1,Math.min(1,mar)),win,mar,k,d,obj,goal:g,t:i*DT,map,n}}
