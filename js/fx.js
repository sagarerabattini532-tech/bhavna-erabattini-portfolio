(()=>{const $=s=>[...document.querySelectorAll(s)],id=s=>document.getElementById(s);
const io=new IntersectionObserver(a=>a.forEach(e=>e.isIntersecting&&e.target.classList.add('on')),{threshold:.15});
$('main section:not([hidden]):not(.hero)').forEach(el=>{const d=document.createElement('div');d.className='weave';el.before(d);io.observe(d)});$('.flow').forEach(f=>{$('.flow>div').forEach((d,i)=>d.style.transitionDelay=i*.35+'s');io.observe(f)});
const cuts=$('body>.g, body>h3').map(el=>{const d=document.createElement('div');d.className='snip';d.innerHTML='<i></i><svg viewBox="0 0 56 40"><g><circle cx="9" cy="9" r="6"/><path d="M14 12L30 20H54"/></g><g><circle cx="9" cy="31" r="6"/><path d="M14 28L30 20H54"/></g></svg>';el.before(d);return d});
/* fabric patches: each heading and its text get sewn onto their own piece */
$('body>h2, body>h3').forEach(h=>{const d=document.createElement('section');d.className='patch'+(h.tagName==='H2'?' intro':'');h.before(d);let n=h;do{const next=n.nextElementSibling;d.append(n);n=next}while(n&&!n.matches('h2,h3,script,.snip'))});
/* the closing line of a page gets a small patch of its own */
const end=$('body>.patch').pop();if(end&&end.children.length>2&&end.lastElementChild.tagName==='P'){const d=document.createElement('section');d.className='patch tagline';d.append(end.lastElementChild);end.after(d)}
const cut=()=>cuts.forEach(d=>{const top=d.getBoundingClientRect().top,low=top-(document.documentElement.scrollHeight-innerHeight-scrollY),end=Math.max(innerHeight*.4,low+2),p=Math.max(0,Math.min(1,(innerHeight-top)/Math.max(1,innerHeight-end))),x=p*(d.clientWidth-56),v=d.querySelector('svg'),a=p<1?Math.abs(Math.sin(p*Math.PI*4))*16:0,g=v.querySelectorAll('g');v.style.left=x+'px';d.firstChild.style.left=x+54+'px';g[0].style.transform=`rotate(${a}deg)`;g[1].style.transform=`rotate(${-a}deg)`});
addEventListener('resize',cut);
if(cuts.length){addEventListener('scroll',cut,{passive:true});addEventListener('load',cut);cut()}
const C=id('dc');if(!C)return;const x=C.getContext('2d'),m=document.createElement('canvas');m.width=400;m.height=640;const k=m.getContext('2d');
const P={'A-line':'M75 30L90 45H110L125 30L122 120L170 300H30L78 120Z',Gown:'M70 50Q85 35 100 55Q115 35 130 50L115 130Q130 190 190 310H10Q70 190 85 130Z',Sheath:'M75 30H90Q100 50 110 30H125L132 90L118 135L135 270H65L82 135L68 90Z',Halter:'M90 20H110L128 100L115 130L165 310Q100 285 35 310L85 130L72 100Z',Mermaid:'M75 40Q100 60 125 40L115 120L132 200L122 235L170 310H30L78 235L68 200L85 120Z',Jumpsuit:'M75 30L100 55L125 30L118 125L140 300H110L100 170L90 300H60L82 125Z'};
let s='A-line',col='#1C2FD0',last;const draw=()=>{const p=new Path2D(P[s]);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,400,640);x.save();x.scale(2,2);x.clip(p);x.setTransform(1,0,0,1,0,0);x.drawImage(m,0,0);x.restore();x.save();x.scale(2,2);x.strokeStyle='#555';x.lineWidth=1.2;x.stroke(p);x.restore()};
const pt=e=>{const r=C.getBoundingClientRect();return[(e.clientX-r.left-C.clientLeft)*400/C.clientWidth,(e.clientY-r.top-C.clientTop)*640/C.clientHeight]};
const touch=matchMedia('(pointer:coarse)'),dp=id('dpaint');dp.onclick=()=>{const on=C.classList.toggle('painting');dp.textContent=on?'✅ Done, scroll again':'✏️ Tap to start painting';dp.setAttribute('aria-pressed',on)};
C.onpointerdown=e=>{if(touch.matches&&!C.classList.contains('painting'))return;C.setPointerCapture(e.pointerId);last=pt(e)};C.onpointerup=C.onpointercancel=()=>last=null;C.onpointermove=e=>{if(!last)return;const n=pt(e),w=+id('bs').value;k.strokeStyle=col;k.lineCap='round';for(let i=0;i<14;i++){const d=(i/13-.5)*w;k.lineWidth=w/9+(i%3);k.globalAlpha=.6+(i%4)/10;k.beginPath();k.moveTo(last[0]+d*.7,last[1]+d*.7);k.lineTo(n[0]+d*.7,n[1]+d*.7);k.stroke()}last=n;draw()};
const press=(q,v)=>$(q+' button').forEach(b=>b.setAttribute('aria-pressed',b===v));
$('#shape button').forEach(b=>b.onclick=()=>{s=b.textContent;press('#shape',b);draw()});$('#ink button').forEach(b=>b.onclick=()=>{col=b.dataset.c;press('#ink',b)});
id('dclear').onclick=()=>{k.clearRect(0,0,400,640);draw()};id('dsave').onclick=()=>{const a=document.createElement('a');a.download='my-dress.png';a.href=C.toDataURL();a.click()};
press('#shape',$('#shape button')[0]);press('#ink',$('#ink button')[0]);draw()})();

/* Education cards pop up once on scroll */
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const io=new IntersectionObserver(list=>list.filter(e=>e.isIntersecting).forEach((e,i)=>{const el=e.target;io.unobserve(el);el.style.opacity='';
el.animate([{opacity:0,scale:.7,translate:'0 60px'},{opacity:1,scale:1.04,translate:'0 -8px',offset:.7},{opacity:1,scale:1,translate:'0 0'}],{duration:750,delay:i*150,easing:'ease-out',fill:'backwards'})}),{threshold:.12});
document.querySelectorAll('#education .info').forEach(el=>{el.style.opacity=0;io.observe(el)})})();
