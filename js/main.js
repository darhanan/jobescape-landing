document.documentElement.classList.add('js');

(function(){
  // soft reveal on scroll (#roles → .final): headings first, then the cards of each grid 60ms apart.
  // Runs first so a later error can't leave content hidden; CSS hides only .r elements, only under html.js.
  var heads='#roles .sec-head,#programs .sec-head,#progCar,#how .sec-head,#certificate .cert-txt,#reviews .sec-head,#faq .sec-head,.final h2';
  var grids='#roles .mosaic,#how .steps,#certificate .cert,#reviews .rev-track,#faq .acc,.final .fi-copy';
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

})();

(function(){
  // 5 · programs: Cosmos-style carousel. The active card is in the middle and raised; the rest line up on
  // both sides, lower, with dimmed text. Arrows, a swipe, a click on a side card or tabbing into it moves
  // the row; it loops. It also turns by itself every 4.5s while on screen, not while the pointer is on it
  // or focus is inside, and never with reduced motion.
  var car=document.getElementById('progCar');if(!car)return;
  var cards=[].slice.call(document.getElementById('progStage').children);
  var n=cards.length,cur=0,timer=0,INT=4500,MOVE=700,hover=false,focus=false,seen=true,prev=cards.map(function(){return null});
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,HIDE=Math.floor(n/2);
  function off(k){var o=k-cur;if(o>n/2)o-=n;if(o<-n/2)o+=n;return o}
  function place(c,x,op){c.style.setProperty('--x',x);c.style.setProperty('--op',op)}
  function snap(c,fn){c.classList.add('no-tr');fn();void c.offsetWidth;c.classList.remove('no-tr')}
  function render(first){cards.forEach(function(c,k){var o=off(k),a=Math.abs(o),p=prev[k],op=a>=HIDE?0:1;
      var midWrap=!!c._t;clearTimeout(c._t);c._t=0;
      c.style.zIndex=10-a;c.classList.toggle('on',o===0);
      c.setAttribute('aria-hidden',a>=HIDE?'true':'false');c.querySelector('a').tabIndex=a>=HIDE?-1:0;
      if(first||p===null||midWrap){snap(c,function(){place(c,o,op)});c.classList.toggle('far',a>=HIDE)}
      else if(Math.abs(o-p)>=HIDE){
        // wrapped round: slide out further the way it was going while fading, then jump to the other end unseen
        place(c,p+(p<0?-1:1),0);
        c._t=setTimeout(function(){c._t=0;snap(c,function(){place(c,o,0)});c.classList.toggle('far',a>=HIDE);
          requestAnimationFrame(function(){c.style.setProperty('--op',op)})},MOVE);
      }else{c.classList.remove('far');place(c,o,op);if(a>=HIDE)c._t=setTimeout(function(){c._t=0;c.classList.add('far')},MOVE)}
      prev[k]=o})}
  function go(k){cur=((k%n)+n)%n;render();schedule()}
  function schedule(){clearTimeout(timer);if(reduce||hover||focus||!seen||document.hidden)return;timer=setTimeout(function(){go(cur+1)},INT)}
  document.querySelectorAll('[data-pc]').forEach(function(b){b.addEventListener('click',function(){go(cur+(+b.dataset.pc))})});
  var swiped=false;
  cards.forEach(function(c,k){
    c.addEventListener('click',function(e){if(swiped){swiped=false;e.preventDefault();return}if(k!==cur){e.preventDefault();go(k)}});
    // only keyboard focus moves the row: a mouse click on a side card's button must not count as focus first
    c.addEventListener('focusin',function(e){if(k!==cur&&e.target.matches(':focus-visible'))go(k)})});
  car.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;hover=true;clearTimeout(timer)});
  car.addEventListener('pointerleave',function(e){if(e.pointerType!=='mouse')return;hover=false;schedule()});
  car.addEventListener('focusin',function(e){if(!e.target.matches(':focus-visible'))return;focus=true;clearTimeout(timer)});
  car.addEventListener('focusout',function(e){if(!car.contains(e.relatedTarget)){focus=false;schedule()}});
  document.addEventListener('visibilitychange',schedule);
  var x0=null,y0=0;
  car.addEventListener('pointerdown',function(e){x0=e.clientX;y0=e.clientY;swiped=false},{passive:true});
  car.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){swiped=true;go(cur+(dx<0?1:-1))}},{passive:true});
  car.addEventListener('pointercancel',function(){x0=null});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;schedule()},{threshold:.3}).observe(car);
  render(true);schedule();
})();

(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)return;

  // 8 · reviews ticker: clone the cards once so the row loops; speed stays ~40px/s at any width
  var mq=document.getElementById('revMq'),track=document.getElementById('revTrack');
  if(mq&&track){
    [].slice.call(track.children).forEach(function(c){var k=c.cloneNode(true);
      k.setAttribute('aria-hidden','true');k.setAttribute('inert','');track.appendChild(k)});
    mq.classList.add('on');
    var setDur=function(){track.style.setProperty('--mq-dur',Math.max(30,Math.round(track.scrollWidth/2/40))+'s')};
    setDur();window.addEventListener('resize',setDur);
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

(function(){
  // 11 · final: a drifting blue ASCII field behind the copy. Two octaves of value noise pick one of
  // . : - = + * # per cell; an ellipse around the copy stays clear and the field thickens toward the sides.
  // Draws only while on screen at ~24fps; with reduced motion it draws one still frame.
  var cv=document.getElementById('fiField');if(!cv||!cv.getContext)return;
  var box=cv.parentNode,copy=box.querySelector('.fi-copy'),ctx=cv.getContext('2d');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RAMP=' .:-=+*#',CW=8,CH=13,BLUE='4,133,247';
  var dpr=1,W=0,H=0,cols=0,rows=0,spr=[],cx=0,cy=0,rx=1,ry=1,fall=1.1,raf=0,last=0,visible=false;

  var P=new Uint8Array(512);
  (function(){var p=[],i,j,k,s=7;for(i=0;i<256;i++)p[i]=i;
    for(i=255;i>0;i--){s=(s*16807)%2147483647;j=s%(i+1);k=p[i];p[i]=p[j];p[j]=k}
    for(i=0;i<512;i++)P[i]=p[i&255]})();
  function vn(x,y){var xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi;xi&=255;yi&=255;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    var a=P[P[xi]+yi],b=P[P[xi+1]+yi],c=P[P[xi]+yi+1],d=P[P[xi+1]+yi+1];
    return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)/255}

  function sprites(){spr=[null];
    for(var k=1;k<RAMP.length;k++){var c=document.createElement('canvas'),g=c.getContext('2d');
      c.width=Math.ceil(CW*dpr);c.height=Math.ceil(CH*dpr);g.scale(dpr,dpr);
      g.font='500 12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='rgba('+BLUE+','+(0.22+0.62*k/(RAMP.length-1)).toFixed(3)+')';
      g.fillText(RAMP[k],CW/2,CH/2+.5);spr.push(c)}}
  function setup(){dpr=Math.min(2,window.devicePixelRatio||1);W=box.clientWidth;H=box.clientHeight;
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    cols=Math.ceil(W/CW);rows=Math.ceil(H/CH);
    var b=box.getBoundingClientRect(),r=copy.getBoundingClientRect();
    cx=r.left-b.left+r.width/2;cy=r.top-b.top+r.height/2;
    // phone: the copy spans the width, so the clear zone is a flat band and the field shows above and below
    if(W<600){rx=W*.62;ry=r.height/2+26;fall=.7}else{rx=Math.min(r.width,560)/2+70;ry=r.height/2+56;fall=1.1}
    sprites()}
  function draw(s){var T=s*.55,x,y,px,py,dx,dy,d,m,e,n,l,v,k=RAMP.length-1;
    ctx.clearRect(0,0,W,H);
    for(y=0;y<rows;y++){py=y*CH;dy=(py+CH/2-cy)/ry;
      for(x=0;x<cols;x++){px=x*CW;dx=(px+CW/2-cx)/rx;d=Math.sqrt(dx*dx+dy*dy);
        m=(d-1)/fall;if(m<=0)continue;if(m>1)m=1;
        // fade out over the top and bottom 64px so the field never ends in a hard edge
        v=Math.min(py+CH/2,H-py-CH/2)/64;if(v<1){if(v<=0)continue;m*=v}
        e=W<600?.6:Math.abs(px-W/2)/(W/2);
        n=vn(x*.045+T*.32,y*.13-T*.1)*.68+vn(x*.12-T*.45,y*.3+T*.16)*.32;
        l=(n*m*(.7+.5*e*e)-.2)/.62;if(l<=0)continue;
        l=Math.min(k,1+Math.floor(l*k));ctx.drawImage(spr[l],px,py,CW,CH)}}}
  function loop(now){raf=requestAnimationFrame(loop);if(now-last<42)return;last=now;draw(now/1000)}
  function start(){if(!raf&&!reduce)raf=requestAnimationFrame(loop)}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}

  setup();draw(3);
  var rt=0;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){setup();draw(performance.now()/1000)},120)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){setup();draw(performance.now()/1000)});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){visible=e[0].isIntersecting;visible?start():stop()}).observe(box);
  else start();
})();

(function(){
  // hero: one tool logo in focus at a time; the blue word in the headline follows it. The carousel is decoration
  // (aria-hidden; the h1 reads the tool list). Turns every 2.4s; waits while hovered, off screen or the tab is hidden.
  // Swipe or a side tile moves it by hand. With reduced motion it never turns on its own.
  var car=document.getElementById('heroCar');if(!car)return;
  var cards=[].slice.call(car.querySelectorAll('.hc-card'));
  var words=[].slice.call(document.querySelectorAll('#heroRot b'));
  var n=cards.length,cur=0,timer=0,INT=2400,hover=false,seen=true;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOVE=800; // ms, same as the .hc-card transition in styles.css
  function off(k){var o=k-cur;if(o>n/2)o-=n;if(o<-n/2)o+=n;return o}
  // place by distance from the active logo: [offset in tile widths, scale, opacity]. On desktop the two outer
  // logos would sit under the copy, so they stay invisible there.
  var mqD=matchMedia('(min-width:768px)'),prev=cards.map(function(){return null});
  function look(a){return [[0,1,1],[.98,.66,.6],[1.68,.45,mqD.matches?0:.26],[2.3,.3,0]][Math.min(a,3)]}
  function place(c,x,sc,op){c.style.setProperty('--x',x);c.style.setProperty('--sc',sc);c.style.setProperty('--op',op)}
  function snap(c,fn){c.classList.add('no-tr');fn();void c.offsetWidth;c.classList.remove('no-tr')}
  function render(first){cards.forEach(function(c,k){var o=off(k),a=Math.abs(o),L=look(a),p=prev[k],side=o<0?-1:1;
      // a wrap still in flight (fast clicks): it's invisible, so put it straight where it belongs
      var midWrap=!!c._t;clearTimeout(c._t);c._t=0;
      c.style.zIndex=10-a;c.classList.toggle('on',o===0);c.classList.toggle('far',a>2);
      if(first||p===null||midWrap)snap(c,function(){place(c,side*L[0],L[1],L[2])});
      else if(Math.abs(o-p)>=3){
        // wrapped round: fade out further the way it was going, then move to the other side while invisible
        var ps=p<0?-1:1;place(c,ps*2.3,.3,0);
        // …then fade in at the new spot
        c._t=setTimeout(function(){c._t=0;snap(c,function(){place(c,side*L[0],L[1],0)});requestAnimationFrame(function(){c.style.setProperty('--op',L[2])})},MOVE);
      }else place(c,side*L[0],L[1],L[2]);
      prev[k]=o});
    words.forEach(function(w,k){var was=w.classList.contains('on');w.classList.toggle('on',k===cur);w.classList.toggle('out',was&&k!==cur)})}
  function go(k){cur=(k+n)%n;render();schedule()}
  function schedule(){clearTimeout(timer);if(reduce||hover||!seen||document.hidden)return;timer=setTimeout(function(){go(cur+1)},INT)}
  var swiped=false;
  cards.forEach(function(c,k){c.addEventListener('click',function(){if(swiped){swiped=false;return}if(k!==cur)go(k)})});
  // hover pause only for a real mouse: touch fires an enter on tap but no leave
  car.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;hover=true;clearTimeout(timer)});
  car.addEventListener('pointerleave',function(e){if(e.pointerType!=='mouse')return;hover=false;schedule()});
  document.addEventListener('visibilitychange',schedule);
  var x0=null;
  car.addEventListener('pointerdown',function(e){x0=e.clientX;swiped=false},{passive:true});
  car.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40){swiped=true;go(cur+(dx<0?1:-1))}},{passive:true});
  car.addEventListener('pointercancel',function(){x0=null});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;schedule()},{threshold:.3}).observe(car);
  render(true);schedule();
  (mqD.addEventListener?mqD.addEventListener.bind(mqD,'change'):mqD.addListener.bind(mqD))(function(){render(true)});
})();
