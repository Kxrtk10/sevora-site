require(require('path').join(__dirname,'../../demos/engine.js'));const fs=require('fs'),E=SEVEngine,D=process.cwd()+'/';
const rd=f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>l.split(','));
const a=rd('bakery_data.csv'),b=rd('bakery_target.csv');const S={};for(let i=1;i<a.length;i++){const k=a[i][7]+'|'+a[i][8];(S[k]=S[k]||[]).push({t:Math.round(Date.parse(a[i][0])/864e5),q:+b[i][0]})}
const gaps=Object.values(S).map(s=>s.filter((d,i)=>i&&d.t-s[i-1].t!==1).length);
const y=rd('yaz_data.csv'),yt=rd('yaz_target.csv');const Y={};yt[0].forEach((n,j)=>Y[n]=y.slice(1).map((r,i)=>({t:Math.round(Date.parse(r[0])/864e5),q:+yt[i+1][j],closed:r[5]})));
module.exports={S,Y};
if(require.main===module){console.log('bakery series',Object.keys(S).length,'days',Math.min(...Object.values(S).map(s=>s.length)),Math.max(...Object.values(S).map(s=>s.length)),'gaps',Math.max(...gaps),'neg',Object.values(S).flat().filter(d=>d.q<0).length);
const ys=Y.lamb;console.log('yaz gaps',ys.filter((d,i)=>i&&d.t-ys[i-1].t!==1).length,'closed',ys.filter(d=>d.closed==='1').length,'zeros',ys.filter(d=>d.q===0).length);
const shops=[...new Set(Object.keys(S).map(k=>k.split('|')[0]))].sort((p,q)=>p-q),tune=new Set(shops.filter((_,i)=>i%2===0));
const run=(keys,o,cost=.35,frac=.6)=>{let t={e:0,l:0,f:0,ew:0,fw:0,lw:0,em:0,fm:0,lm:0,s:0};for(const s of keys){const r=E.test(s,cost,Math.floor(s.length*frac),o);t.e+=r.engine.loss;t.l+=r.lastWeek.loss;t.f+=r.fourWeeks.loss;t.ew+=r.engine.waste;t.fw+=r.fourWeeks.waste;t.lw+=r.lastWeek.waste;t.em+=r.engine.missed;t.fm+=r.fourWeeks.missed;t.lm+=r.lastWeek.missed;t.s+=r.engine.sold}return t};
const T=Object.keys(S).filter(k=>tune.has(k.split('|')[0])).map(k=>S[k]);
let best=[1e18];for(const half of [10,14,21,35])for(const wdHalf of [3,6,10])for(const near of [0,.25,.5])for(const errDays of [56,84,168]){const o={half,wdHalf,near,errDays};let e=0;for(const s of T){const c=s.slice(0,Math.floor(s.length*.6));e+=E.score(E.walk(c,.35,Math.floor(c.length*.5),o),r=>r.make,.35).loss}if(e<best[0])best=[e,o]}
console.log('tuned (tuning shops, early days only):',best[1]);fs.writeFileSync('best.json',JSON.stringify(best[1]));
const U=Object.keys(S).filter(k=>!tune.has(k.split('|')[0])).map(k=>S[k]);console.log('unseen shops',shops.length-tune.size);
const show=(n,t)=>console.log(n,'loss vs last week',(1-t.e/t.l).toFixed(3),'vs 4wk+buffer',(1-t.e/t.f).toFixed(3),'| waste%',[t.ew,t.lw,t.fw].map(x=>(100*x/t.s).toFixed(1)).join('/'),'missed%',[t.em,t.lm,t.fm].map(x=>(100*x/t.s).toFixed(1)).join('/'),'sold',t.s);
// short files: 100-day and 180-day pieces of TUNING shops
for(const len of [100,180,365]){const P=T.flatMap((s,i)=>[100,350,600].map(a=>s.slice(a+i%30,a+i%30+len)));const t=run(P,best[1]);console.log('short',len,'vs last week',(1-t.e/t.l).toFixed(3),'vs careful',(1-t.e/t.f).toFixed(3))}
for(const c of [.25,.35,.5]){show('UNSEEN SHOPS c='+c,run(U,best[1],c));show('RESTAURANT   c='+c,run(Object.values(Y),best[1],c))}}
