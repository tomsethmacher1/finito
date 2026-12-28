import {fork} from 'child_process';import os from 'os';import path from 'path';import {fileURLToPath} from 'url';import fs from 'fs';
export const DIR=path.dirname(fileURLToPath(import.meta.url)),RUNS=path.join(DIR,'runs');fs.mkdirSync(RUNS,{recursive:true});
export const NC=[24,10,11],NT=75,size=([i,h,o])=>i*h+h*o;
export function pool(n=+process.env.KERNE||os.cpus().length){const w=[...Array(n)].map(()=>{const p=fork(path.join(DIR,'worker.mjs'));p.busy=0;return p}),wait=new Map();let id=0;const q=[];const kick=()=>{for(const p of w)while(p.busy<1&&q.length){const j=q.shift();p.busy++;wait.set(j.id,{...j,p});p.send({id:j.id,jobs:j.jobs})}};for(const p of w)p.on('message',m=>{const j=wait.get(m.id);wait.delete(m.id);p.busy--;j.done(m.out);kick()});
 return{run:jobs=>new Promise(done=>{q.push({id:++id,jobs,done});kick()}),close(){w.forEach(p=>p.kill())}}}
export const rng=s=>()=>{s=(s+0x6d2b79f5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
// Start: erste Schicht zufaellig, Ausgaenge null. Damit spielt das neue Netz genau wie die festen Regeln
export function fresh([I,H,O],seed){const r=rng(seed),w=[];for(let i=0;i<I*H;i++)w.push(gauss(r)*.55);for(let i=0;i<H*O;i++)w.push(0);return w}
export const save=(f,o)=>fs.writeFileSync(path.join(RUNS,f),JSON.stringify(o)),load=f=>{try{return JSON.parse(fs.readFileSync(path.join(RUNS,f),'utf8'))}catch{return null}};
// Vertrauensbereich der Siegquote aus unabhaengigen Startpaaren (gleicher Start, einmal je Seite)
export function rate(res){const p=[];for(let i=0;i+1<res.length;i+=2)p.push((res[i].win+res[i+1].win)/2);const n=p.length,m=p.reduce((a,b)=>a+b,0)/n,v=p.reduce((a,b)=>a+(b-m)**2,0)/(n-1),e=1.96*Math.sqrt(v/n);return{win:+m.toFixed(4),lo:+(m-e).toFixed(4),hi:+(m+e).toFixed(4),n:res.length}}
