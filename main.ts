import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';import min2 from './adaptive.cjs';import {solve as fallback} from './twophase.mjs';import {Cube,parseMoves,moveName} from './cube.mjs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
min2.initFull();
let states=readdirSync(I).sort().map(id=>{let s=readFileSync(join(I,id,'cube.txt'),'utf8').trim();return {id,s,c:Cube.fromFacelets(s),best:null,work:0};});
const totalLimit=110000000;
let total=0;
function run(x,options,limit,probes,improve){
 if(total>=totalLimit)return;
 const q=new min2.Search();Object.assign(q,options);q.work=0;q.workLimit=Math.min(limit,totalLimit-total);
 const maxDepth=x.best?x.best.length-1:21;
 if(maxDepth<1)return;
 const r=q.solution(x.s,maxDepth,probes,improve?probes:0);
 total+=q.work;x.work+=q.work;
 if(r.startsWith('Error'))return;
 const a=parseMoves(r);
 if(a&&(!x.best||a.length<x.best.length)&&x.c.clone().apply(a).isSolved())x.best=a;
}
for(let x of states){run(x,{},1200000,8000,true);if(!x.best)run(x,{},4000000,100000,false);if(!x.best){const a=fallback(x.c,{maxLength:22,first:true,nodes:1500000}).moves;if(a&&x.c.clone().apply(a).isSolved())x.best=a;else throw Error('No valid initial solution');}}
const sorted=()=>states.slice().sort((a,b)=>b.best.length-a.best.length||a.work-b.work||(a.id<b.id?-1:a.id>b.id?1:0));
for(let x of sorted())if(x.best.length>16)run(x,{},6000000,100000,false);
for(let x of sorted())if(x.best.length>17)run(x,{minP1:5,allowOpposite:true,maxPre:8},3500000,100000,false);
for(let x of sorted())if(x.best.length>17)run(x,{minP1:6,axisStart:3,maxPre:9},3500000,100000,false);
for(let p of [3,4,5,2,6]){
 for(let d of [12,13,11,14]){
  for(let x of sorted())if(x.best.length>17&&d<x.best.length-1&&d-p>=5){
   const axis=(p+d)%6;
   run(x,{minP1:5,allowOpposite:true,minPre:p,maxPre:p,startLen:d,endLen:d,axisStart:axis},750000,100000,false);
  }
 }
}
for(let x of states){if(!x.c.clone().apply(x.best).isSolved())throw Error('Invalid solution');mkdirSync(join(O,x.id),{recursive:true});writeFileSync(join(O,x.id,'solution.txt'),x.best.map(moveName).join(' ')+'\n');}
