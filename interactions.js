const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');
let cursorX = -100, cursorY = -100, ringX = -100, ringY = -100;
if (cursorDot && cursorRing && matchMedia('(pointer:fine)').matches) {
  addEventListener('pointermove', e => { cursorX=e.clientX; cursorY=e.clientY; cursorDot.style.left=`${cursorX}px`; cursorDot.style.top=`${cursorY}px`; document.querySelector('.editorial-hero')?.style.setProperty('--mx',`${e.clientX}px`); document.querySelector('.editorial-hero')?.style.setProperty('--my',`${e.clientY}px`); });
  const follow = () => { ringX += (cursorX-ringX)*.18; ringY += (cursorY-ringY)*.18; cursorRing.style.left=`${ringX}px`; cursorRing.style.top=`${ringY}px`; requestAnimationFrame(follow); }; follow();
  document.querySelectorAll('a,button,input,select').forEach(el => { el.addEventListener('pointerenter',()=>cursorRing.classList.add('active')); el.addEventListener('pointerleave',()=>cursorRing.classList.remove('active')); });
  document.querySelectorAll('.enter-button,.nav-cta,.outline-button,.primary-button,.secondary-button,.ai-fab').forEach(el => { el.classList.add('magnetic'); el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.16}px,${(e.clientY-r.top-r.height/2)*.16}px)`});el.addEventListener('pointerleave',()=>el.style.transform=''); });
  document.querySelectorAll('.tool-card,.vault-card,.stats article').forEach(card => { card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(700px) rotateX(${-y*6}deg) rotateY(${x*7}deg) translateY(-3px)`});card.addEventListener('pointerleave',()=>card.style.transform=''); });
}
