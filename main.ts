import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
// Original driver: six axis views, inverse search and deterministic staged work.
// Facelet bases in URFDLB order (normal, screen-right, screen-down).
const basis=[
 [[0,1,0],[1,0,0],[0,0,1]],
 [[1,0,0],[0,0,-1],[0,-1,0]],
 [[0,0,1],[1,0,0],[0,-1,0]],
 [[0,-1,0],[1,0,0],[0,0,-1]],
 [[-1,0,0],[0,0,1],[0,-1,0]],
 [[0,0,-1],[-1,0,0],[0,-1,0]]
];
const faces='URFDLB';
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const views=[];
for (const y of basis.map(b=>b[0])) for(const z of basis.map(b=>b[0])){
 if(dot(y,z)!==0)continue;
 const x=cross(y,z);
 const rot=v=>[dot(v,x),dot(v,y),dot(v,z)];
 const fm=basis.map(b=>basis.findIndex(n=>dot(n[0],rot(b[0]))===1));
 const inv=Array(6);fm.forEach((v,i)=>inv[v]=i);
 const ix=[];
 for(let i=0;i<54;i++){
  let f=(i/9)|0,r=((i%9)/3)|0,c=i%3;
  const [n,u,d]=basis[f]; const p=rot(n.map((v,j)=>v+(c-1)*u[j]+(r-1)*d[j]));
  const [nn,uu,dd]=basis[fm[f]];
  ix.push(fm[f]*9+(dot(p,dd)+1)*3+dot(p,uu)+1);
 }
 views.push({fm,inv,ix});
}
function rotate(s,v){const out=Array(54);for(let i=0;i<54;i++)out[v.ix[i]]=faces[v.fm[faces.indexOf(s[i])]];return out.join('');}
function inverse(c){const r=new Cube();for(let i=0;i<8;i++){r.cp[c.cp[i]]=i;r.co[c.cp[i]]=(3-c.co[i])%3;}for(let i=0;i<12;i++){r.ep[c.ep[i]]=i;r.eo[c.ep[i]]=c.eo[i];}return r;}
function invertMoves(a){return a.slice().reverse().map(m=>((m/3)|0)*3+2-m%3);}
function unrotate(a,v){return a.map(m=>v.inv[(m/3)|0]*3+m%3);}
const I=process.env.MAKEFUN_INPUT_DIR??'/input', O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
initTables();
for (const id of readdirSync(I).sort()){
 const s=readFileSync(join(I,id,'cube.txt'),'utf8').trim(), c=Cube.fromFacelets(s);
 let best=solve(c,{maxLength:22,first:true}).moves;
 if(!best)throw new Error('no initial solution');
 const ss=[s,inverse(c).toFacelets()];
 // First improve rapidly across every orientation; then increase deterministic budgets for six representative views.
 const jobs=[];
 for(let k=0;k<2;k++)for(const v of views)jobs.push({k,v,b:350000});
 for(let k=0;k<2;k++) for(let j=0;j<views.length;j+=4) jobs.push({k,v:views[j],b:2500000});
 for(const {k,v,b} of jobs){
  if(best.length<=12)break;
  const q=Cube.fromFacelets(rotate(ss[k],v)); if(!q)throw new Error('bad view');
  let r=solve(q,{maxLength:best.length-1,nodes:b}).moves;
  if(!r)continue;
  r=unrotate(r,v);if(k)r=invertMoves(r);
  if(r.length<best.length&&c.clone().apply(r).isSolved())best=r;
 }
 if(!c.clone().apply(best).isSolved())throw new Error('invalid solution');
 mkdirSync(join(O,id),{recursive:true});writeFileSync(join(O,id,'solution.txt'),best.map(moveName).join(' ')+'\n');
}
