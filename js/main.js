document.documentElement.classList.add('js');

(function(){
  // soft reveal on scroll (#roles → .final): headings first, then the cards of each grid 60ms apart.
  // Runs first so a later error can't leave content hidden; CSS hides only .r elements, only under html.js.
  var heads='#roles .sec-head,#programs .sec-head,#how .sec-head,#certificate .cert-txt,#reviews .sec-head,#faq .sec-head,.final h2';
  var grids='#roles .mosaic,#progTrack,#how .steps,#certificate .cert,#reviews .rev-track,#faq .acc,.final .fi-copy';
  var watch=[];
  [].forEach.call(document.querySelectorAll(heads),function(el){el.classList.add('r');watch.push(el)});
  [].forEach.call(document.querySelectorAll(grids),function(g){var k=0;
    [].forEach.call(g.children,function(c){if(c.classList.contains('r'))return;   // a heading inside the grid keeps its own timing
      c.classList.add('r');c.style.setProperty('--d',(++k*60)+'ms')});
    watch.push(g)});
  if(!('IntersectionObserver' in window)){watch.forEach(function(el){el.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.2});
  watch.forEach(function(el){io.observe(el)});
})();

(function(){
  var nav=document.getElementById('nav'),hero=document.querySelector('.hero'),product=document.getElementById('product');
  var burger=document.getElementById('burger'),sheet=document.getElementById('sheet');
  var st=document.getElementById('sticky'),stBtn=st.querySelector('a');
  var reduceMq=matchMedia('(prefers-reduced-motion: reduce)');
  // pinned: CSS made the hero sticky (it doesn't with reduced motion or on very short screens)
  // read every frame, not cached: Safari can run this before the stylesheet applies
  var pinned=false,heroH=1,lastP=-1,ticking=false,btnGone=false,atEnd=false;

  function update(){ticking=false;
    // read everything first, then write
    pinned=getComputedStyle(hero).position==='sticky';heroH=hero.offsetHeight||1;
    var y=window.scrollY,navH=nav.offsetHeight,prodTop=product.getBoundingClientRect().top;
    var p=pinned?Math.min(1,Math.max(0,y/heroH)):0;
    nav.classList.toggle('scrolled',y>4);
    // the nav stays transparent over the photo until the top of #product reaches it, or the menu opens
    nav.classList.toggle('over',!sheet.classList.contains('open')&&prodTop>navH);
    // hero → #product: progress for the blur / dim / fade in CSS
    if(p!==lastP){lastP=p;hero.style.setProperty('--hp',p.toFixed(4));hero.classList.toggle('moving',p>0);hero.classList.toggle('covered',p>=1)}
    // sticky CTA (phone): a pinned hero never scrolls its button away, so go by how much of the hero is covered;
    // hidden again over the final block
    var on=(pinned?y>heroH*.6:btnGone)&&!atEnd;
    st.classList.toggle('on',on);st.setAttribute('aria-hidden',!on);stBtn.tabIndex=on?0:-1}
  function schedule(){if(!ticking){ticking=true;requestAnimationFrame(update)}}

  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);window.addEventListener('load',schedule);
  (reduceMq.addEventListener?reduceMq.addEventListener.bind(reduceMq,'change'):reduceMq.addListener.bind(reduceMq))(schedule);
  update();

  if('IntersectionObserver' in window){
    // without the pinned hero (reduced motion) the CTA still follows the hero button leaving the screen
    new IntersectionObserver(function(e){btnGone=!e[0].isIntersecting&&e[0].boundingClientRect.top<0;schedule()}).observe(document.querySelector('.copy .btn'));
    new IntersectionObserver(function(e){atEnd=e[0].isIntersecting||e[0].boundingClientRect.top<0;schedule()}).observe(document.getElementById('final'));
  }
  // Tab back into a half-covered hero: bring it into full view instead of focusing under the next block
  hero.addEventListener('focusin',function(){if(pinned&&window.scrollY>0)window.scrollTo({top:0})});

  burger.addEventListener('click',function(){var o=sheet.classList.toggle('open');burger.setAttribute('aria-expanded',o);sheet.setAttribute('aria-hidden',!o);update()});

  document.querySelectorAll('[data-cta]').forEach(function(b){
    b.addEventListener('click',function(e){
      var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');
      s.className='ripple';s.style.width=s.style.height=d+'px';
      s.style.left=((e.clientX||r.left+r.width/2)-r.left-d/2)+'px';s.style.top=((e.clientY||r.top+r.height/2)-r.top-d/2)+'px';
      b.appendChild(s);setTimeout(function(){s.remove()},650);
    });
  });
})();

(function(){
  // 2 · ecosystem: one product video; the list follows its chapters, a click jumps to one
  var v=document.getElementById('ecoV'),box=v.parentNode,pp=document.getElementById('ecoPP');
  var tabs=[].slice.call(document.querySelectorAll('[data-eco]')),list=tabs[0].closest('ol');
  var CH=[0,6,17,24],END=32,cur=-1,userPaused=false,visible=false,loaded=false,raf=0;
  var mqD=matchMedia('(min-width:768px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var posterM=v.getAttribute('poster');
  function chapterAt(t){var i=0;for(var k=1;k<CH.length;k++)if(t>=CH[k]-.05)i=k;return i}
  function setTab(i){if(i===cur)return;cur=i;
    tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1;if(k!==i)t.style.setProperty('--p',0)});
    if(!mqD.matches){var b=tabs[i].parentNode,l=b.offsetLeft-16,r=b.offsetLeft+b.offsetWidth+16;
      if(l<list.scrollLeft||r>list.scrollLeft+list.clientWidth)list.scrollTo({left:l,behavior:'smooth'})}}
  function tick(){var t=v.currentTime||0,i=chapterAt(t),e=CH[i+1]||END;setTab(i);
    tabs[i].style.setProperty('--p',Math.max(0,Math.min(1,(t-CH[i])/(e-CH[i]))).toFixed(4));
    raf=v.paused?0:requestAnimationFrame(tick)}
  function load(){var src=v.dataset[mqD.matches?'srcD':'srcM'];if(loaded===src)return;
    var t=loaded?v.currentTime:0;loaded=src;v.poster=mqD.matches?v.dataset.posterD:posterM;v.src=src;
    if(t)v.addEventListener('loadedmetadata',function(){v.currentTime=t},{once:true})}
  function sync(){box.classList.toggle('paused',v.paused);pp.setAttribute('aria-label',v.paused?'Play video':'Pause video')}
  function play(){load();var r=v.play();if(r&&r.catch)r.catch(function(){sync()})}
  function want(){return visible&&!userPaused&&!reduce}
  v.addEventListener('play',function(){sync();if(!raf)raf=requestAnimationFrame(tick)});
  v.addEventListener('pause',sync);v.addEventListener('seeked',function(){if(v.paused)tick()});
  pp.addEventListener('click',function(){if(v.paused){userPaused=false;reduce=false;play()}else{userPaused=true;v.pause()}});
  tabs.forEach(function(t,k){t.addEventListener('click',function(){load();userPaused=false;reduce=false;
    var go=function(){v.currentTime=CH[k]+.04;setTab(k);play()};if(v.readyState>=1)go();else v.addEventListener('loadedmetadata',go,{once:true});play()})});
  list.addEventListener('keydown',function(e){var d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;
    if(!d)return;e.preventDefault();var n=tabs[(cur+d+tabs.length)%tabs.length];n.focus();n.click()});
  (mqD.addEventListener?mqD.addEventListener.bind(mqD,'change'):mqD.addListener.bind(mqD))(function(){if(loaded){var p=!v.paused;load();if(p)play()}else v.poster=mqD.matches?v.dataset.posterD:posterM});
  if(mqD.matches)v.poster=v.dataset.posterD;
  setTab(0);sync();
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){visible=e[0].isIntersecting;if(visible&&!loaded)load();if(want())play();else if(!visible&&!v.paused)v.pause()},{threshold:.35}).observe(box);
  }else{load();if(!reduce)play()}

  // 5 · programs arrows (desktop)
  var pt=document.getElementById('progTrack');
  document.querySelectorAll('[data-scroll]').forEach(function(b){b.addEventListener('click',function(){
    pt.scrollBy({left:(+b.dataset.scroll)*(pt.firstElementChild.offsetWidth+16),behavior:'smooth'})})});
})();

(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)return;

  // 8 · reviews ticker: clone the cards once so the row loops; speed stays ~40px/s at any width
  var mq=document.getElementById('revMq'),track=document.getElementById('revTrack'),pp=document.getElementById('revPP');
  if(mq&&track&&pp){
    [].slice.call(track.children).forEach(function(c){var k=c.cloneNode(true);
      k.setAttribute('aria-hidden','true');k.setAttribute('inert','');track.appendChild(k)});
    mq.classList.add('on');pp.hidden=false;
    var setDur=function(){track.style.setProperty('--mq-dur',Math.max(30,Math.round(track.scrollWidth/2/40))+'s')};
    setDur();window.addEventListener('resize',setDur);
    pp.addEventListener('click',function(){var s=mq.classList.toggle('stopped');
      pp.setAttribute('aria-label',s?'Play reviews':'Pause reviews')});
    // off screen the animation has nothing to show: pause it. The track is now far wider than the screen,
    // so the reveal's 20% threshold would never hit; reveal the cards when the container shows instead.
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){var v=e[0].isIntersecting;
      track.style.animationPlayState=v?'':'paused';if(v)track.classList.add('in')},{threshold:.2}).observe(mq);
    else track.classList.add('in');
  }

  // hero ratings: count up from zero once, keeping the exact final text
  [].forEach.call(document.querySelectorAll('.hero .trust b'),function(b){
    var n=b.lastChild;if(!n||n.nodeType!==3)return;
    var m=n.nodeValue.match(/^([\d.]+)(.*)$/);if(!m)return;
    var to=parseFloat(m[1]),dec=(m[1].split('.')[1]||'').length,rest=m[2],t0=0,dur=1400,delay=450;
    n.nodeValue=(0).toFixed(dec)+rest;
    function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
      n.nodeValue=(to*e).toFixed(dec)+rest;if(p<1)requestAnimationFrame(step);else n.nodeValue=m[1]+rest}
    setTimeout(function(){requestAnimationFrame(step)},delay);
  });
})();
