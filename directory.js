const buttons=[...document.querySelectorAll('.platforms button')], search=document.querySelector('input'), cards=[...document.querySelectorAll('article')];
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\d]+/gu,' ').trim();
let platform='';
const words=cards.map(c=>norm([c.querySelector('h2').textContent,c.querySelector('.identity p').textContent,c.querySelector('.pitch').textContent,c.dataset.terms,c.dataset.devices].join(' ')));
function filter(){
 const q=norm(search.value).split(/\s+/);
 let n=0;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.platform===platform)));
 cards.forEach((c,i)=>{
  c.hidden=!c.dataset.devices.includes(platform)||!q.every(k=>words[i].includes(k));
  if(!c.hidden)n++;
 });
 document.querySelector('#empty').hidden=n!==0;
 document.querySelector('#feedback').textContent=n+' '+(n===1?'app':'apps')+' shown';
}
buttons.forEach(b=>b.addEventListener('click',()=>{platform=b.dataset.platform;filter()}));
search.addEventListener('input',filter);
function reset(){platform='';search.value='';filter()}
document.querySelector('#reset').addEventListener('click',()=>{reset();search.focus()});
function reveal(){const target=cards.find(c=>'#'+c.id===location.hash);if(target?.hidden){reset();target.scrollIntoView()}}
window.addEventListener('hashchange',reveal);
document.querySelector('.tools').hidden=false;
filter();reveal();
