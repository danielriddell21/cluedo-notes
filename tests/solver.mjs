// Checks the solver in index.html against a brute-force count of small random games.
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const solve = new Function(html.split('<script id="logic">')[1].split('</script>')[0] + ';return solve')();
let s=7;const R=n=>{s=(s*1103515245+12345)%2147483648;return Math.floor(s/2147483648*n)};
const cats=[[0,1,2],[0,1,2],[0,1,2,3]],cat=[0,0,0,1,1,1,2,2,2,2];let bad=0,nul=0;
const all=(n,H,f)=>{const a=[];(function go(c,h,e){if(c===10){f(a);return}for(let p=0;p<=n;p++){if(p<n){if(!h[p])continue;h[p]--;a[c]=p;go(c+1,h,e);h[p]++}else{if(e[cat[c]])continue;e[cat[c]]=1;a[c]=n;go(c+1,h,e);e[cat[c]]=0}}})(0,[...H],[0,0,0])};
for(let t=0;t<400;t++){
  const n=2+R(2),H=n===2?[4,3]:[3,2,2],marks={},clues=[];
  for(let i=R(4);i>0;i--)(marks[R(10)]??={})[R(n)]=R(4)===0;
  for(let i=R(6);i>0;i--)clues.push({p:R(n),cards:[R(3),3+R(3),6+R(4)]});
  const cnt=Array.from({length:10},()=>Array(n+1).fill(0));let tot=0;
  all(n,H,a=>{for(const c in marks)for(const h in marks[c])if((a[c]===+h)!==marks[c][h])return;if(!clues.every(q=>q.cards.some(c=>a[c]===q.p)))return;tot++;a.forEach((h,c)=>cnt[c][h]++)});
  const r=solve(n,H,cats,marks,clues);
  if(!tot){nul++;if(r)bad++;continue}
  if(!r||r.total!==tot||!r.exact||cnt.some((x,c)=>x.some((v,h)=>Math.abs(v/tot-r.prob[c][h])>1e-9)))bad++;
}
console.log(`400 random games, ${bad} wrong, ${nul} impossible`);
process.exit(bad?1:0);
