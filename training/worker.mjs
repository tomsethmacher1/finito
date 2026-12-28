import {fight,game} from './play.mjs';
process.on('message',({id,jobs})=>{const out=[];for(const j of jobs)out.push(j.kind=='fight'?fight(j):game(j));process.send({id,out})});
