// Funnel · step 1: choosing a program enables Continue; the choice is kept for the next steps
// (localStorage "je.program" and ?program= on the next URL).
// Where Continue goes: set data-next on each option in quiz.html once the next step exists.
(function(){
  var form=document.getElementById('qzForm'),next=document.getElementById('qzNext'),note=document.getElementById('qzNote');
  var KEY='je.program';
  function chosen(){return form.querySelector('.qo-in:checked')}
  function sync(){next.disabled=!chosen();note.textContent=''}
  form.addEventListener('change',function(){var c=chosen();if(c){try{localStorage.setItem(KEY,c.value)}catch(e){}}sync()});
  // preselect: ?program= from a landing card wins, else the earlier choice (coming back to the page)
  var fromUrl=new URLSearchParams(location.search).get('program');
  try{var saved=fromUrl||localStorage.getItem(KEY),el=saved&&form.querySelector('.qo-in[value="'+saved+'"]');if(el){el.checked=true;if(fromUrl)localStorage.setItem(KEY,fromUrl)}}catch(e){}
  sync();
  form.addEventListener('submit',function(e){e.preventDefault();var c=chosen();if(!c)return;
    var to=c.dataset.next;
    if(!to){note.textContent=window.I18N?I18N.t('quiz.next','The next step isn’t ready yet.'):'The next step isn’t ready yet.';return}   // placeholder until the funnel continues
    location.href=to+(to.indexOf('?')<0?'?':'&')+'program='+encodeURIComponent(c.value)});
})();
