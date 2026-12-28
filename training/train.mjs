// Training per Selbstspiel (Evolutionsstrategie). Aufrufe siehe LIESMICH.md
import {pool,NC,NT,size,rng,gauss,fresh,save,load,rate,RUNS} from './lib.mjs';import fs from 'fs';
const [what='hilfe',...a]=process.argv.slice(2),arg=(n,d)=>{const i=a.indexOf('--'+n);return i<0?d:a[i+1]},MIN=+arg('min',10);
const sum=(l,f)=>l.reduce((x,y)=>x+f(y),0);
export async function train(P,{kind,mode,lv,name,minutes,seed=1,start,other,log=true}){const L=kind=='c'?NC:NT,N=kind=='c'?size(L):NT,lvl=lv?[lv]:[1,2,3],R=rng(seed*977),PAIR=kind=='c'?12:8,EP=kind=='c'?6:{dm:2,tdm:3,zone:2,sd:2}[mode],SIG=kind=='c'?.14:.4,LR=kind=='c'?.07:.13;
 let w=start?.slice()||(kind=='c'?fresh(L,seed):new Array(N).fill(0)),mo=new Float64Array(N),ve=new Float64Array(N),t=0,best=null,hist=[],past=[];const oc=l=>other?.[l]||null,wrap=(x,l)=>kind=='c'?{c:x,s:null}:{c:oc(l),s:x},base=l=>kind=='c'?{c:null,s:null}:{c:oc(l),s:null};
 // Gegner: feste Regeln, fruehere Staende, und das aktuelle Netz selbst
 const foe=(g,e,l)=>{const r=(g*31+e*17)%10;return past.length&&r<5?wrap(past[(g+e)%past.length],l):r<7&&t>3?wrap(w,l):base(l)};
 const jobs=(x,g,n,s0,opp)=>{const J=[];for(let e=0;e<n;e++)for(const f of[0,1]){const l=lvl[(s0+e)%lvl.length];J.push({kind:kind=='c'?'fight':'game',mode,seed:s0+e,lv:l,nets:[wrap(x,l),opp?opp(l):foe(g,e,l)],flip:f})}return J};
 const valid=async(x,n=kind=='c'?90:mode=='sd'?24:36)=>{const Q=[];for(let i=0;i<n;i+=6)Q.push(P.run(jobs(x,0,6,900000+i,base)));const r=(await Promise.all(Q)).flat();return{r:sum(r,y=>y.r)/r.length,...rate(r)}};
 const t0=Date.now();const keep=async()=>{const v=await valid(w);hist.push({gen:t,min:+((Date.now()-t0)/6e4).toFixed(1),...v,r:+v.r.toFixed(3)});if(!best||v.r>best.v.r)best={v,w:w.slice(),gen:t};save(name+'.json',{kind,mode,lv,gen:t,best:best.w.map(q=>+q.toFixed(4)),last:w.map(q=>+q.toFixed(4)),hist});if(log)console.log(name,JSON.stringify(hist.at(-1)))};
 await keep();while((Date.now()-t0)/6e4<minutes){const s0=100000+seed*50000+t*EP,E=[],Q=[];for(let i=0;i<PAIR;i++){const e=Float64Array.from({length:N},()=>gauss(R));E.push(e);for(const s of[1,-1])Q.push(P.run(jobs(w.map((q,k)=>q+s*SIG*e[k]),t,EP,s0)))}
  const F=(await Promise.all(Q)).map(r=>sum(r,y=>y.r)/r.length),ord=F.map((f,i)=>[f,i]).sort((a,b)=>a[0]-b[0]),rk=[];ord.forEach(([,i],k)=>rk[i]=k/(F.length-1)-.5);t++;
  for(let k=0;k<N;k++){let g=0;for(let i=0;i<PAIR;i++)g+=(rk[2*i]-rk[2*i+1])*E[i][k];g=g/(PAIR*SIG)-.004*w[k];mo[k]=.9*mo[k]+.1*g;ve[k]=.99*ve[k]+.01*g*g;w[k]+=LR*(mo[k]/(1-.9**t))/(Math.sqrt(ve[k]/(1-.99**t))+1e-6)}
  if(t%12==0){past.push(w.slice());if(past.length>5)past.shift()}if(t%8==0)await keep()}await keep();return best}
const nm=(k,m,l)=>k=='c'?`kampf-${l}`:`strategie-${m}`;
if(what=='kampf'||what=='strategie'||what=='alles'){const P=pool(),J=[];
 if(what!='strategie')for(const l of arg('stufe')?[+arg('stufe')]:[1,2,3])J.push({kind:'c',lv:l});if(what!='kampf')for(const m of arg('modus')?[arg('modus')]:['dm','tdm','zone','sd'])J.push({kind:'s',mode:m});
 for(const j of J){const name=nm(j.kind,j.mode,j.lv),old=a.includes('--weiter')?load(name+'.json')?.best:null;const other=j.kind=='s'?Object.fromEntries([1,2,3].map(l=>[l,load(`kampf-${l}.json`)?.best])):null;await train(P,{...j,other,name,minutes:MIN,seed:+arg('seed',1),start:old})}P.close()}
else if(what=='test'||what=='uebernehmen'){await import('./pruefen.mjs')}
else if(what!='hilfe'||1){if(!process.argv[1].endsWith('train.mjs')||what!='hilfe'){}else console.log(fs.readFileSync(new URL('./LIESMICH.md',import.meta.url),'utf8'))}
