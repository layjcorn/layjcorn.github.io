// @ts-nocheck
// Charts and bar rows for the Thermal Fluids Labs page. Data is the team's pipe-flow data sheet
// (8 runs, water at 22 C); fits are least squares with 95% prediction bands, as on the poster.
// Sensor time constants and jet-impingement errors are from the Block 01 and Block 03 reports.
export function initFluids() {
const D=[[0.1,0.04727,9.79038,2568.6],[0.18,0.08508,29.37114,4662.7],[0.262,0.12384,48.9519,6729.4],[0.34,0.16071,78.32304,8732.9],[0.42,0.19853,117.485,10788],[0.5,0.23634,176.227,12842],[0.57,0.26943,215.388,14640.6],[0.6,0.28361,234.969,15411.2]];
const Dm=.0519,Lm=.2215,rho=998;
const rows=D.map(([q,u,dp,re])=>({q,u,dp,re,f:2*dp*Dm/(Lm*rho*u*u)}));
document.getElementById('tb')!.innerHTML=rows.map((r,i)=>`<tr><td>${i+1}</td><td>${r.q.toFixed(2)}</td><td>${r.u.toFixed(3)}</td><td>${r.dp.toFixed(1)}</td><td>${Math.round(r.re).toLocaleString('en-US')}</td><td>${r.f.toFixed(2)}</td></tr>`).join('');
const defs=`<defs><radialGradient id="drop" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#9fe2f0"/><stop offset=".45" stop-color="#1f8fd1"/><stop offset="1" stop-color="#0a4d8c"/></radialGradient></defs>`;
const lg=Math.log10,F='font-family="Roboto Mono" font-size="12"';
// Least-squares fits with 95% prediction bands (t, df = n - p), matching the poster's MATLAB plots.
function lsq(X,y){const p=X[0].length,n=y.length,A=Array.from({length:p},(_,i)=>Array.from({length:p},(_,j)=>X.reduce((a,r)=>a+r[i]*r[j],0))),bv=Array.from({length:p},(_,i)=>X.reduce((a,r,k)=>a+r[i]*y[k],0));
  const inv=m=>{const N=m.length,a=m.map((r,i)=>[...r,...Array.from({length:N},(_,j)=>+(i===j))]);for(let i=0;i<N;i++){let pv=a[i][i];for(let j=0;j<2*N;j++)a[i][j]/=pv;for(let k=0;k<N;k++)if(k!==i){const fct=a[k][i];for(let j=0;j<2*N;j++)a[k][j]-=fct*a[i][j]}}return a.map(r=>r.slice(N))};
  const Ai=inv(A),b=Ai.map(r=>r.reduce((a,v,j)=>a+v*bv[j],0)),s2=X.reduce((a,r,k)=>a+(y[k]-r.reduce((q,v,j)=>q+v*b[j],0))**2,0)/(n-p),t={5:2.5706,6:2.4469}[n-p];
  return{b,at:x=>x.reduce((a,v,j)=>a+v*b[j],0),half:x=>t*Math.sqrt(s2*(1+x.reduce((a,v,i)=>a+v*x.reduce((q,w,j)=>q+Ai[i][j]*w,0),0)))}}
const mf=lsq(rows.map(r=>[lg(r.re),1]),rows.map(r=>lg(r.f)));
const qf=lsq(rows.map(r=>[r.u*r.u,r.u,1]),rows.map(r=>r.dp));
const path=(pts)=>pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
const lw=items=>Math.max(...items.map(i=>i[1].length))*7.7+56;
const legend=(x,y,items)=>{const w=lw(items),h=items.length*19+12;let g=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#111" stroke-width="1"/>`;items.forEach(([k,lab],i)=>{const yy=y+15+i*19;g+=k==='dot'?`<circle cx="${x+20}" cy="${yy}" r="5" fill="url(#drop)"/>`:`<line x1="${x+8}" x2="${x+32}" y1="${yy}" y2="${yy}" ${k}/>`;g+=`<text x="${x+42}" y="${yy+4}" ${F} font-size="11" fill="#111">${lab}</text>`});return g};
const FIT='stroke="#111" stroke-width="1.6"',CI='stroke="#111" stroke-width="1.3" stroke-dasharray="1.5 3.5"',TH='stroke="#0a4d8c" stroke-width="2.2" stroke-dasharray="9 6"';
function moody(){
  const s=document.querySelector('#moody svg') as SVGSVGElement,W=s.clientWidth,H=s.clientHeight,narrow=W<560;
  const m={l:narrow?44:60,r:12,t:10,b:40},x0=lg(2200),x1=lg(18000),y0=lg(0.02),y1=lg(3);
  const X=v=>m.l+(lg(v)-x0)/(x1-x0)*(W-m.l-m.r),Y=v=>H-m.b-(lg(v)-y0)/(y1-y0)*(H-m.t-m.b);
  let g=defs+`<rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}" fill="#fff" stroke="#111"/>`;
  [3000,4000,5000,6000,7000,8000,9000,10000].forEach(v=>{g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H-m.b}" stroke="#dbe6ee" stroke-dasharray="${v===10000?'':'2 3'}"/>`});
  [0.03,0.04,0.05,0.06,0.07,0.08,0.09,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,2].forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#dbe6ee" stroke-dasharray="${v===0.1||v===1?'':'2 3'}"/>`});
  [[0.1,'10⁻¹'],[1,'10⁰']].forEach(([v,l])=>{g+=`<text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end" ${F} fill="#111">${l}</text>`});
  g+=`<text x="${X(10000)}" y="${H-m.b+18}" text-anchor="middle" ${F} fill="#111">10⁴</text>`;
  const xs=[];for(let e=x0;e<=x1+1e-9;e+=(x1-x0)/60)xs.push(e);
  const band=k=>path(xs.map(e=>[X(10**e),Y(10**(mf.at([e,1])+k*mf.half([e,1])))]));
  g+=`<path d="${path(xs.map(e=>[X(10**e),Y(0.316*(10**e)**-0.25)]))}" fill="none" ${TH}/>`;
  g+=`<path d="${band(1)}" fill="none" ${CI}/><path d="${band(-1)}" fill="none" ${CI}/><path d="${band(0)}" fill="none" ${FIT}/>`;
  rows.forEach(r=>{g+=`<circle cx="${X(r.re)}" cy="${Y(r.f)}" r="${narrow?5:7}" fill="url(#drop)"><title>Re ${Math.round(r.re)}, f ${r.f.toFixed(2)}</title></circle>`});
  const LI=[['dot','Experimental Data'],[FIT,`Best Fit (Slope = ${mf.b[0].toFixed(2)})`],[CI,'95% Confidence Interval'],[TH,'Blasius Theory (Turbulent)']];
  g+=legend(narrow?m.l+8:W-m.r-lw(LI)-14,Y(0.5),LI);
  g+=`<text x="${(m.l+W-m.r)/2}" y="${H-6}" text-anchor="middle" ${F} fill="#111">Reynolds Number (Re)</text><text transform="translate(14 ${(H-m.b)/2}) rotate(-90)" text-anchor="middle" ${F} fill="#111">Friction Factor (f)</text>`;
  s.innerHTML=g;
}
function dpu(){
  const s=document.querySelector('#dpu svg') as SVGSVGElement,W=s.clientWidth,H=s.clientHeight;
  const m={l:52,r:10,t:10,b:40},X=v=>m.l+v/0.3*(W-m.l-m.r),Y=v=>H-m.b-(v+50)/350*(H-m.t-m.b);
  let g=defs+`<rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}" fill="#fff" stroke="#111"/>`;
  [0.05,0.1,0.15,0.2,0.25].forEach(v=>{g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H-m.b}" stroke="#dbe6ee" stroke-dasharray="2 3"/>`});
  [0,50,100,150,200,250].forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#dbe6ee" stroke-dasharray="2 3"/>`});
  [0,0.1,0.2,0.3].forEach(v=>{g+=`<text x="${X(v)}" y="${H-m.b+16}" text-anchor="middle" ${F} fill="#111">${v}</text>`});
  [-50,0,50,100,150,200,250,300].forEach(v=>{g+=`<text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end" ${F} fill="#111">${v}</text>`});
  const us=[];for(let u=0.047;u<=0.2837;u+=0.004)us.push(u);
  const curve=k=>path(us.map(u=>{const x=[u*u,u,1];return[X(u),Y(qf.at(x)+k*qf.half(x))]}));
  g+=`<path d="${curve(1)}" fill="none" ${CI}/><path d="${curve(-1)}" fill="none" ${CI}/><path d="${curve(0)}" fill="none" ${FIT}/>`;
  rows.forEach(r=>{g+=`<circle cx="${X(r.u)}" cy="${Y(r.dp)}" r="6" fill="url(#drop)"/>`});
  const [a,b,c]=qf.b;
  const eqt=`Δp = ${(a/1000).toFixed(2)}e+03 u² + ${b.toPrecision(3)} u + ${c.toPrecision(3)}`;
  g+=`<rect x="${m.l+10}" y="${m.t+10}" width="${eqt.length*7.7+18}" height="24" fill="#fff" stroke="#111"/><text x="${m.l+18}" y="${m.t+26}" ${F} font-size="11" fill="#111">${eqt}</text>`;
  const LQ=[['dot','Experimental Data'],[FIT,'Quadratic Fit (Δp ≈ u²)'],[CI,'95% Confidence Interval']];if(W>420) g+=legend(W-m.r-lw(LQ)-12,Y(-40)-(LQ.length*19+12),LQ);
  g+=`<text x="${(m.l+W)/2}" y="${H-6}" text-anchor="middle" ${F} fill="#111">Flow Velocity, u (m/s)</text><text transform="translate(12 ${(H-m.b)/2}) rotate(-90)" text-anchor="middle" ${F} fill="#111">Pressure Drop, Δp (Pa)</text>`;
  s.innerHTML=g;
}
const head=t=>`<div class="row" style="color:var(--steel);font-size:.72rem;text-transform:uppercase"><span>${t}</span><span></span><span></span></div>`;
const tau=[['Thermocouple',0.5,'< 1 s'],['Thermistor',1.45,'1.45 s'],['RTD',13.25,'13.25 s']];
document.getElementById('tau')!.innerHTML=head('Time constant')+tau.map(([n,v,t])=>`<div class="row"><span>${n}</span><span class="bar"><i class="flow" style="width:${v/13.25*100}%"></i></span><span class="v">${t}</span></div>`).join('');
const jet=[['60° cone',63.4],['90° plate',5.0],['120° cone',3.6],['180° cup',-7.6]];
document.getElementById('jet')!.innerHTML=head('Measured vs. model')+jet.map(([n,v])=>`<div class="row"><span>${n}</span><span class="bar"><i class="flow${v<0?' neg':''}" style="width:${Math.abs(v)/63.4*100}%"></i></span><span class="v">${v>0?'+':''}${v}%</span></div>`).join('');
  const roM = new ResizeObserver(moody); roM.observe(document.querySelector('#moody svg'));
  const roD = new ResizeObserver(dpu); roD.observe(document.querySelector('#dpu svg'));
}
