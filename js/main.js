document.documentElement.classList.add('js');

// Everything below waits for the page's language (js/i18n.js): the text is swapped in first, so the review
// cards are cloned, dates written and numbers counted in that language.
var I18N=window.I18N||{lang:'en',intl:'en',t:function(k,f){return f},ready:Promise.resolve()};
I18N.ready.then(function(){

(function(){
  // reviews: each date is "N days ago" (data-ago), so the cards always look recent; written in the page's language
  var fmt=new Intl.DateTimeFormat(I18N.intl,{day:'numeric',month:'short',year:'numeric'});
  [].forEach.call(document.querySelectorAll('.rev-date[data-ago]'),function(el){
    var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(+el.dataset.ago||0));
    el.textContent=fmt.format(d);el.setAttribute('datetime',d.toISOString().slice(0,10))});
  // hero ratings: numbers in the page's language (4,4 · 250 тыс.)
  [].forEach.call(document.querySelectorAll('.hero .trust data.n'),function(el){
    var dec=+el.dataset.dec||0,o=el.hasAttribute('data-compact')?{notation:'compact',maximumFractionDigits:0}:{minimumFractionDigits:dec,maximumFractionDigits:dec};
    var nf=new Intl.NumberFormat(I18N.intl,o),suf=el.dataset.suffix||'';el._fmt={format:function(x){return nf.format(x)+suf}};el.textContent=el._fmt.format(+el.value)});
})();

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
  var nav=document.getElementById('nav'),hero=document.querySelector('.hero');
  var burger=document.getElementById('burger'),sheet=document.getElementById('sheet');
  var st=document.getElementById('sticky'),stBtn=st.querySelector('a');
  var reduceMq=matchMedia('(prefers-reduced-motion: reduce)');
  // pinned: CSS made the hero sticky (it doesn't with reduced motion or on very short screens)
  // read every frame, not cached: Safari can run this before the stylesheet applies
  var pinned=false,heroH=1,lastP=-1,ticking=false,atEnd=false;

  function update(){ticking=false;
    // read everything first, then write
    pinned=getComputedStyle(hero).position==='sticky';heroH=hero.offsetHeight||1;
    var y=window.scrollY;
    var p=pinned?Math.min(1,Math.max(0,y/heroH)):0;
    nav.classList.toggle('scrolled',y>4);
    // hero → #product: progress for the blur / dim / fade in CSS
    if(p!==lastP){lastP=p;hero.style.setProperty('--hp',p.toFixed(4));hero.classList.toggle('moving',p>0);hero.classList.toggle('covered',p>=1)}
    // sticky CTA (phone): pinned to the bottom of the screen from the start (the hero has no button of its own
    // there); hidden over the final block, which has its own
    var on=!atEnd;
    st.classList.toggle('on',on);st.setAttribute('aria-hidden',!on);stBtn.tabIndex=on?0:-1}
  function schedule(){if(!ticking){ticking=true;requestAnimationFrame(update)}}

  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);window.addEventListener('load',schedule);
  (reduceMq.addEventListener?reduceMq.addEventListener.bind(reduceMq,'change'):reduceMq.addListener.bind(reduceMq))(schedule);
  update();

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){atEnd=e[0].isIntersecting||e[0].boundingClientRect.top<0;schedule()}).observe(document.getElementById('final'));
  }
  // Tab back into a half-covered hero: bring it into full view instead of focusing under the next block
  hero.addEventListener('focusin',function(){if(pinned&&window.scrollY>0)window.scrollTo({top:0})});

  burger.addEventListener('click',function(){var o=sheet.classList.toggle('open');burger.setAttribute('aria-expanded',o);sheet.setAttribute('aria-hidden',!o);update()});

  // The nav must fit in one row in every language. 768+: if the links don't fit, they fold into the burger
  // menu; phone: if Log in doesn't fit next to the logo, it moves into the menu (CSS .nav.compact).
  // Measured with everything shown, in the same frame, so nothing flickers.
  var navWrap=nav.querySelector('.wrap'),desk=matchMedia('(min-width:768px)');
  function fit(){nav.classList.remove('compact');
    var fits=navWrap.scrollWidth<=navWrap.clientWidth+1;
    if(!fits)nav.classList.add('compact');
    else if(desk.matches&&sheet.classList.contains('open')){sheet.classList.remove('open');burger.setAttribute('aria-expanded','false');sheet.setAttribute('aria-hidden','true')}}
  fit();window.addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  // a link in the sheet closes it (it jumps to a section of this page)
  sheet.addEventListener('click',function(e){if(e.target.closest('a[href^="#"]')){sheet.classList.remove('open');burger.setAttribute('aria-expanded','false');sheet.setAttribute('aria-hidden','true');update()}});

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
    if(!mqD.matches){var b=tabs[i].parentNode.getBoundingClientRect(),r=list.getBoundingClientRect(),dx=0;
      if(b.left<r.left+16)dx=b.left-r.left-16;else if(b.right>r.right-16)dx=b.right-r.right+16;
      if(dx)list.scrollBy({left:dx,behavior:'smooth'})}}
  function tick(){var t=v.currentTime||0,i=chapterAt(t),e=CH[i+1]||END;setTab(i);
    tabs[i].style.setProperty('--p',Math.max(0,Math.min(1,(t-CH[i])/(e-CH[i]))).toFixed(4));
    raf=v.paused?0:requestAnimationFrame(tick)}
  function load(){var src=v.dataset[mqD.matches?'srcD':'srcM'];if(loaded===src)return;
    var t=loaded?v.currentTime:0;loaded=src;v.poster=mqD.matches?v.dataset.posterD:posterM;v.src=src;
    if(t)v.addEventListener('loadedmetadata',function(){v.currentTime=t},{once:true})}
  function sync(){box.classList.toggle('paused',v.paused);pp.setAttribute('aria-label',v.paused?I18N.t('a11y.play','Play video'):I18N.t('a11y.pause','Pause video'))}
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
  // with few cards all stay visible; with more, the one opposite the active card hides (that's where it wraps)
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,HIDE=n<6?Infinity:Math.floor(n/2);
  // 768+: no carousel, the cards stand in one row (CSS); every card is active and nothing turns by itself
  var desk=matchMedia('(min-width:768px)');
  function off(k){var o=k-cur;if(o>n/2)o-=n;if(o<-n/2)o+=n;return o}
  function place(c,x,op){c.style.setProperty('--x',x);c.style.setProperty('--op',op)}
  function snap(c,fn){c.classList.add('no-tr');fn();void c.offsetWidth;c.classList.remove('no-tr')}
  function render(first){
    if(desk.matches){cards.forEach(function(c,k){clearTimeout(c._t);c._t=0;c.classList.add('on');c.classList.remove('far');
      c.setAttribute('aria-hidden','false');c.querySelector('a').tabIndex=0;prev[k]=null});return}
    cards.forEach(function(c,k){var o=off(k),a=Math.abs(o),p=prev[k],op=a>=HIDE?0:1;
      var midWrap=!!c._t;clearTimeout(c._t);c._t=0;
      c.style.zIndex=10-a;c.classList.toggle('on',o===0);
      c.setAttribute('aria-hidden',a>=HIDE?'true':'false');c.querySelector('a').tabIndex=a>=HIDE?-1:0;
      if(first||p===null||midWrap){snap(c,function(){place(c,o,op)});c.classList.toggle('far',a>=HIDE)}
      else if(Math.abs(o-p)>1){
        // wrapped round: slide out further the way it was going while fading, then jump to the other end unseen
        place(c,p+(p<0?-1:1),0);
        c._t=setTimeout(function(){c._t=0;snap(c,function(){place(c,o,0)});c.classList.toggle('far',a>=HIDE);
          requestAnimationFrame(function(){c.style.setProperty('--op',op)})},MOVE);
      }else{c.classList.remove('far');place(c,o,op);if(a>=HIDE)c._t=setTimeout(function(){c._t=0;c.classList.add('far')},MOVE)}
      prev[k]=o})}
  function go(k){cur=((k%n)+n)%n;render();schedule()}
  function schedule(){clearTimeout(timer);if(desk.matches||reduce||hover||focus||!seen||document.hidden)return;timer=setTimeout(function(){go(cur+1)},INT)}
  document.querySelectorAll('[data-pc]').forEach(function(b){b.addEventListener('click',function(){go(cur+(+b.dataset.pc))})});
  var swiped=false;
  cards.forEach(function(c,k){
    c.addEventListener('click',function(e){if(desk.matches)return;if(swiped){swiped=false;e.preventDefault();return}if(k!==cur){e.preventDefault();go(k)}});
    // only keyboard focus moves the row: a mouse click on a side card's button must not count as focus first
    c.addEventListener('focusin',function(e){if(!desk.matches&&k!==cur&&e.target.matches(':focus-visible'))go(k)})});
  car.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;hover=true;clearTimeout(timer)});
  car.addEventListener('pointerleave',function(e){if(e.pointerType!=='mouse')return;hover=false;schedule()});
  car.addEventListener('focusin',function(e){if(!e.target.matches(':focus-visible'))return;focus=true;clearTimeout(timer)});
  car.addEventListener('focusout',function(e){if(!car.contains(e.relatedTarget)){focus=false;schedule()}});
  document.addEventListener('visibilitychange',schedule);
  var x0=null,y0=0;
  car.addEventListener('pointerdown',function(e){x0=e.clientX;y0=e.clientY;swiped=false},{passive:true});
  car.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;
    if(!desk.matches&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){swiped=true;go(cur+(dx<0?1:-1))}},{passive:true});
  car.addEventListener('pointercancel',function(){x0=null});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;schedule()},{threshold:.3}).observe(car);
  desk.addEventListener('change',function(){render(true);schedule()});
  render(true);schedule();
})();

(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)return;

  // 8 · reviews ticker: clone the cards once so the row loops, then scroll the row ~40px/s. It is a real
  // scroll box, so it can be swiped or dragged either way. A finger on it, the mouse over it or focus in it
  // stops it; it carries on 2.5s after the last touch or swipe.
  // The loop length is measured from the first card to its first clone, not from the track's width: Safari
  // can size the track far wider than its cards, and half of that lands on empty space (the row vanished).
  // The row holds 7+ copies and starts in the middle one, so even a hard fling never reaches an end. Its
  // position is never moved while a finger is on it or it is still gliding: setting scrollLeft during a
  // momentum scroll made the cards blink out on phones. It is re-centred only once the row has come to rest.
  var mq=document.getElementById('revMq'),track=document.getElementById('revTrack');
  if(mq&&track){
    var cards=[].slice.call(track.children),first=null,sets=1;
    var copy=function(){cards.forEach(function(c){var k=c.cloneNode(true);
      k.setAttribute('aria-hidden','true');k.setAttribute('inert','');track.appendChild(k);first=first||k});sets++};
    mq.classList.add('on');copy();
    var len=function(){return first.offsetLeft-cards[0].offsetLeft};
    // the middle copy, one loop and the widest screen must fit after it (wide monitors).
    // Checked when the row shows and on resize, not now: Safari may run this before the CSS applies.
    var fill=function(){var L=len(),W=Math.max(screen.width||0,mq.clientWidth);
      while(L>0&&sets<12&&(sets<7||(Math.floor(sets/2)+1)*L+W+32>sets*L))copy()};
    addEventListener('resize',fill);
    var SPEED=40,IDLE=2500,pos=0,set=-1,last=0,raf=0,seen=false,hover=false,touching=false,focus=false,until=0,centred=false,rest=0;
    // the same view in the middle copy
    var centre=function(){var L=len();if(L<=0)return;var x=mq.scrollLeft,to=Math.floor(sets/2)*L+(x%L+L)%L;
      if(Math.abs(to-x)>1)mq.scrollLeft=set=to;pos=mq.scrollLeft};
    // once at rest: re-centre only if the reader has swiped close to either end
    var settle=function(){clearTimeout(rest);rest=setTimeout(function(){if(touching)return;var L=len(),x=mq.scrollLeft;
      if(x<L||x>mq.scrollWidth-mq.clientWidth-L)centre()},250)};
    var held=function(){return hover||touching||focus||document.hidden||performance.now()<until};
    var frame=function(t){raf=requestAnimationFrame(frame);var dt=last?Math.min(.05,(t-last)/1000):0;last=t;
      // moved by someone else (a trackpad or wheel) since our last step: that's the reader, so wait
      if(set>=0&&Math.abs(mq.scrollLeft-set)>1){until=performance.now()+IDLE;set=mq.scrollLeft}
      if(held()){pos=set=mq.scrollLeft;return}
      // running on its own: past the end of the middle copy, step back one loop (the view is identical)
      pos+=SPEED*dt;var L=len(),m=Math.floor(sets/2)*L;if(L>0&&(pos>=m+L||pos<m))pos=m+(pos%L+L)%L;
      var x=Math.round(pos);if(x!==mq.scrollLeft){mq.scrollLeft=x;set=mq.scrollLeft}};
    var start=function(){fill();if(!centred&&len()>0){centre();centred=true}if(!raf){last=0;raf=requestAnimationFrame(frame)}};
    var stop=function(){cancelAnimationFrame(raf);raf=0};
    // a scroll we did not make is the reader swiping (or the glide after it): wait, and re-centre at rest
    mq.addEventListener('scroll',function(){if(Math.abs(mq.scrollLeft-set)>1){until=performance.now()+IDLE;settle()}},{passive:true});
    mq.addEventListener('touchstart',function(){touching=true;clearTimeout(rest)},{passive:true});
    var release=function(){touching=false;until=performance.now()+IDLE;settle()};
    mq.addEventListener('touchend',release,{passive:true});mq.addEventListener('touchcancel',release,{passive:true});
    mq.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true});
    mq.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hover=false});
    mq.addEventListener('focusin',function(){focus=true});
    mq.addEventListener('focusout',function(e){if(!mq.contains(e.relatedTarget))focus=false});
    // runs only while on screen. The track is far wider than the screen, so the reveal's 20% threshold
    // would never hit; reveal the cards when the container shows instead.
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;
      if(seen){track.classList.add('in');start()}else stop()},{threshold:.2}).observe(mq);
    else{track.classList.add('in');start()}
  }

  // hero ratings: count up from zero once, in the page's number format, ending on the exact value
  [].forEach.call(document.querySelectorAll('.hero .trust data.n'),function(el){
    var f=el._fmt,to=+el.value,final=el.textContent,t0=0,dur=1400,delay=450;if(!f)return;
    el.textContent=f.format(0);
    function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
      el.textContent=p<1?f.format(to*e):final;if(p<1)requestAnimationFrame(step)}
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
  var dpr=1,W=0,H=0,cols=0,rows=0,spr=[],cx=0,cy=0,rx=1,ry=1,fall=1.1,gain=1,bias=.2,fade=64,raf=0,last=0,visible=false;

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
    // phone: the copy spans the width, so the clear zone is a tight band around it; the field reaches full
    // strength quickly and runs denser (gain/bias), with a shorter fade at the edges, so it reads on a small screen
    if(W<600){rx=W*.46;ry=r.height/2+14;fall=.4;gain=1.35;bias=.08;fade=28}
    else{rx=Math.min(r.width,560)/2+70;ry=r.height/2+56;fall=1.1;gain=1;bias=.2;fade=64}
    sprites()}
  function draw(s){var T=s*.55,x,y,px,py,dx,dy,d,m,e,n,l,v,k=RAMP.length-1;
    ctx.clearRect(0,0,W,H);
    for(y=0;y<rows;y++){py=y*CH;dy=(py+CH/2-cy)/ry;
      for(x=0;x<cols;x++){px=x*CW;dx=(px+CW/2-cx)/rx;d=Math.sqrt(dx*dx+dy*dy);
        m=(d-1)/fall;if(m<=0)continue;if(m>1)m=1;
        // fade out over the top and bottom edge so the field never ends in a hard line
        v=Math.min(py+CH/2,H-py-CH/2)/fade;if(v<1){if(v<=0)continue;m*=v}
        e=W<600?.85:Math.abs(px-W/2)/(W/2);
        n=vn(x*.045+T*.32,y*.13-T*.1)*.68+vn(x*.12-T*.45,y*.3+T*.16)*.32;
        l=(n*m*(.7+.5*e*e)*gain-bias)/.62;if(l<=0)continue;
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
  // hero: the fan of three program cards. Slots l / c / r (data-slot, placed by CSS). The pointer on a side card
  // brings it to the middle (it swaps with the middle one); a tap or keyboard focus on a side card does the same
  // instead of following the link. Every 5s the fan turns by itself: the right card comes to the middle, the
  // middle one moves left and the left one goes round behind to the right. Not while the pointer or focus is on
  // the fan, not while the hero is off screen, never with reduced motion.
  var fan=document.getElementById('heroFan');if(!fan)return;
  var items=[].slice.call(fan.children),INT=5000,timer=0,hover=false,focus=false,seen=true,blocked=null;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pos={};items.forEach(function(li){pos[li.dataset.slot]=li});
  function apply(next){items.forEach(function(li){li.classList.remove('back')});
    ['l','c','r'].forEach(function(s){var li=next[s],was=li.dataset.slot;
      if((was==='l'&&s==='r')||(was==='r'&&s==='l'))li.classList.add('back');
      li.dataset.slot=s});
    pos=next}
  function toCenter(li){var s=li.dataset.slot;if(s==='c')return;
    var next={l:pos.l,c:li,r:pos.r};next[s]=pos.c;apply(next);
    // the old middle card now sits under the pointer: it must not jump straight back
    blocked=pos[s];schedule()}
  function turn(){apply({l:pos.c,c:pos.r,r:pos.l});schedule()}
  function schedule(){clearTimeout(timer);if(reduce||hover||focus||!seen||document.hidden)return;timer=setTimeout(turn,INT)}
  items.forEach(function(li){var a=li.querySelector('a');
    li.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse'||li===blocked)return;toCenter(li)});
    li.addEventListener('pointerleave',function(){if(li===blocked)blocked=null});
    a.addEventListener('click',function(e){if(li.dataset.slot!=='c'){e.preventDefault();toCenter(li)}});
    a.addEventListener('focus',function(){if(a.matches(':focus-visible'))toCenter(li)})});
  fan.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;hover=true;clearTimeout(timer)});
  fan.addEventListener('pointerleave',function(e){if(e.pointerType!=='mouse')return;hover=false;blocked=null;schedule()});
  fan.addEventListener('focusin',function(){focus=true;clearTimeout(timer)});
  fan.addEventListener('focusout',function(e){if(!fan.contains(e.relatedTarget)){focus=false;schedule()}});
  document.addEventListener('visibilitychange',schedule);
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;schedule()},{threshold:.2}).observe(fan);
  schedule();
})();

(function(){
  // FAQ: a question opens and closes smoothly (the height eases) instead of jumping. A click mid-way turns it
  // round from where it is. With reduced motion the native <details> toggle is left alone.
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
  [].forEach.call(document.querySelectorAll('.acc details'),function(d){
    var s=d.querySelector('summary'),anim=null,closing=false;
    s.addEventListener('click',function(e){e.preventDefault();
      var from=d.offsetHeight,opening=!d.open||closing;
      if(anim)anim.cancel();
      if(opening){closing=false;d.open=true}else closing=true;
      var to=opening?d.offsetHeight:s.offsetHeight+(d.offsetHeight-d.clientHeight);
      d.style.overflow='hidden';
      anim=d.animate({height:[from+'px',to+'px']},{duration:opening?360:280,easing:'cubic-bezier(.2,.8,.2,1)'});
      anim.onfinish=function(){anim=null;d.style.overflow='';if(closing){closing=false;d.open=false}};
    });
  });
})();

});
