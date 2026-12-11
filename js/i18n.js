// Languages. The page is written in English; every other language comes from /locales/<code>.json
// (same keys as locales/en.json). The language is the first part of the path (/ru/, /es-419/quiz.html,
// rewritten to the English files by vercel.json) or ?lang=ru; no prefix means English.
// Loaded in <head> without defer: it sets <html lang/dir> at once and keeps the page hidden until the
// strings are in (at most 3s, then the English text shows), so English never flashes first.
// Elements: data-i18n="key" replaces the inner HTML; data-i18n-attr="aria-label:key;alt:key2" sets attributes.
// Scripts wait for I18N.ready before they read or copy any text (main.js clones the review cards).
(function(){
  // code, name in its own language, tag for <html lang> and Intl (dates, numbers), right-to-left
  var LOCALES=[
    ['en','English','en'],['ar','العربية','ar',1],['bg','Български','bg'],['cs','Čeština','cs'],['da','Dansk','da'],
    ['de','Deutsch','de'],['el','Ελληνικά','el'],['es','Español','es'],['es-419','Español (Latinoamérica)','es-419'],
    ['fi','Suomi','fi'],['fr','Français','fr'],['he','עברית','he',1],['hi','Hindi (Hinglish)','hi-Latn'],
    ['hi-deva','हिन्दी','hi'],['hr','Hrvatski','hr'],['hu','Magyar','hu'],['it','Italiano','it'],['ja','日本語','ja'],
    ['ka','ქართული','ka'],['ko','한국어','ko'],['lt','Lietuvių','lt'],['nb','Norsk bokmål','nb'],['nl','Nederlands','nl'],
    ['pl','Polski','pl'],['pt','Português','pt-PT'],['pt-br','Português (Brasil)','pt-BR'],['ro','Română','ro'],
    ['ru','Русский','ru'],['sk','Slovenčina','sk'],['sl','Slovenščina','sl'],['sr','Srpski','sr-Latn'],['sv','Svenska','sv'],
    ['tr','Türkçe','tr'],['zh','中文','zh-Hans']
  ].map(function(l){return {code:l[0],name:l[1],tag:l[2],rtl:!!l[3]}});
  var byCode={};LOCALES.forEach(function(l){byCode[l.code]=l});
  // Intl has no Hinglish: dates and numbers there read as in Indian English
  var INTL={'hi':'en-IN'};

  var path=location.pathname,m=path.match(/^\/([a-z]{2}(?:-[a-z0-9]+)?)(\/|$)/i),fromPath=m&&byCode[m[1].toLowerCase()];
  var q=new URLSearchParams(location.search).get('lang'),fromQuery=q&&byCode[q.toLowerCase()];
  var loc=fromPath||fromQuery||byCode.en,lang=loc.code;
  // the page's own path without the language part: "/" or "/quiz.html"
  var page=fromPath?(path.slice(m[0].length-(m[2]?1:0))||'/'):path;
  if(page.charAt(0)!=='/')page='/'+page;
  var root=document.documentElement;
  root.lang=loc.tag;root.dir=loc.rtl?'rtl':'ltr';

  var dict={},resolve,ready=new Promise(function(r){resolve=r});
  function t(key,fallback){return Object.prototype.hasOwnProperty.call(dict,key)?dict[key]:fallback}
  // a link inside the site in the current language: href("/quiz.html?program=video") → "/ru/quiz.html?program=video"
  function href(p){return lang==='en'?p:(fromPath?'/'+lang+(p==='/'?'/':p):p+(p.indexOf('?')<0?'?':'&')+'lang='+lang)}

  var hide=null;
  if(lang!=='en'){hide=document.createElement('style');hide.textContent='body{visibility:hidden}';document.head.appendChild(hide)}
  var load=lang==='en'?Promise.resolve({}):fetch('/locales/'+lang+'.json').then(function(r){if(!r.ok)throw r.status;return r.json()});
  var dom=new Promise(function(r){if(document.readyState!=='loading')r();else document.addEventListener('DOMContentLoaded',r)});
  var timeout=new Promise(function(r){setTimeout(function(){r(null)},3000)});

  // attributes and the tab title take plain text: &amp; / &nbsp; in a string become the characters
  var dec=document.createElement('textarea');
  function plain(v){dec.innerHTML=v;return dec.value}

  function apply(){
    [].forEach.call(document.querySelectorAll('[data-i18n]'),function(el){var v=t(el.getAttribute('data-i18n'));
      if(v==null)return;if(el.tagName==='TITLE')document.title=plain(v);else el.innerHTML=v});
    [].forEach.call(document.querySelectorAll('[data-i18n-attr]'),function(el){
      el.getAttribute('data-i18n-attr').split(';').forEach(function(p){var kv=p.split(':'),v=t(kv[1]);if(v!=null)el.setAttribute(kv[0],plain(v))})});
    // links to our own pages keep the language
    if(lang!=='en')[].forEach.call(document.querySelectorAll('a[href^="/"]'),function(a){var h=a.getAttribute('href');
      if(h==='/'||/^\/quiz\.html/.test(h))a.setAttribute('href',href(h))});
    menu()}

  // the language button in the nav and its list
  function menu(){
    var btn=document.getElementById('langBtn'),box=document.getElementById('langMenu'),list=document.getElementById('langList');
    if(!btn||!box||!list)return;
    document.getElementById('langCode').textContent=lang.toUpperCase();
    btn.setAttribute('aria-label',plain(t('lang.title','Language'))+': '+loc.name);
    LOCALES.forEach(function(l){var li=document.createElement('li'),a=document.createElement('a');
      a.href=l.code==='en'?page:'/'+l.code+(page==='/'?'/':page);a.lang=l.tag;a.hreflang=l.tag;a.textContent=l.name;
      if(l.code===lang)a.setAttribute('aria-current','true');
      // keep the place on the page (#faq) and the query (?program=) when switching
      a.addEventListener('click',function(){var s=location.search.replace(/([?&])lang=[^&]*&?/,'$1').replace(/[?&]$/,'');a.href=a.getAttribute('href')+s+location.hash});
      li.appendChild(a);list.appendChild(li)});
    function open(o){box.hidden=!o;btn.setAttribute('aria-expanded',o);root.classList.toggle('lang-open',o);
      if(o){var cur=list.querySelector('[aria-current]');(cur||list.querySelector('a')).focus({preventScroll:true});if(cur)cur.scrollIntoView({block:'nearest'})}}
    btn.addEventListener('click',function(){open(box.hidden)});
    document.addEventListener('click',function(e){if(!box.hidden&&!box.contains(e.target)&&!btn.contains(e.target))open(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden){open(false);btn.focus()}});
    box.addEventListener('focusout',function(e){if(e.relatedTarget&&!box.contains(e.relatedTarget)&&e.relatedTarget!==btn)open(false)});
  }

  function done(){if(hide){hide.remove();hide=null}resolve()}
  Promise.race([Promise.all([load,dom]).then(function(r){dict=r[0]||{}}).catch(function(e){console.warn('i18n: no strings for '+lang,e)}),timeout])
    .then(function(){return dom}).then(function(){try{apply()}finally{done()}});

  window.I18N={lang:lang,locale:loc,locales:LOCALES,intl:INTL[lang]||loc.tag,t:t,href:href,ready:ready};
})();
