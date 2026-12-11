// Languages. The page is written in English; every other language comes from /locales/<code>.json
// (same keys as locales/en.json). There is no language switch on the page: the language is the visitor's
// browser language (navigator.languages), if we have it, else English. For checking a language by hand:
// the first part of the path (/ru/, /es-419/quiz.html, rewritten to the English files by vercel.json)
// or ?lang=ru wins over the browser.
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
  // the browser's languages, best first: es-MX → es-419 (Spain stays es), pt-BR → pt-br, no/nn → nb,
  // hi → Hindi in Devanagari (Hinglish only by address), iw → he, zh-* → zh; otherwise the base language
  function fromBrowser(){var list=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'en'];
    for(var i=0;i<list.length;i++){var t=String(list[i]).toLowerCase(),p=t.split('-'),b=p[0],r=p[1]||'',c=null;
      if(b==='es')c=(!r||r==='es')?'es':'es-419';
      else if(b==='pt')c=r==='br'?'pt-br':'pt';
      else if(b==='no'||b==='nn'||b==='nb')c='nb';
      else if(b==='hi')c='hi-deva';
      else if(b==='iw')c='he';
      else c=b;
      if(byCode[c])return byCode[c]}
    return null}
  var auto=!fromPath&&!fromQuery;
  var loc=fromPath||fromQuery||fromBrowser()||byCode.en,lang=loc.code;
  var root=document.documentElement;
  root.lang=loc.tag;root.dir=loc.rtl?'rtl':'ltr';

  var dict={},resolve,ready=new Promise(function(r){resolve=r});
  function t(key,fallback){return Object.prototype.hasOwnProperty.call(dict,key)?dict[key]:fallback}
  // a link inside the site keeps a language set by hand: href("/quiz.html") → "/ru/quiz.html" or "/quiz.html?lang=ru";
  // a language that came from the browser needs nothing (the next page finds it the same way)
  function href(p){return auto||lang==='en'?p:(fromPath?'/'+lang+(p==='/'?'/':p):p+(p.indexOf('?')<0?'?':'&')+'lang='+lang)}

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
    if(!auto&&lang!=='en')[].forEach.call(document.querySelectorAll('a[href^="/"]'),function(a){var h=a.getAttribute('href');
      if(h==='/'||/^\/quiz\.html/.test(h))a.setAttribute('href',href(h))});
  }

  function done(){if(hide){hide.remove();hide=null}resolve()}
  Promise.race([Promise.all([load,dom]).then(function(r){dict=r[0]||{}}).catch(function(e){console.warn('i18n: no strings for '+lang,e)}),timeout])
    .then(function(){return dom}).then(function(){try{apply()}finally{done()}});

  window.I18N={lang:lang,locale:loc,locales:LOCALES,auto:auto,intl:INTL[lang]||loc.tag,t:t,href:href,ready:ready};
})();
