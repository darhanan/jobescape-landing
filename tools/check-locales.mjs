// Checks every locales/<code>.json against locales/en.json:  node tools/check-locales.mjs
// Same keys; no line breaks or "\n" written out in the text (the old site showed "o\nClaude");
// the same HTML tags as English; valid entities (&amp;, not a bare &); not left in English by mistake.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../locales');
const en=JSON.parse(fs.readFileSync(path.join(dir,'en.json'),'utf8'));
const tags=s=>(s.match(/<[^>]+>/g)||[]).join('');
// short strings that may well be the same as English (brand names, "FAQ", "Start"…)
const sameOk=new Set(['a11y.home','meta.title','quiz.metaTitle','faq.kicker','nav.faq','cta.start','prog.m365','product.tab4.short']);
let bad=0;
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')&&f!=='en.json').sort()){
  const t=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')),errs=[];
  for(const k of Object.keys(en))if(!(k in t))errs.push(`missing ${k}`);
  for(const [k,v] of Object.entries(t)){
    if(!(k in en)){errs.push(`extra ${k}`);continue}
    if(typeof v!=='string'||!v.trim()){errs.push(`${k}: empty`);continue}
    if(/\\n|\n|\r|<br/i.test(v))errs.push(`${k}: line break in text`);
    if(tags(v)!==tags(en[k]))errs.push(`${k}: tags differ from English`);
    if(/&(?![a-z]+;|#\d+;)/i.test(v))errs.push(`${k}: bare &`);
    // city names are often spelled the same; Hinglish keeps some English labels on purpose
    if(v===en[k]&&en[k].length>12&&!sameOk.has(k)&&!/^rev\d\.place$/.test(k)&&f!=='hi.json')errs.push(`${k}: still English`);
  }
  console.log(f.padEnd(14),errs.length?'✗ '+errs.join(' · '):'✓');bad+=errs.length;
}
process.exitCode=bad?1:0;
