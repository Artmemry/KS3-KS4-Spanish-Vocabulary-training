/* OWN LISTS — lists made by a teacher or a student, carried inside a link (?own=…).
   Loaded after data/corpus.js and before app.js. A list that arrives in a link is kept on
   this device and added to the site's lists, so that the trainer treats it like any other.
   Nothing is sent anywhere. Used by index.html (practice) and make-list.html (making a list). */
(function(){
  /* the same file serves the four vocabulary sites: data-lang = es | fr, data-site = ks for Years 7–11 */
  var ME=(typeof document!=="undefined"&&document.currentScript)||{getAttribute:function(){return null}}, C=window.CORPUS||(window.CORPUS=[]);
  var LANG=window.OWN_LANG||ME.getAttribute("data-lang")||(C[0]&&C[0].fr?"fr":"es"), FR=LANG==="fr", K=LANG, KS=(ME.getAttribute("data-site")==="ks");
  var UNIT=FR?"MES":"MIS", STORE="own-lists-"+(KS?"ks-":"")+K+":v1", MAX=100, LONG=140;
  var UNAME=(FR?"Mes listes":"Mis listas")+" · lists made by a teacher or a student, not by this site";
  var A="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

  /* text compression, after lz-string by Pieroxy (MIT licence) */
  function squeeze(s){
    var dict={}, fresh={}, w="", enlarge=2, size=3, bits=2, out="", val=0, pos=0, H=Object.prototype.hasOwnProperty;
    function put(n,v){ for(var i=0;i<n;i++){ val=(val<<1)|(v&1); if(++pos===6){ out+=A.charAt(val); pos=0; val=0; } v>>=1; } }
    function grow(){ if(--enlarge===0){ enlarge=Math.pow(2,bits); bits++; } }
    function emit(){
      if(H.call(fresh,w)){ var c=w.charCodeAt(0);
        if(c<256){ put(bits,0); put(8,c); } else { put(bits,1); put(16,c); }
        grow(); delete fresh[w];
      } else put(bits,dict[w]);
      grow();
    }
    for(var i=0;i<s.length;i++){ var c=s.charAt(i);
      if(!H.call(dict,c)){ dict[c]=size++; fresh[c]=true; }
      if(H.call(dict,w+c)) w+=c; else { emit(); dict[w+c]=size++; w=c; } }
    if(w!=="") emit();
    put(bits,2); while(pos) put(1,0);
    return out;
  }
  function unsqueeze(str){
    var at=0, mask=32, cur=A.indexOf(str.charAt(0));
    function get(n){ var v=0,p=1; for(var i=0;i<n;i++){ if(at>=str.length) throw new Error("short"); if(cur&mask) v|=p; p<<=1; mask>>=1; if(!mask){ mask=32; at++; cur=A.indexOf(str.charAt(at)); } } return v; }
    var dict=["","",""], enlarge=4, bits=3, out="", first=get(2); if(first===2) return "";
    var w=String.fromCharCode(get(first?16:8)); dict.push(w); out=w;
    for(;;){ var c=get(bits);
      if(c===2) return out;
      if(c<2){ dict.push(String.fromCharCode(get(c?16:8))); c=dict.length-1; enlarge--; }
      if(!enlarge){ enlarge=Math.pow(2,bits); bits++; }
      var e=c<dict.length?dict[c]:(c===dict.length?w+w.charAt(0):""); if(!e) throw new Error("code");
      out+=e; dict.push(w+e.charAt(0)); enlarge--; w=e;
      if(!enlarge){ enlarge=Math.pow(2,bits); bits++; } }
  }
  /* French feminines and plurals: heureux/euse, acteur/trice, actif/ve, premier/ière, bon/ne, étudiant/e, national/aux */
  function frEnd(w,e){ var x=e.toLowerCase(), cut={euse:/(eux|eur)$/i,euses:/(eux|eurs?)$/i,trice:/teur$/i,trices:/teurs?$/i,rice:/eur$/i,rices:/eurs?$/i,ve:/f$/i,ves:/fs?$/i,"ère":/er$/i,"ères":/ers?$/i,"ière":/ier$/i,"ières":/iers?$/i,ienne:/ien$/i,iennes:/iens?$/i,enne:/en$/i,ennes:/ens?$/i,elle:/el$/i,elles:/els?$/i,onne:/on$/i,onnes:/ons?$/i,aux:/al$/i,ale:/al$/i,che:/c$/i,"èche":/ec$/i,"ète":/et$/i,ette:/et$/i,ine:/in$/i,aine:/ain$/i,esse:/e$/i,se:/[xs]$/i,ses:/[xs]$/i}[x];
    if(cut&&cut.test(w)) return /^(se|ses)$/.test(x)&&/s$/i.test(w)?w+e:w.replace(cut,"")+e;
    if(/^es$/.test(x)&&/s$/i.test(w)) return w.slice(0,-1)+e;
    return w+e; }
  function frSplit(x){
    var AR="le|la|l'|les|un|une|des|du", y=x, m, a1="", a2="";
    if(!/^(le|la|l'|un|une|les)\/(la|le|l'|une|un|les|e)[\s\/]/i.test(y)&&new RegExp("\\/\\s*(("+AR.replace("l'|","")+")\\s|l')","i").test(y)&&!/^(le|la)\/l'/i.test(y)) return y.split(/\s*\/\s*/);      /* le voisin/la voisine */
    m=/^(le|la|un|une)\/(la|le|une|un|e|l')(?:\/(?:les|l'))?\s*(.+)$/i.exec(y);
    if(m){ var U=/^u/i.test(m[1]); a1=U?"un ":"le "; a2=U?"une ":"la "; y=m[3]; if(!U&&/^(l')?[aeiouyâàéèêëîïôûœ]/i.test(y)) a1=a2="l'"; }
    else if((m=/^(les|des)\s+(.+)$/i.exec(y))){ a1=a2=m[1]+" "; y=m[2]; }
    else if((m=/^(un|le)\s+(.+)$/i.exec(y))&&/\//.test(m[2])){ a1=m[1]+" "; a2=(/^u/i.test(m[1])?"une ":"la "); y=m[2]; }
    else if((m=/^(l')(.+)$/i.exec(y))&&/\//.test(m[2])){ a1=a2="l'"; y=m[2]; }
    var RE=/([^\s\/]{2,})\/([a-zéè]{1,6})(?=\s|$)/gi, OK=/^(e|es|ne|nes|le|les|te|tes|se|ses|sse|sses|ve|ves|che|euses?|t?rices?|i?ères?|i?ennes?|elles?|onnes?|aux|x|s|ale|ette|ète|èche|ine|aine|esse)$/i;
    var one=y.replace(RE,function(all,w,e){ return OK.test(e)?w:all; }), two=y.replace(RE,function(all,w,e){ return OK.test(e)?frEnd(w,e):all; });
    var twin=/^(\S{3,})\/(\S{3,})$/.exec(y); if(one===y&&twin&&twin[1].slice(0,3).toLowerCase()===twin[2].slice(0,3).toLowerCase()){ one=twin[1]; two=twin[2]; }
    if(one!==y||(a1&&a1!==a2&&one.indexOf("/")<0)) return [a1+one,a2+two];
    return a1&&a1===a2&&y===x?null:null;
  }
  /* dictionary shorthand written out: "el/la diputado/a" → el diputado, la diputada ; "to be over/behind" → to be over, to be behind */
  var FEM=FR?function(w){ return /e$/.test(w)?w:w+"e"; }:function(w){ return /[oe]$/.test(w)?w.slice(0,-1)+"a":/a$/.test(w)?w:w.replace(/[áéíó](?=[sn]$)/,function(v){ return {"á":"a","é":"e","í":"i","ó":"o"}[v]; })+"a"; };
  var ENDS=/([^\s\/]{3,})\/([a-zñ]{1,6})(?=\s|$)/gi, OKE=/^(a|as|o|os|[dtnrs]as?|esas?|on[ao]s?|oras?|anas?|inas?|isas?|triz|e|es|ne|nes|le|les|ve|ves|se|ses|euse|euses|rice|rices|trice|trices)$/i;
  function okEnd(w,e){ return OKE.test(e)&&!/^(que|pour|avec)$/i.test(w)&&!(e.length>1&&/^(se|le|les|on|ses)$/i.test(e)&&!FR); }
  function unslash(x,en){
    if(x.indexOf("/")<0||/https?:|\d\/\d|\band\/or\b/i.test(x)) return [x];
    if(!en&&FR){ var fr=frSplit(x); if(fr) return fr; }
    if(!en&&!FR){
      var m=/^(el|un|le)\s*\/\s*(la|una|a|l[ae])\s+(.+)$/i.exec(x), pl=/^(los|unos)\s*\/\s*(las|unas|as)\s+(.+)$/i.exec(x), rest, a1, a2;
      if(m){ a1=m[1]; a2=m[2]==="a"?(/^un$/i.test(a1)?"una":"la"):m[2]; rest=m[3]; }
      else if(pl){ a1=pl[1]; a2=pl[2]==="as"?(/^u/i.test(a1)?"unas":"las"):pl[2]; rest=pl[3]; }
      if(!rest&&/\/\s*(el|la|los|las|un|una|unos|unas|le|les|des)\s/i.test(x)) return x.split(/\s*\/\s*/);      /* el vecino/la vecina */
      var body=rest||x, one=body.replace(ENDS,function(all,w,e){ return okEnd(w,e)?w:all; }), two=body.replace(ENDS,function(all,w,e){
        return !okEnd(w,e)?all:e==="as"&&/os$/i.test(w)?w.slice(0,-2)+"as":(e==="a"||e==="e"||e==="na"||e==="ra")?FEM(w):/^[aeiou]/i.test(e)?w.replace(/[aeiouáéíóú][snr]?$/i,"")+e:/^tri/i.test(e)?w.replace(/t(o|eu)r$/i,"")+e:w+e; });
      var twin=/^(\S{3,})\/(\S{3,})$/.exec(body); if(twin&&twin[1].slice(0,3).toLowerCase()===twin[2].slice(0,3).toLowerCase()){ one=twin[1]; two=twin[2]; }      /* el/la diputado/diputada */
      if(rest) return [a1+" "+one,a2+" "+two];
      if(one!==body) return [one,two.replace(/^(el|un|los|unos|le)\s/i,function(_,a){ return {el:"la",un:"una",los:"las",unos:"unas",le:"la"}[a.toLowerCase()]+" "; })];
    }
    if(!en){ var h=x.split("/"); if(h.length===2&&/^(en|a|al|de|del|por|para|con|sin|desde|hasta|como|si|que|à|au|en|pour|par|avec|sans|dans)\s|^[dlqujs]{1,2}'/i.test(h[1])) return h; }      /* en cierta manera/en cierto modo */
    var k=/^(.*?)([^\s\/]+(?:\/[^\s\/]+)+)(.*)$/.exec(x); return k&&k[3].indexOf("/")<0?k[2].split("/").map(function(w){ return k[1]+w+k[3]; }):x.split("/");
  }
  /* the many ways of writing it: "el / la diputado / a", "la/el diputada/o", "diputado, da" → el/la diputado/a */
  function slashes(s,en){
    s=s.replace(/[\u2044\u2215\uff0f\\]/g,"/").replace(/(\S)\s+\/(?=\S)/g,"$1/").replace(/(\S)\/\s+(?=\S)/g,"$1/"); if(en) return s;
    if(FR){
      s=s.replace(/(^|[\s\/])Ie(?=[\s\/])/g,"$1le").replace(/(^|[\s\/])Ia(?=[\s\/])/g,"$1la").replace(/(^|\s)I'(?=\S)/g,"$1l'");
      s=s.replace(/([a-zà-ÿœ]{2,})\s?\(-?(e|es|ne|nes|le|les|te|se|sse|ve|ves|che|euse|euses|trice|trices|rice|ère|ière|ienne|enne|elle|onne|x|aux)\)(s?)/gi,function(all,w,e,p,i,t){ if(/\s/.test(all.charAt(w.length))&&/^se$/i.test(e)) return all; return w+(p&&!/s$/i.test(e)?p:"")+"/"+e+p; });      /* étudiant(e), ami(e)s */
      s=s.replace(/\s*\/\s*-?(?=(?:e|es|la|le|les|une|un|ne|te|le|euse|trice|ère|ière|ive|ve)(?:\s|\/|;|,|\(|$)|l')/gi,"/");
      s=s.replace(/([a-zà-ÿœ]{3,})\s*[,\/]\s*-\s?([a-zéè]{1,6})(?=\s|;|$)/gi,"$1/$2").replace(/([a-zà-ÿœ]{2,}),\s*(e|ne|euse|trice|ive|ve|ère|ière|ienne|enne|elle)(?=\s*(;|\(|$))/gi,"$1/$2").replace(/\/ive(?=\s|;|$)/gi,"/ve");
      s=s.replace(/^(le|la|un|une)\s*(?:,\s*|\(\s*)(la|le|une|un|l')\s*\)?\s+(?=\S)/i,"$1/$2 ").replace(/^un\(e\)\s/i,"un/une ").replace(/^un\/e\s/i,"un/une ");
      return s.replace(/(^|;\s*)(la|une)\/(le|un)\s/gi,"$1$3/$2 ");
    }
    s=s.replace(/(^|[\s\/])Ia(?=\s|$)/g,"$1la").replace(/(^|[\s\/])eI(?=[\s\/])/g,"$1el");                /* a capital I typed or scanned for l */
    s=s.replace(/(^|;\s*)(el|los|un|unos)\s*(?:,\s*|\(\s*)(la|las|una|unas)\s*\)?\s+(?=\S)/gi,"$1$2/$3 ").replace(/([^\s;,\/]{2,}[orlnse]s?),\s*-?(as?)(?=\s*(?:;|\(|$))/gi,"$1/$2");
    s=s.replace(/\s*\/\s*-?(?=(?:a|as|o|os|e|es|[dtnrsclz]as?|el|la|los|las|un|una|le|les)(?:\s|\/|;|,|\(|$))/gi,"/");
    s=s.replace(/(^|;\s*)(la|las|una|unas)\/(el|los|un|unos)\s+([^;]*)/gi,function(_,p,f,m,w){ return p+m+"/"+f+" "+w.replace(/([^\s\/]+?)a(s?)\/o(s?)(?=\s|$)/gi,function(_,b,x,y){ return b+"o"+(x||y)+"/a"+(x||y); }); });
    return s.replace(/([^\s\/;]{2,}[^\s\/;,])(?:\/|,\s*-?)([dtnrsclz])a(s?)(?=\s|;|$)/gi,function(all,w,c,p){ var e=w.slice(-2-p.length).toLowerCase();      /* diputado, da ; profesor, ra */
      return e===c.toLowerCase()+"o"+p||(!p&&c.toLowerCase()!=="l"&&w.slice(-1).toLowerCase()===c.toLowerCase())?w+"/a"+p:all; });
  }
  /* the "I" form in brackets: "hacerse cargo de (me hago)" → hacerse cargo de ; me hago cargo de */
  var IRR={ir:/^voy$/,irse:/^voy$/,oler:/^huelo$/,erguir:/^[iy]\S*rgo$/,errar:/^yerro$/,ser:/^soy$/,haber:/^he$/};
  function person(x){
    if(x.indexOf("(")<0) return [x];
    if(FR){ var j=/\s*[(\[]\s*(j(?:e\s+|')(?:me\s+|m')?[a-zà-ÿœ]+)\s*[)\]]/i.exec(x); if(!j) return [x];
      var b=(x.slice(0,j.index)+" "+x.slice(j.index+j[0].length)).replace(/\s+/g," ").trim(), q=/^(?:se\s+|s')?[a-zà-ÿœ]+(?:er|ir|re|oir)(?=\s|$)/i.exec(b);
      return q?[b,j[1].toLowerCase()+b.slice(q[0].length)]:[b]; }
    var re=/\s*[(\[]\s*(?:yo\s+)?((?:me\s+)?)([a-záéíóúüñ]+)\s*[)\]]/gi, m;
    while((m=re.exec(x))){
      var before=x.slice(0,m.index), after=x.slice(m.index+m[0].length), w=before.split(" "), v=m[2].toLowerCase(), at=-1;
      if(!/(o|oy|é|e)$/.test(v)) continue;
      for(var i=w.length-1;i>=0;i--) if(/^[a-záéíóúüñ]*(ar|er|ir|ír)(se)?$/i.test(w[i])&&(i===0||i===w.length-1)){ var inf=w[i].toLowerCase(), k=IRR[inf];
        if(k?k.test(v):(/(o|oy)$/.test(v)&&v.charAt(0)===inf.charAt(0)&&v!==inf)){ at=i; break; } }
      if(at<0) continue;
      var me=m[1]||/se$/i.test(w[at])?"me ":"", f=w.slice(); f[at]=me+v;
      var rest=after.replace(/^\s*/," ");
      return [(before+rest).replace(/\s+/g," ").trim(),(f.join(" ")+rest).replace(/\s+/g," ").trim()];
    }
    return [x];
  }
  function split(s,en){ var seen={}, L=[]; slashes(String(s==null?"":s),en).split(/\s*;\s*|\s+\/\s+/).forEach(function(x){ unslash(x.replace(/\s+/g," ").trim(),en).forEach(function(y){ L=L.concat(en?[y]:person(y)); }); });
    return L.map(function(x){ return x.replace(/\s+/g," ").trim().slice(0,LONG); })
    .filter(function(x){ var k=x.toLowerCase(); if(!x||seen[k]) return false; seen[k]=1; return true; }); }
  function hash(s){ var h=5381; for(var i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))>>>0; return h.toString(36); }
  /* list = {i: number, t: title, w: [[target, English], …]} — alternatives separated by " ; " */
  function clean(l){
    if(!l||!Array.isArray(l.w)) return null;
    var i=String(l.i||"").replace(/\D/g,"").slice(0,6);
    var w=l.w.slice(0,MAX).map(function(r){ return Array.isArray(r)?[split(r[0]).join(" ; "),split(r[1],true).join(" ; ")]:["",""]; }).filter(function(r){ return r[0]&&r[1]; });
    if(!i||!w.length) return null;
    return {i:i, t:String(l.t||"").replace(/\s+/g," ").trim().slice(0,80)||"My list", w:w};
  }
  function encode(l){ l=clean(l); return l?squeeze(l.i+"\n"+l.t+"\n"+l.w.map(function(r){ return r[0]+"\t"+r[1]; }).join("\n")):""; }
  function decode(c){ try{ var p=unsqueeze(String(c).replace(/[^A-Za-z0-9_-]/g,"")).split("\n");
    return clean({i:p[0],t:p[1],w:p.slice(2).map(function(x){ return x.split("\t"); })}); }catch(e){ return null; } }
  function all(){ try{ var o=JSON.parse(localStorage.getItem(STORE)||"[]"); return Array.isArray(o)?o.map(clean).filter(Boolean):[]; }catch(e){ return []; } }
  function put(l){ l=clean(l); if(!l) return null; var o=all().filter(function(x){ return x.i!==l.i; }); o.unshift(l);
    try{ localStorage.setItem(STORE,JSON.stringify(o.slice(0,40))); }catch(e){} return l; }
  function drop(i){ try{ localStorage.setItem(STORE,JSON.stringify(all().filter(function(x){ return x.i!==String(i); }))); }catch(e){} }
  function link(l){ return location.origin+location.pathname.replace(/[^\/]*$/,"")+"?own="+encode(l); }
  window.OWN={slashes:slashes,K:K,FR:FR,UNIT:UNIT,MAX:MAX,split:split,encode:encode,decode:decode,all:all,put:put,drop:drop,link:link,
    newId:function(){ return String(100000+Math.floor(Math.random()*900000)); }, broken:false};

  if(window.OWN_MAKER) return;                      /* make-list.html only needs the tools above */
  var m=/[?&]own=([^&#]+)/.exec(location.search||""), arrived=null;
  if(m){
    arrived=decode(m[1]);
    if(arrived) put(arrived); else window.OWN.broken=true;
    try{ var rest=(location.search||"").replace(/[?&]own=[^&#]*/,"").replace(/^&/,"?");
      history.replaceState(null,"",location.pathname+(rest.length>1?rest:"")+(arrived?"#"+UNIT+"."+arrived.i:"")); }catch(e){}
  }
  var lists=all(); if(arrived&&!lists.some(function(x){ return x.i===arrived.i; })) lists.unshift(arrived);
  if(!lists.length) return;
  if(window.BBA_INDEX){                              /* Years 7–11: the lists join the contents page, and app.js asks for them here instead of fetching a file */
    var D=window.OWN.data={};
    window.BBA_INDEX.units.unshift({u:UNIT, y:"own", name:UNAME, lessons:lists.map(function(l){ D[UNIT+"."+l.i]=l.w; return {l:UNIT+"."+l.i, t:l.t, n:l.w.length}; })});
    return;
  }
  var add=[];
  lists.forEach(function(l){ var used={};
    l.w.forEach(function(r){ var f=split(r[0]), h=hash(f[0].toLowerCase()); if(used[h]) return; used[h]=1;
      var e={id:UNIT+"."+l.i+"."+h, unit:UNIT, unitName:UNAME, lesson:UNIT+"."+l.i, lessonTitle:l.t, en:split(r[1],true)}; e[K]=f; add.push(e); }); });
  if(add.length) window.CORPUS=add.concat(C);
})();
