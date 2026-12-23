/* Atratto: comportamento comum das páginas internas */
window.AT=(()=>{
 const $=s=>document.querySelector(s);
 const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mv=!calmo&&'IntersectionObserver' in window;

 /* menu e topo */
 const nav=$('#nav'),m=$('#mnu'),topo=$('.topo');
 m.addEventListener('click',()=>{const on=nav.classList.toggle('on');m.setAttribute('aria-expanded',on)});
 nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('on');m.setAttribute('aria-expanded','false')}});
 addEventListener('scroll',()=>topo.classList.toggle('min',scrollY>40),{passive:true});

 /* entrada suave de textos */
 let io=null;
 if(mv){
  document.documentElement.classList.add('mv');
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('h1,h2').forEach(h=>{
   const ws=h.textContent.trim().split(/\s+/);
   h.innerHTML=ws.map((w,i)=>`<span class="w"><span style="--d:${(i*0.07).toFixed(2)}s">${w}</span></span>`).join(' ');
   h.classList.add('tt');io.observe(h);
  });
 }
 const revela=(sel)=>{
  document.querySelectorAll(sel).forEach(el=>{
   const irm=[...el.parentElement.children].filter(c=>c.matches(sel));
   el.style.setProperty('--d',(Math.min(irm.indexOf(el),8)*0.09+0.15).toFixed(2)+'s');
   if(io){el.classList.add('rv');io.observe(el)}
  });
 };

 /* lightbox */
 const lb=document.createElement('div');
 lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Foto ampliada');
 lb.innerHTML=`<div class="lb-top"><span id="lb-n"></span><button class="lb-b" id="lb-x" aria-label="Fechar">×</button></div>
 <div class="lb-palco"><button class="lb-b lb-seta lb-ant" aria-label="Foto anterior">‹</button><img alt=""><button class="lb-b lb-seta lb-prox" aria-label="Próxima foto">›</button></div>
 <p class="lb-cap" id="lb-c"></p>`;
 document.body.appendChild(lb);
 const img=lb.querySelector('img');let lista=[],i=0,volta=null;
 const mostra=()=>{
  const it=lista[i];img.classList.remove('ok');
  const n=new Image();n.onload=()=>{img.src=it.src;img.alt=it.alt;requestAnimationFrame(()=>img.classList.add('ok'))};n.src=it.src;
  lb.querySelector('#lb-n').textContent=`${String(i+1).padStart(2,'0')} / ${String(lista.length).padStart(2,'0')}`;
  lb.querySelector('#lb-c').textContent=it.cap||it.alt;
  [lista[i+1],lista[i-1]].forEach(p=>{if(p)(new Image).src=p.src});
 };
 const abre=(l,k)=>{lista=l;i=k;volta=document.activeElement;lb.classList.add('on');document.body.style.overflow='hidden';mostra();lb.querySelector('#lb-x').focus()};
 const fecha=()=>{lb.classList.remove('on');document.body.style.overflow='';if(volta)volta.focus()};
 const anda=d=>{i=(i+d+lista.length)%lista.length;mostra()};
 lb.querySelector('#lb-x').onclick=fecha;
 lb.querySelector('.lb-ant').onclick=()=>anda(-1);
 lb.querySelector('.lb-prox').onclick=()=>anda(1);
 lb.querySelector('.lb-palco').addEventListener('click',e=>{if(e.target.classList.contains('lb-palco'))fecha()});
 addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')fecha();if(e.key==='ArrowRight')anda(1);if(e.key==='ArrowLeft')anda(-1);
  if(e.key==='Tab'){const f=[...lb.querySelectorAll('button')].filter(b=>b.offsetParent);const a=f.indexOf(document.activeElement);if(e.shiftKey&&a<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f.length-1){e.preventDefault();f[0].focus()}}});
 let x0=null;
 lb.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
 lb.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)anda(dx<0?1:-1);x0=null});

 return {mv,io,revela,abre};
})();
