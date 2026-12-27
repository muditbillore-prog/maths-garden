// Random practice questions. level: 1 easy, 2 medium, 3 exam style
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[R(0,a.length-1)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const frac=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;return d===1?''+n:n+'/'+d};
const p=n=>n<0?'('+n+')':''+n;
const mx=(m,det)=>`<span class="mx${det?' det':''}" style="grid-template-columns:repeat(${m[0].length},auto)">${m.flat().map(v=>`<span>${v}</span>`).join('')}</span>`;
const det2=(a,b,c,d)=>a*d-b*c;
const det3=m=>m[0][0]*det2(m[1][1],m[1][2],m[2][1],m[2][2])-m[0][1]*det2(m[1][0],m[1][2],m[2][0],m[2][2])+m[0][2]*det2(m[1][0],m[1][1],m[2][0],m[2][1]);
function make(topic,q,a,wrong,hint,why){
 const set=new Set([String(a)]);wrong.map(String).forEach(w=>set.size<4&&set.add(w));
 for(let k=1;set.size<4;k++){const s=String(a).split('/');set.add(s.length>1?s[0]+'/'+(+s[1]+k):String(+s[0]+(k%2?k:-k)))}
 return{topic,q,a:String(a),opts:shuffle([...set]),hint,why};
}
const Q={
matrix(l){
 const m=()=>[[R(1,6),R(0,5)],[R(0,5),R(1,6)]],A=m(),B=m(),i=R(0,1),j=R(0,1),at=`row ${i+1}, column ${j+1}`;
 if(l===1){const v=A[i][j]+B[i][j];return make('matrix',`${mx(A)} + ${mx(B)}<br>What is in ${at}?`,v,[A[i][j]*B[i][j],v+1,v+2],'Add the same spots.',`${A[i][j]} + ${B[i][j]} = ${v}`)}
 if(l===2){const k=R(2,4),v=k*A[i][j]-B[i][j];return make('matrix',`A = ${mx(A)} B = ${mx(B)}<br>What is in ${at} of ${k}A − B?`,v,[A[i][j]-B[i][j],k*A[i][j]+B[i][j],v+k],'Scale A first, then subtract.',`${k}×${A[i][j]} − ${B[i][j]} = ${v}`)}
 const x=A[i][0]*B[0][j],y=A[i][1]*B[1][j];return make('matrix',`${mx(A)} × ${mx(B)}<br>What is in ${at}?`,x+y,[A[i][j]*B[i][j],x,x+y+3],`Row ${i+1} of the first × column ${j+1} of the second.`,`${A[i][0]}×${B[0][j]} + ${A[i][1]}×${B[1][j]} = ${x+y}`);
},
det(l){
 if(l===1){const a=R(1,8),b=R(1,6),c=R(1,6),d=R(1,8),v=det2(a,b,c,d);return make('det',`Find ${mx([[a,b],[c,d]],1)}`,v,[a*d+b*c,-v,a*b-c*d],'ad − bc',`${a*d} − ${b*c} = ${v}`)}
 if(l===2){const k=R(2,5),m=R(1,5),n=R(2,6),x=k*m;return make('det',`For what x is this singular?<br>${mx([['x',k*n],[m,n]],1)} = 0`,x,[k*n,m*n,x+n],'Set the determinant to 0.',`${n}x − ${k*n*m} = 0, so x = ${x}`)}
 const M=[0,1,2].map(()=>[R(0,4),R(0,4),R(0,4)]),v=det3(M),[r,s,t]=M,c=[det2(s[1],s[2],t[1],t[2]),det2(s[0],s[2],t[0],t[2]),det2(s[0],s[1],t[0],t[1])];
 return make('det',`Find ${mx(M,1)}`,v,[v+2*r[1]*c[1],-v,v+3],'Expand along row 1 with signs + − +.',`${r[0]}×${p(c[0])} − ${r[1]}×${p(c[1])} + ${r[2]}×${p(c[2])} = ${v}`);
},
ap(l){
 const a=R(1,12),d=pick([-4,-3,2,3,4,5,7]),n=R(8,20),seq=[0,1,2,3].map(i=>a+i*d).join(', ');
 if(l===1)return make('ap',`Common difference of ${seq}, …?`,d,[-d,a,d+1],'Second term − first term.',`${a+d} − ${a} = ${d}`);
 if(l===2){const v=a+(n-1)*d;return make('ap',`Find term ${n} of ${seq}, …`,v,[a+n*d,a+(n-2)*d,n*d],'aₙ = a + (n−1)d',`${a} + ${n-1}×${p(d)} = ${v}`)}
 const v=n*(2*a+(n-1)*d)/2;return make('ap',`Find the sum of the first ${n} terms of ${seq}, …`,v,[n*(a+(n-1)*d),v+d*n,v-a],'Sₙ = n/2 [2a + (n−1)d]',`${n}/2 × [${2*a} + ${n-1}×${p(d)}] = ${v}`);
},
gp(l){
 const a=R(1,5),r=pick([2,3,-2]),n=R(4,7),seq=[0,1,2].map(i=>a*r**i).join(', ');
 if(l===1)return make('gp',`Common ratio of ${seq}, …?`,r,[-r,a*r-a,r+1],'Second ÷ first.',`${a*r} ÷ ${a} = ${r}`);
 if(l===2){const v=a*r**(n-1);return make('gp',`Find term ${n} of ${seq}, …`,v,[a*r**n,a*r**(n-2),-v],'aₙ = a rⁿ⁻¹',`${a} × ${p(r)}^${n-1} = ${v}`)}
 const v=a*(r**n-1)/(r-1);return make('gp',`Sum of the first ${n} terms of ${seq}, …?`,v,[a*r**n,v+a,v-a*r],'Sₙ = a(rⁿ − 1)/(r − 1)',`${a}(${p(r)}^${n} − 1)/(${r} − 1) = ${v}`);
},
hp(l){
 const a=R(1,5),d=R(1,4),n=R(5,10),seq=[0,1,2].map(i=>frac(1,a+i*d)).join(', ');
 if(l===1)return make('hp',`${seq}, … is an HP. Common difference of the flipped AP?`,d,[a+d,d+1,d+2],'Flip every term.',`AP: ${a}, ${a+d}, ${a+2*d}, so d = ${d}`);
 if(l===2){const b=a+(n-1)*d;return make('hp',`Find term ${n} of the HP ${seq}, …`,frac(1,b),[frac(1,b+d),frac(1,b-d),frac(1,b+1)],'Flip, use the AP formula, flip back.',`AP term = ${b}, so HP term = ${frac(1,b)}`)}
 const x=R(2,8),y=x+R(1,8),v=frac(2*x*y,x+y);return make('hp',`Harmonic mean of ${x} and ${y}?`,v,[frac(x+y,2),frac(x*y,x+y),frac(x+y,x*y)],'2xy/(x+y)',`2×${x}×${y}/(${x}+${y}) = ${v}`);
}};
