/* LIST READER — turns an imperfect vocabulary table into clean pairs.
   Used by make-list.html, after data/corpus.js and own-lists.js. Nothing is sent anywhere.
   READER.text(string) → a grid of cells ; READER.table(grid) → {rows:[[Spanish, English, heading]], notes:[…]} */
(function(){
"use strict";
var O=window.OWN, K=O.K, FR=O.FR, ART=FR?/^(?:(?:le|la|les|un|une|des)\s+|l')/i:/^(el|la|los|las|un|una|unos|unas)\s+/i;
function artOf(f){ return ((ART.exec(f)||[""])[0]).trim().toLowerCase(); }
function na(s){ return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/g,"oe").replace(/\s+/g," ").trim(); }
function bare(s){ return na(String(s).replace(/\([^)]*\)/g," ")).replace(ART,"").replace(/[¿?¡!]/g,""); }
function gl(s){ return na(String(s).replace(/\([^)]*\)/g," ")).replace(/^(to|the|a|an) /,""); }
var FORMS={}, GLOSS={};
window.CORPUS.forEach(function(e){ e[K].forEach(function(f){ var k=bare(f); (FORMS[k]=FORMS[k]||[]).push({f:f,en:e.en}); }); e.en.forEach(function(g){ GLOSS[gl(g)]=1; }); });

var HEADES=FR?/^(french|français|francais|mots?|vocabulaire|terme|french (word|phrase|term|vocabulary)s?|target language|tl)$/i:/^(spanish|español|espanol|castellano|palabras?|vocabulario|término|spanish (word|phrase|term|vocabulary)s?|target language|tl)$/i,
    HEADEN=/^(english|anglais|sens|traduction|inglés|ingles|meaning|translation|traducción|traduccion|significado|definition|definición|english (word|meaning|translation|definition)s?)$/i,
    HEADSEC=/^(lessons?|units?|sub-?topics?|topics?|themes?|sections?|week|chapter|module|tema|unidad|lección|leccion|capítulo|thème|unité|leçon|chapitre|allocated lesson.*|lesson \(.*\))$/i,
    HEADX=/^(#|no\.?|nº|n|number|notes?|gender|género|pos|part of speech|type|word class|example.*|ejemplo.*|frequency|rank|seen|tier|f\/h|f|h|word|words|term|vocab|vocabulary|key words?|key vocabulary)$/i;
function head(c){ c=c.replace(/\s*\([^)]*\)\s*$/,"").replace(/\s*:$/,"").trim(); return HEADES.test(c)?"es":HEADEN.test(c)?"en":HEADSEC.test(c)?"sec":HEADX.test(c)?"x":""; }

function tidyCell(x){ return String(x==null?"":x).replace(/[\u00a0\u2007\u202f]/g," ").replace(/[\u00ad\u200b-\u200d\ufeff]/g,"").replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"')
  .replace(/^\s*[•·▪◦‣●○■□►➢✓*–—-]\s+/,"").replace(/^\s*\(?\d{1,3}[.)]\s+/,"").replace(/[ \t]+/g," ").trim(); }

/* ── text pasted or typed ── */
var SEP=/^(.+?)\s*(?:=|→|⇒|\s[–—-]{1,2}>?\s|:\s|\t|\.{3,}|\s{3,}|_{3,})\s*(\S.*)$/;
function text(t){
  t=String(t).replace(/^\ufeff/,"").replace(/\r\n?/g,"\n");
  if(t.indexOf("\t")>=0){ var out=[], row=[], c="", q=false;
    for(var i=0;i<t.length;i++){ var h=t.charAt(i);
      if(q){ if(h==='"'){ if(t.charAt(i+1)==='"'){ c+='"'; i++; } else q=false; } else c+=h; }
      else if(h==='"'&&c===""&&/"\s*(\t|\n|$)/.test(t.slice(i+1))) q=true;
      else if(h==="\t"){ row.push(c); c=""; } else if(h==="\n"){ row.push(c); out.push(row); row=[]; c=""; } else c+=h; }
    row.push(c); out.push(row); return out; }
  return t.split("\n").map(function(l){ return [l]; });
}
/* one column only: find the separator, pair alternate lines, or cut where the known word ends */
function openOut(L){
  var one=L.map(function(x){ return tidyCell(x); }), n=one.filter(Boolean).length, sep=L.filter(function(x){ return SEP.test(tidySep(x)); }).length;
  if(sep>=Math.max(1,n*0.5)) return L.map(function(x){ var m=SEP.exec(tidySep(x)); return m?[m[1],m[2]]:[x.replace(/\s*(=|→|:)\s*$/,"")]; });
  var f=one.filter(Boolean); if(f.length>=4&&head(f[0])) f=f.slice(head(f[1])?2:1);
  if(f.length>=4&&f.length%2===0){ var a=0,b=0; f.forEach(function(x,i){ var v=es(x)-en(x); if(i%2) b+=v; else a+=v; });
    if(Math.abs(a-b)/f.length>0.9){ var o=[]; for(var i=0;i<f.length;i+=2) o.push(a>b?[f[i],f[i+1]]:[f[i+1],f[i]]); return o; } }
  return L.map(function(x){ var w=tidyCell(x).split(" "); for(var i=w.length-1;i>0;i--){ var A=w.slice(0,i).join(" "), B=w.slice(i).join(" "); if(FORMS[bare(A)]&&GLOSS[gl(B)]) return [A,B]; if(FORMS[bare(B)]&&GLOSS[gl(A)]) return [B,A]; }
    var m=SEP.exec(tidySep(x)), v=!m&&/^(\S.*?)\s+(to [a-z].*)$/i.exec(tidyCell(x)); if(v&&es(v[1])>=1) return [v[1],v[2]]; return m?[m[1],m[2]]:[x.replace(/\s*(=|→|:)\s*$/,"")]; });
}
function tidySep(x){ return String(x).replace(/\u00a0/g," ").replace(/^\s*[•·▪◦‣●○■□►➢✓*–—-]\s+/,"").replace(/^\s*\(?\d{1,3}[.)]\s+/,"").trim(); }

/* ── which language is it? ── */
function first(s){ return String(s).split(/;|\/|,|\n|\|/)[0]; }
function es(s){ s=String(s).trim(); var v=0; if(!s) return 0; if(ART.test(s)&&!/^la la/i.test(s)) v+=2; if(FORMS[bare(first(s))]) v+=2; if(/^\(?(to|the|an)\)?\s/i.test(s)) v-=2;
  if(FR){ if(/[àâçéèêëîïôûùüœ]/i.test(s)) v+=2; if(/^(se\s|s'|j'|d'|qu')/i.test(s)) v+=1; if(/^[a-zà-ÿœ]+(er|ir|re|oir)(\s*\(.*\))?$/i.test(s)) v+=1; if(/(ité|isme|iste|eux|euse|eur|ique|aux|eau)$/i.test(s)) v+=1; if(/\b(je|tu|il|elle|nous|vous|est|pas|avec|dans|pour|et|de|du)\b/i.test(s)) v+=1; return v; }
  if(/[áéíóúñ¿¡]/i.test(s)) v+=2; if(/^[a-zñ]+(ar|er|ir)(se)?(\s*\(.*\))?$/i.test(s)) v+=1; if(/(ción|dad|mente|ismo|ista|oso|osa)$/i.test(s)) v+=1; return v; }
function en(s){ s=String(s).trim(); var v=0; if(!s) return 0; if(/^\(?(to|the|an|a)\)?\s/i.test(s)) v+=2; if(GLOSS[gl(first(s))]) v+=2; if((FR?/(ing|ness|ship|ly|ed|ght|th|ck|sh)$/i:/(ing|tion|ness|ship|ment|ly|ed|ght|th|ck|sh)$/i).test(s)) v+=1; if(/\b(my|the|of|and|is|with|have|you|i)\b/i.test(s)) v+=1; if((FR?/[àâçéèêëîïôûùüœ]/i:/[áéíóúñ¿¡]/i).test(s)||ART.test(s)) v-=2; return v; }

/* ── gender notes → articles ── */
var G="m\\.?\\s?pl|f\\.?\\s?pl|mpl|fpl|n\\.?\\s?m|n\\.?\\s?f|s\\.?\\s?m|s\\.?\\s?f|masc|fem|masculine|feminine|m\\s?\\/\\s?f|m\\s?,\\s?f|mf|m|f",
    GP=new RegExp("\\s*[(\\[]\\s*(?:n\\.?\\s*,?\\s*)?("+G+")\\.?\\s*(?:sing\\.?|sg\\.?)?\\s*[)\\]]","i"), GB=new RegExp("(?:\\s+|\\s*,\\s*)("+G+")\\.?$","i"), GO=new RegExp("^[(\\[]?\\s*(?:n\\.?\\s*)?("+G+")\\.?\\s*[)\\]]?$","i");
function gen(x){ x=String(x).toLowerCase().replace(/[^a-z\/,]/g,""); if(/^(m[\/,]f|mf)$/.test(x)) return "mf"; var p=/pl$/.test(x), g=/^(masc|m|nm|sm)/.test(x)?"m":"f"; return g+(p?"p":""); }
var STRESSA=/^(agua|aguila|ala|alma|ama|ancla|area|arma|arpa|asma|aula|ave|hacha|hada|hambre|habla)\b/, MONTH=FR?/^(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)$/:/^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)$/;
var HASP=/^(hal[lt]|hamac|hamburger|hameau|hamster|hanche|hand|hangar|hant|harc|hard|harem|hareng|haricot|harnais|hasard|hate|hauss|haut|havre|heros$|heriss|hetre|heurt|hibou|hideu|hierarch|hip|hockey|hold|holland|homard|hong|hont|hooligan|hoquet|hors|hotte|houe|houx|hublot|huche|huit|hurl|hutte|hache|haie|hain|hai[rn])/;
function frArt(w,g,eng){
  var h=w.split(" ")[0], vow=/^[aeiouyœæ]/i.test(na(h))&&!/^(oui|onze|yaourt|yacht|yoga|yeti)/.test(na(h))||(/^h/i.test(h)&&!HASP.test(na(w)));
  if(g==="mf") return vow?"l'"+w:"le "+w+" ; la "+w;
  if(g.length===1&&/[sx]$/i.test(h)&&/[^s]s$/i.test(first(eng).trim())&&!/(us|is)$/i.test(first(eng).trim())&&na(h)!==na(first(eng))) g+="p";
  if(g.length===2) return "les "+w;
  return vow?"l'"+w+(/\((m|f)\)$/.test(w)?"":" ("+g+")"):(g==="m"?"le ":"la ")+w;      /* l' hides the gender: it stays visible as a note */
}
function withArt(w,g,eng){
  if(ART.test(w)||MONTH.test(na(w))) return FR&&/^l'/i.test(w)&&/^[mf]$/.test(g)?w+" ("+g+")":w;
  if(FR) return frArt(w,g,eng);
  var want={m:["el","los"],f:["la","las","el"],mp:["los"],fp:["las"]}, k=(FORMS[bare(w)]||[]).filter(function(x){ return ART.test(x.f)&&na(x.f).replace(ART,"")===na(w); })[0];
  if(g==="mf") return "el "+w+" ; la "+w;
  if(k&&want[g].indexOf(artOf(k.f))>=0) return artOf(k.f)+" "+w;
  if(g.length===1&&/[aeo]s$/i.test(w.split(" ")[0])&&/s$/i.test(first(eng).trim())&&!/ss$/i.test(first(eng).trim())) g+="p";
  if(g==="f"&&STRESSA.test(na(w))) return "el "+w;
  return {m:"el ",f:"la ",mp:"los ",fp:"las "}[g]+w;
}
var LET="[a-zà-ÿœ]";
function lower(s){ return /^[A-ZÀ-ÝŒ][a-zà-ÿœ']/.test(s)&&!/^(I|I'\w+)\b/.test(s)?s.charAt(0).toLowerCase()+s.slice(1):s; }
var PROPER=/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|English|Spanish|French|Spain|France|Mexico|America|Europe|African?|Latin|Christmas|Easter|God|Internet|British|Catholic|Muslim|Jewish|Christian|Argentin|Colombia|Chile|Peru|Cuba|Madrid|Barcelona|Italian|German|Arab|Roman|Franco|Civil War|I)\b/i;

function table(grid){
  var notes=[], N={};
  function did(k){ N[k]=(N[k]||0)+1; }
  /* 0 · one column only */
  var filled=grid.filter(function(r){ return r.some(function(x){ return String(x==null?"":x).trim(); }); });
  var multi=filled.filter(function(r){ return r.filter(function(x){ return /[^\d\s.,)]/.test(String(x==null?"":x)); }).length>=2; }).length;
  if(multi<filled.length*0.25) grid=openOut(filled.map(function(r){ return r.map(function(x){ return String(x==null?"":x); }).filter(function(x){ return x.trim(); }).join("\t"); }).filter(function(x){ return x.trim(); }));
  grid=grid.map(function(r){ return Array.prototype.map.call(r,tidyCell); }).filter(function(r){ return r.some(Boolean); });

  /* 1 · header rows, wherever they are: they also say which column is which */
  var said={}, body=[];
  grid.forEach(function(r){ var full=r.filter(Boolean), h=r.map(function(x){ return x?head(x):""; }), k=h.filter(Boolean).length;
    if(k&&k===full.length&&(h.indexOf("es")>=0||h.indexOf("en")>=0||k>1)){ h.forEach(function(t,c){ if(t&&!said[c]) said[c]=t; }); return; }
    if(k>=2&&h.indexOf("en")>=0&&k>=full.length*0.6){ h.forEach(function(t,c){ if(t&&!said[c]) said[c]=t; }); return; }
    body.push(r); });
  /* 2 · headings: a line with one cell only */
  var caps=0, cells=0; body.forEach(function(r){ var f=r.filter(Boolean); if(f.length>1){ f.forEach(function(x){ if(/^[a-zà-ÿœ]/i.test(x)){ cells++; if(/^[A-ZÀ-ÝŒ]/.test(x)) caps++; } }); } });
  var capital=cells>5&&caps/cells>0.75, sec="", list=[];
  body.forEach(function(r){ var f=r.filter(Boolean);
    if(f.length===1){ var x=f[0].replace(/\s+/g," ");
      if(/^(↩|←)|volver al índice|back to (index|contents)/i.test(x)) return;
      var known=FORMS[bare(x)]||GLOSS[gl(x)];
      if(known&&caps/Math.max(1,cells)<0.3&&/^[A-ZÀ-ÝŒ]/.test(x)&&!PROPER.test(x)&&!ART.test(x)) known=false;      /* "Transport" alone on its line, in a table without capitals */
      if(!known&&(x.length>30||/[\d:—–]/.test(x)||(/^[A-ZÀ-ÝŒ"]/.test(x)&&!capital)||x===x.toUpperCase())){ sec=x.replace(/\s*:$/,"").slice(0,110); did("head"); return; } }
    list.push({r:r,s:sec}); });
  if(!list.length) return {rows:[],notes:[]};

  /* 3 · columns */
  var n=0; list.forEach(function(x){ n=Math.max(n,x.r.length); });
  var C=[]; for(var c=0;c<n;c++){ var v=list.map(function(x){ return x.r[c]||""; }), t=v.filter(function(x){ return /[^\d\s.,)#]/.test(x); }), sum=function(f){ return t.length?t.reduce(function(a,x){ return a+f(x); },0)/t.length:0; }, len=sum(function(x){ return x.length; });
    var dist={}; t.forEach(function(x){ dist[x]=1; });
    C.push({c:c, n:t.length, len:len, es:sum(es), en:sum(en), kinds:Object.keys(dist).length, gen:t.length?t.filter(function(x){ return GO.test(x); }).length/t.length:0, said:said[c]||""}); }
  var gcol=C.filter(function(x){ return x.gen>0.8&&x.said!=="es"&&x.said!=="en"; })[0], usable=C.filter(function(x){ return x!==gcol&&x.n>=Math.max(1,list.length*0.2)&&x.said!=="sec"&&x.said!=="x"&&!(x.kinds<=Math.max(1,x.n*0.12)&&x.n>8&&x.said==="")&&!(x.len<3.2&&x.kinds<12&&x.n>12); });
  function fit(a,b){ return (a.said==="es"?6:a.said==="en"?-6:0)+(b.said==="en"?6:b.said==="es"?-6:0)+(a.es-a.en)+(b.en-b.es)-0.04*(Math.max(0,a.len-22)+Math.max(0,b.len-32))-0.05*(a.c+b.c)+(a.c<b.c?0.02:0)+(a.n+b.n)/list.length; }
  var pairs=[], left=usable.slice();
  while(left.length>1){ var best=null; left.forEach(function(a){ left.forEach(function(b){ if(a===b) return; if(pairs.length&&Math.abs(a.c-b.c)>2) return; var v=fit(a,b)-0.9*Math.abs(a.c-b.c); if(!best||v>best.v) best={v:v,a:a,b:b}; }); });
    if(!best) break; var far=best.a.len>45&&pairs.length;
    if(pairs.length){ var p0=pairs[0]; if(far||Math.sign(p0.b.c-p0.a.c)!==Math.sign(best.b.c-best.a.c)||(best.a.es-best.a.en)<0.8||(best.b.en-best.b.es)<0.3) break; }
    pairs.push(best); left=left.filter(function(x){ return x!==best.a&&x!==best.b; }); }
  if(pairs.length>1) did("pairs");
  pairs.sort(function(x,y){ return Math.min(x.a.c,x.b.c)-Math.min(y.a.c,y.b.c); });
  var seccol=C.filter(function(x){ return x.said==="sec"&&x.n>list.length*0.5; }).pop();
  if(!pairs.length&&usable.length) pairs=[usable[0].en>usable[0].es+1?{a:{c:-1},b:usable[0]}:{a:usable[0],b:{c:-1}}];

  /* 4 · every line */
  var rows=[];
  pairs.forEach(function(p){ list.forEach(function(x){ var s=x.r[p.a.c]||"", e=x.r[p.b.c]||""; if(!s&&!e) return;
    var g=gcol&&pairs.length===1?x.r[gcol.c]||"":"", where=seccol?(x.r[seccol.c]||"").replace(/\s+/g," ").slice(0,110):x.s;
    if(s&&e&&es(e)-en(e)>=3&&en(s)-es(s)>=1){ var z=s; s=e; e=z; did("swap"); }
    var S=spanish(s,e,g); rows.push([S,english(e,S),where]); }); });

  function spanish(s,e,g){
    s=s.replace(/\s*\n+\s*/g," ; ").replace(/\s*\|\s*/g," ; ").replace(/[\[]/g,"(").replace(/[\]]/g,")"); s=O.slashes(s,false);
    if(s.length>3&&s===s.toUpperCase()&&/[A-Z]{3}/.test(s)){ s=s.toLowerCase(); did("caps"); } else if(capital&&(!PROPER.test(e)||ART.test(s))&&lower(s)!==s){ s=s.split(" ; ").map(lower).join(" ; "); did("caps"); }
    var inv=(FR?/^([^,;(]+?)(\s*\([^)]*\))?\s*[,(]\s*(le\/la|le|la|les|l'|un|une|des)\s*\)?$/i:/^([^,;(]+?)(\s*\([^)]*\))?\s*[,(]\s*(el\/la|el|la|los|las|un|una)\s*\)?$/i).exec(s); if(inv){ s=inv[3].toLowerCase()+(/'$/.test(inv[3])?"":" ")+inv[1]+(inv[2]||""); did("art"); }       /* paro, el */
    if(!FR) s=s.replace(new RegExp("("+LET+"+)\\s*[,\\/]\\s*-("+LET+"{1,3})(?=\\s|$|;)","gi"),"$1/$2").replace(new RegExp("("+LET+"{3,}(?:o|or|ón|és|án))\\s*\\(-?(a|as)\\)","gi"),"$1/$2")     /* guapo, -a ; profesor(a) */
       .replace(/\/-(?=[a-z])/gi,"/");
    if(FR){ s=s.replace(/^\((se\s?|s')\)\s*(\S.*)$/i,function(_,p,w){ did("se"); return p.trim()+(/'$/.test(p.trim())?"":" ")+w+" ; "+w; }).replace(/^(\S+)\s*\((se|s')\)$/i,function(_,w,p){ did("se"); return (/^[aeiouyhâàéèêîôœ]/i.test(w)?"s'":"se ")+w+" ; "+w; }); }
    else s=s.replace(/^((?:[^\s;()]+))\(se\)/i,function(_,w){ did("se"); return w+"se ; "+w; }).replace(/^([a-zñáéíóú]+)\s+\(se\)$/i,function(_,w){ did("se"); return w+"se ; "+w; });
    var m=GP.exec(s), gg=""; if(m){ gg=gen(m[1]); s=(s.slice(0,m.index)+s.slice(m.index+m[0].length)).replace(/\s+/g," ").trim(); }
    else if((m=GB.exec(s))&&!ART.test(m[1])&&s.length-m[0].length>2){ gg=gen(m[1]); s=s.slice(0,m.index).trim(); }
    if(!gg&&g&&GO.test(g)) gg=gen(GO.exec(g)[1]);
    s=s.replace(/(?:\s+|\s*\()(?:adj|adv|v|vb|verb|prep|conj|n|noun|exp|phr|phrase)\.?\)?$/i,"").replace(/\s*[;,.:]+$/,"");
    if(/,/.test(s)&&!/[¿?¡!]/.test(s)&&!/^(sí|si|no|bueno|pues|hola|vale|gracias|perdón|perdon|lo siento|además|por favor|oui|non|bon|alors|salut|bonjour|merci|désolé|pardon|bien sûr|d'accord)\s*,/i.test(s)){ var p=s.split(/\s*,\s*/).filter(Boolean); if(p.length<=5&&p.every(function(x){ return x.split(" ").length<=(ART.test(x)?4:2); })&&!/\([^)]*,[^)]*\)/.test(s)){ s=p.join(" ; "); did("comma"); } }
    if(gg==="mf"&&/\/-?[a-z]/.test(s)&&!ART.test(s)&&!/^(el|un|le)\//i.test(s)){ s=(FR?"le/la ":"el/la ")+s; gg=""; did("art"); }
    if(gg&&s){ var b=s; s=s.split(" ; ").map(function(w){ return withArt(w,gg,e); }).join(" ; "); if(b!==s) did("art"); }
    var before=s.split(" ; ").length, two=O.split(s); if(/\(/.test(s)&&two.length>before&&!/\(/.test(two[1])) did("yo");
    return two.join(" ; ");
  }
  function outside(q){ var o=[], c="", d=0; for(var i=0;i<q.length;i++){ var h=q.charAt(i); if(h==="(") d++; if(h===")") d--; if(h===","&&d<=0){ o.push(c.trim()); c=""; } else c+=h; } o.push(c.trim()); return o; }
  function english(e,s){
    e=e.replace(/^(.+?)\s*\(to\)$/i,"to $1");
    e=e.replace(/\s*\n+\s*/g," ; ").replace(/\s*\|\s*/g," ; ").replace(/[\[]/g,"(").replace(/[\]]/g,")").replace(/(^|[;,]\s*)\(to\)\s*/gi,"$1to ").replace(/^\((the|a|an)\)\s*/i,"$1 ");
    if(e.length>3&&e===e.toUpperCase()&&/[A-Z]{4}/.test(e)) e=e.toLowerCase(); else if(capital&&!PROPER.test(e)) e=e.split(" ; ").map(lower).join(" ; ");
    e=e.split(/\s*;\s*|\s+\/\s+/).map(function(x){ return x.replace(/\s+(m|f|mpl|fpl|m pl|f pl|adj|adv|n|v|nm|nf)\.?$/i," ($1)").replace(/\s+(sb|sth|s\.?o\.?|s\.?th\.?|smth|sbdy)\.?$/i,"").replace(/\s*[;,:]+$/,"").replace(/([^.])\.$/,"$1"); }).join(" ; ");
    e=e.replace(/\b([a-z]{3,})\((s|es)\)/gi,"$1 ; $1$2");
    if(/,/.test(e)&&!/,/.test(s)&&!/[?!]/.test(e)){ var any=false;
      e=e.split(" ; ").map(function(q){ var p=outside(q).map(function(x){ return x.replace(/^or\s+/i,""); }).filter(Boolean), v=/^to\s/i.test(p[0]||"");
        if(p.length<2||p.length>7||(!v&&s.split(" ; ")[0].split(" ").length>4)||/^(yes|no|well|hello|hi|ok|okay|thanks|sorry|please|if|when|i|he|she|we|they|it|you|my)\b/i.test(q)||!p.every(function(x){ return x.replace(/\s*\([^)]*\)/g,"").split(" ").length<=4&&!/^(and|but|then|which|who|please|let's|that|not)\b/i.test(x); })) return q;
        any=true; return p.map(function(x){ return v&&!/^to\s|ing$/i.test(x)&&x.replace(/\s*\([^)]*\)/g,"").split(" ").length<=2?"to "+x:x; }).join(" ; "); }).join(" ; ");
      if(any) did("comma"); }
    return O.split(e,true).join(" ; ");
  }

  /* 5 · the same word twice: one line, both meanings (within one heading) */
  var at={}, out=[];
  rows.forEach(function(r){ var k=(r[2]||"")+"\u0001"+na(O.split(r[0])[0]||""); if(r[0]&&r[1]&&at[k]!=null){ var q=out[at[k]]; q[0]=O.split(q[0]+" ; "+r[0]).join(" ; "); q[1]=O.split(q[1]+" ; "+r[1],true).join(" ; "); did("twice"); return; } if(r[0]&&r[1]) at[k]=out.length; out.push(r); });
  var W={yo:["verb with its \"I\" form in brackets: both forms are accepted","verbs with their \"I\" form in brackets: both forms are accepted"],art:["article was added from the notes in your table","articles were added from the notes in your table"],comma:["line with commas was separated into several right answers","lines with commas were separated into several right answers"],twice:["repeated word was joined, with all its meanings","repeated words were joined, with all their meanings"],swap:["line had its two columns the wrong way round","lines had their two columns the wrong way round"],caps:["word in capitals was put in lower case","words in capitals were put in lower case"],se:["verb is accepted with and without se","verbs are accepted with and without se"]};
  Object.keys(W).forEach(function(k){ if(N[k]) notes.push(N[k]+" "+W[k][N[k]===1?0:1]); });
  if(N.pairs) notes.push("the table had "+pairs.length+" pairs of columns side by side: they were put one under the other");
  return {rows:out,notes:notes};
}
window.READER={text:text,table:table,FORMS:FORMS,GLOSS:GLOSS,na:na,bare:bare,ART:ART,artOf:artOf};
})();
