const $=s=>document.querySelector(s), view=$('#view'), KEYS=Object.keys(TOPICS);
let S={done:{},stats:{},mistakes:[],tests:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem('mathsGarden'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('mathsGarden',JSON.stringify(S))}catch(e){}};
const card=h=>{view.innerHTML=`<div class="card">${h}</div>`;if(view.getBoundingClientRect().top<0)view.scrollIntoView()};
const on=(sel,fn)=>view.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b));
function record(t,ok){const s=S.stats[t]||[0,0];S.stats[t]=[s[0]+(ok?1:0),s[1]+1];save()}
const total=KEYS.reduce((n,k)=>n+TOPICS[k].lessons.length,0);

function ask(el,q,after){
 el.innerHTML=`<p>${q.q}</p><div class="opts">${q.opts.map(o=>`<button data-v="${o}">${o}</button>`).join('')}</div><p><button class="hb">💡 Hint</button></p><div class="fb" aria-live="polite"></div>`;
 el.querySelector('.hb').onclick=()=>el.querySelector('.fb').innerHTML=`<div class="tip">${q.hint}</div>`;
 el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{
  const ok=b.dataset.v===q.a;
  el.querySelectorAll('[data-v]').forEach(x=>{x.disabled=true;if(x.dataset.v===q.a)x.classList.add('ok')});
  if(!ok)b.classList.add('no');
  el.querySelector('.fb').innerHTML=`<div class="tip">${ok?'Correct! 🌷':'Not yet. The answer is <b>'+q.a+'</b>.'}<br>${q.why}</div><button class="main nx">Next →</button>`;
  el.querySelector('.nx').onclick=()=>after(ok);
  record(q.topic,ok);
  if(!ok&&!S.mistakes.some(m=>m.q===q.q)){S.mistakes.push(q);S.mistakes=S.mistakes.slice(-40);save()}
 });
}

function home(){
 const n=Object.keys(S.done).length;
 let next;for(const k of KEYS){const i=TOPICS[k].lessons.findIndex((_,i)=>!S.done[k+i]);if(i>=0){next=[k,i];break}}
 const weak=KEYS.filter(k=>S.stats[k]&&S.stats[k][0]/S.stats[k][1]<.7);
 card(`<h2>Hi ${HER_NAME||'there'} 🌸</h2><p>${n} of ${total} lessons done</p><div class="bar"><i style="width:${n/total*100}%"></i></div>
 <h3>Today's plan (about 25 minutes)</h3><ol><li>One lesson</li><li>5 practice questions on it</li><li>Retry your mistakes (${S.mistakes.length} waiting)</li></ol>
 ${next?`<button class="main" id="go">Start: ${TOPICS[next[0]].lessons[next[1]].t}</button>`:`<div class="tip">${NOTE}</div>`}
 ${weak.length?`<div class="tip">Revise next: ${weak.map(k=>TOPICS[k].name).join(', ')}</div>`:''}
 <h3>Topics</h3>${KEYS.map(k=>{const s=S.stats[k];return`<div class="list"><button data-k="${k}">${TOPICS[k].name} · ${TOPICS[k].lessons.filter((_,i)=>S.done[k+i]).length}/${TOPICS[k].lessons.length} lessons${s?` · ${Math.round(s[0]/s[1]*100)}% correct`:''}</button></div>`}).join('')}`);
 on('#go',()=>lesson(...next));on('[data-k]',b=>topic(b.dataset.k));
}
function topic(k){
 document.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-current','false'));
 card(`<h2>${TOPICS[k].name}</h2><div class="list">${TOPICS[k].lessons.map((l,i)=>`<button data-i="${i}">${S.done[k+i]?'✅':'📖'} ${i+1}. ${l.t}</button>`).join('')}</div><h3>Practice</h3><div class="row">${['Easy','Medium','Exam style'].map((n,i)=>`<button data-l="${i+1}">${n}</button>`).join('')}</div>`);
 on('[data-i]',b=>lesson(k,+b.dataset.i));on('[data-l]',b=>practice(k,+b.dataset.l));
}
function lesson(k,i){
 document.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-current','false'));
 const l=TOPICS[k].lessons[i],[cq,right,w1,w2,why]=l.check;let shown=0;
 card(`<p>${TOPICS[k].name} · lesson ${i+1}</p><h2>${l.t}</h2><p>${l.idea}</p><h3>Worked example</h3><div class="formula">${l.q}</div><p>Try it on paper first, then open one step at a time.</p><div id="steps"></div><button id="more">Show step 1</button><h3>Check yourself</h3><p>${cq}</p><div class="opts">${shuffle([right,w1,w2]).map(o=>`<button data-v="${o}">${o}</button>`).join('')}</div><div id="fb" aria-live="polite"></div><div class="row"><button id="back">← Topic</button></div>`);
 on('#more',b=>{$('#steps').insertAdjacentHTML('beforeend',`<div class="step">${shown+1}. ${l.steps[shown]}</div>`);shown++;if(shown===l.steps.length)b.remove();else b.textContent=`Show step ${shown+1}`});
 on('#back',()=>topic(k));
 on('[data-v]',b=>{const ok=b.dataset.v===right;b.classList.add(ok?'ok':'no');
  $('#fb').innerHTML=`<div class="tip">${ok?'Yes! '+why:'Read the idea once more and try again.'}</div>${ok?'<button class="main" id="pr">Practise this topic →</button>':''}`;
  if(ok){S.done[k+i]=1;save();$('#pr').onclick=()=>practice(k,1)}});
}
function practice(k,l){
 document.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-current','false'));
 let n=0,right=0;
 const next=()=>{if(n===5){card(`<h2>${right}/5 ${right>=4?'🌷 Lovely work':'🌱 Keep going'}</h2><p>${right>=4?'Try a harder level.':'Open the lesson again, then retry.'}</p><button class="main" id="t">Back to topic</button>`);on('#t',()=>topic(k));return}
  card(`<p>${TOPICS[k].name} · question ${n+1} of 5</p><div id="qa"></div>`);ask($('#qa'),Q[k](l),ok=>{n++;right+=ok;next()})};
 next();
}
function mistakes(){
 const q=S.mistakes[0];
 if(!q){card('<h2>📕 Mistake book</h2><p>Nothing to fix right now. Questions you miss will wait here.</p>');return}
 card(`<h2>📕 Mistake book (${S.mistakes.length})</h2><div id="qa"></div>`);
 ask($('#qa'),{...q,opts:shuffle(q.opts)},ok=>{S.mistakes.shift();if(!ok)S.mistakes.push(q);save();mistakes()});
}
// Emails the score through formsubmit.co. The test page tells her this before she starts.
async function sendResult(score,res){
 const el=$('#sent');if(!el)return;
 el.textContent='Sending your score to '+SENDER+'…';
 try{
  const r=await fetch('https://formsubmit.co/ajax/'+RESULT_EMAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
   body:JSON.stringify({_subject:`Maths test result: ${score}/10`,Score:`${score}/10`,...Object.fromEntries(KEYS.map(k=>[TOPICS[k].name,`${res[k]}/2`]))})});
  const data=await r.json();
  if(!r.ok||String(data.success)!=='true')throw 0;
  el.textContent='Score sent to '+SENDER+' 💌';
 }catch(e){
  el.innerHTML='Could not send your score. <button id="again">Try again</button>';
  $('#again').onclick=()=>sendResult(score,res);
 }
}
function test(){
 card(`<h2>📝 Mock test</h2><p>10 mixed questions, 2 from each topic. No marks lost for trying.</p>${RESULT_EMAIL?`<div class="tip">💌 When you finish, your score is emailed to ${SENDER}.</div>`:''}<p>${S.tests.length?'Last scores: '+S.tests.slice(-5).join(', '):''}</p><button class="main" id="s">Start test</button>`);
 on('#s',()=>{const qs=shuffle(KEYS.flatMap(k=>[Q[k](2),Q[k](3)]));let i=0;const res={};
  const next=()=>{if(i===qs.length){const score=KEYS.reduce((s,k)=>s+res[k],0);S.tests.push(score+'/10');save();
    card(`<h2>You scored ${score}/10</h2>${KEYS.map(k=>`<p>${TOPICS[k].name}: ${res[k]}/2 ${res[k]<2?'· revise this':'✅'}</p>`).join('')}<p>Missed questions are in your mistake book.</p>${RESULT_EMAIL?'<p id="sent" role="status"></p>':''}`);if(RESULT_EMAIL)sendResult(score,res);return}
   card(`<p>Question ${i+1} of 10</p><div id="qa"></div>`);ask($('#qa'),qs[i],ok=>{res[qs[i].topic]=(res[qs[i].topic]||0)+ok;i++;next()})};
  KEYS.forEach(k=>res[k]=0);next()});
}

/* Solver: she types her own question and sees the working */
const num=(id,v)=>`<input type="number" step="any" id="${id}" value="${v}" aria-label="${id}">`;
const grid=(x,n,vals)=>`<span class="mx" style="grid-template-columns:repeat(${n},auto)">${vals.map((v,i)=>num(x+i,v)).join('')}</span>`;
const f=v=>+v.toFixed(4);
function solver(kind='det2'){
 const kinds={det2:'2×2 determinant',det3:'3×3 determinant',mat:'2×2 matrices',ap:'AP',gp:'GP',hp:'HP'};
 const inputs={det2:grid('a',2,[3,4,2,5]),det3:grid('a',3,[2,1,3,0,4,1,5,2,6]),mat:`A ${grid('a',2,[2,1,5,3])} B ${grid('b',2,[1,0,2,1])}`}[kind]
  ||`<label>${kind==='hp'?'a of flipped AP':'First term a'} ${num('a',2)}</label><label>${kind==='gp'?'Ratio r':kind==='hp'?'d of flipped AP':'Difference d'} ${num('d',3)}</label><label>Terms n ${num('n',6)}</label>`;
 card(`<h2>🧮 Solve my question</h2><p>Type your numbers to see every step.</p><select id="kind" aria-label="Question type">${Object.entries(kinds).map(([v,t])=>`<option value="${v}" ${v===kind?'selected':''}>${t}</option>`).join('')}</select><div class="row">${inputs}</div><button class="main" id="run">Show working</button><div id="out" aria-live="polite"></div>`);
 $('#kind').onchange=e=>solver(e.target.value);
 $('#run').onclick=()=>{$('#out').innerHTML=solve(kind,id=>{const v=$('#'+id).value;if(v==='')throw 0;return +v})};
}
function solve(kind,get){
 const steps=a=>a.map(s=>`<div class="step">${s}</div>`).join('');
 try{
  if(kind==='det2'){const [a,b,c,d]=[0,1,2,3].map(i=>get('a'+i));return steps([`ad = ${a}×${p(d)} = ${f(a*d)}`,`bc = ${b}×${p(c)} = ${f(b*c)}`,`Determinant = ${f(a*d)} − ${p(f(b*c))} = <b>${f(det2(a,b,c,d))}</b>`])}
  if(kind==='det3'){const M=[0,1,2].map(r=>[0,1,2].map(c=>get('a'+(3*r+c))));const out=[0,1,2].map(j=>{const m=M.slice(1).map(r=>r.filter((_,c)=>c!==j)),v=det2(...m.flat());return`${j===1?'−':'+'} ${p(M[0][j])} × ${mx(m,1)} = ${f((j===1?-1:1)*M[0][j]*v)}`});return steps([...out,`Add the three: determinant = <b>${f(det3(M))}</b>`])}
  if(kind==='mat'){const A=[0,1,2,3].map(i=>get('a'+i)),B=[0,1,2,3].map(i=>get('b'+i)),sq=v=>mx([[f(v[0]),f(v[1])],[f(v[2]),f(v[3])]]),D=det2(...A);
   const prod=[0,1,2,3].map(i=>A[i&2]*B[i%2]+A[(i&2)+1]*B[2+i%2]);
   return steps([`A + B = ${sq(A.map((v,i)=>v+B[i]))}`,...[0,1,2,3].map(i=>`AB row ${(i>>1)+1}, col ${i%2+1}: ${p(A[i&2])}×${p(B[i%2])} + ${p(A[(i&2)+1])}×${p(B[2+i%2])} = ${f(prod[i])}`),`AB = ${sq(prod)}`,`Aᵀ = ${sq([A[0],A[2],A[1],A[3]])}`,`|A| = ${f(D)}`,D===0?'|A| = 0, so A has no inverse.':`A⁻¹ = (1/${p(f(D))}) × ${sq([A[3],-A[1],-A[2],A[0]])}`])}
  const a=get('a'),d=get('d'),n=get('n');
  if(!Number.isInteger(n)||n<1||n>50)return steps(['n must be a whole number from 1 to 50.']);
  if(kind==='ap'){const an=a+(n-1)*d;return steps([`aₙ = a + (n−1)d = ${a} + ${n-1}×${p(d)} = <b>${f(an)}</b>`,`Sₙ = n/2 (first + last) = ${n}/2 × (${a} + ${p(f(an))}) = <b>${f(n*(a+an)/2)}</b>`])}
  if(kind==='gp'){if(!a||!d)return steps(['In a GP, a and r cannot be 0.']);const an=a*d**(n-1),sum=d===1?n*a:a*(d**n-1)/(d-1);return steps([`aₙ = a rⁿ⁻¹ = ${a} × ${p(d)}^${n-1} = <b>${f(an)}</b>`,d===1?`r = 1, so Sₙ = na = <b>${f(sum)}</b>`:`Sₙ = a(rⁿ−1)/(r−1) = <b>${f(sum)}</b>`,Math.abs(d)<1?`|r| < 1, so sum forever = a/(1−r) = <b>${f(a/(1-d))}</b>`:'|r| ≥ 1, so there is no infinite sum.'])}
  const ap=[...Array(n)].map((_,i)=>a+i*d);
  if(ap.some(v=>v===0))return steps(['A flipped term is 0, so this is not a valid HP.']);
  return steps([`Flipped AP: ${ap.map(f).join(', ')}`,`Term ${n} of the AP = ${a} + ${n-1}×${p(d)} = ${f(ap[n-1])}`,`HP term = 1 ÷ ${p(f(ap[n-1]))} = <b>${f(1/ap[n-1])}</b>`]);
 }catch(e){return steps(['Please fill every box with a number.'])}
}
function formulas(){
 card('<h2>📌 Formula sheet</h2>'+[['Matrices','(AB)ᵀ = BᵀAᵀ · AI = A · A⁻¹ = (1/|A|) adj A'],['Determinants','|a b ; c d| = ad − bc · |AB| = |A||B| · |kA| = kⁿ|A|'],['AP','aₙ = a + (n−1)d · Sₙ = n/2[2a + (n−1)d] · AM = (x+y)/2'],['GP','aₙ = arⁿ⁻¹ · Sₙ = a(rⁿ−1)/(r−1) · S∞ = a/(1−r), |r|<1 · GM = √(xy)'],['HP','aₙ = 1/[a+(n−1)d] · HM = 2xy/(x+y) · GM² = AM × HM']].map(([t,x])=>`<h3>${t}</h3><div class="formula">${x}</div>`).join(''));
}
function game(){
 const pairs=[['AP nth term','a + (n−1)d'],['GP nth term','a rⁿ⁻¹'],['Harmonic mean','2xy/(x+y)'],['2×2 determinant','ad − bc'],['Singular matrix','|A| = 0'],['Transpose','rows ⇄ columns']];
 const cards=shuffle(pairs.flatMap((x,i)=>x.map(t=>({t,i}))));let first=null,lock=false,left=6;
 card(`<h2>🎮 Petal Match break</h2><p id="ms">Match each idea with its formula.</p><div class="mem">${cards.map((c,i)=>`<button data-i="${i}">🌷</button>`).join('')}</div>`);
 on('[data-i]',b=>{if(lock||b===first||b.disabled)return;const c=cards[b.dataset.i];b.textContent=c.t;
  if(!first){first=b;return}const a=first;first=null;
  if(cards[a.dataset.i].i===c.i){a.disabled=b.disabled=true;if(!--left)$('#ms').textContent='All matched! 🎉 Back to study?'}
  else{lock=true;setTimeout(()=>{a.textContent=b.textContent='🌷';lock=false},1300)}});
}

const PAGES={home:['🏡 Home',home],solve:['🧮 Solver',()=>solver()],fix:['📕 Mistakes',mistakes],test:['📝 Test',test],sheet:['📌 Formulas',formulas],game:['🎮 Break',game]};
$('#nav').innerHTML=Object.entries(PAGES).map(([k,[l]])=>`<button data-p="${k}">${l}</button>`).join('');
$('#nav').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;document.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-current',x===b));PAGES[b.dataset.p][1]()};
if(HER_NAME){$('#title').textContent=document.title=HER_NAME+'’s Maths Garden'}
home();
