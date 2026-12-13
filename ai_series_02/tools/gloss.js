/* ══ Gloss: 본문 속 전문 용어에 점선 밑줄 + 말풍선 설명 ═════════════ */
function Gloss(GL,opt){opt=opt||{};
  var TERMS=Object.keys(GL).filter(function(k){return !(opt.noAuto||[]).includes(k)}).sort(function(a,b){return b.length-a.length});
  var RX=new RegExp('('+TERMS.map(function(t){return t.replace(/[-\/\\^$*+?.()|[\]{}]/g,'\\$&')}).join('|')+')');
  var SKIPT=['SCRIPT','STYLE','BUTTON','NAV','H1','H2','LABEL','SVG','CANVAS','TEXTAREA','OUTPUT','TH'];
  var SKIPC=['jt','kicker','glabel','val','lvtag','flow','kpis','cast','ladder-nav','hexno','part-no','legend'].concat(opt.skip||[]);
  var SCOPE=opt.scope||'p,li,.info,.code,td,.lane a,.note,div.nn,.explain,.big';
  function blockOf(n){var e=n.parentElement; return (e&&e.closest(SCOPE))||e;}
  function skip(n){var e=n.parentElement; while(e){ if(SKIPT.indexOf(e.tagName)>=0||e.id==='tip'||e.tagName==='svg') return true; for(var i=0;i<SKIPC.length;i++) if(e.classList&&e.classList.contains(SKIPC[i])) return true; e=e.parentElement;} return false;}
  function decorate(root){ if(!root) return; var base=root.nodeType===3?root.parentNode:root; if(!base) return;
    var w=document.createTreeWalker(base,NodeFilter.SHOW_TEXT,null), list=[], n;
    while((n=w.nextNode())){ if(!n._jt&&RX.test(n.nodeValue)&&!skip(n)) list.push(n);}
    var seen=new Map();
    list.forEach(function(t){var blk=blockOf(t), used=seen.get(blk)||{}, parts=t.nodeValue.split(RX), frag=document.createDocumentFragment(), changed=false;
      parts.forEach(function(p,i){ if(i%2===1&&!used[p]){used[p]=1; changed=true; var s=document.createElement('span'); s.className='jt'; s.setAttribute('data-k',p); s.setAttribute('tabindex','0'); s.textContent=p; frag.appendChild(s);}
        else if(p){var tn=document.createTextNode(p); tn._jt=1; frag.appendChild(tn);}});
      seen.set(blk,used); if(changed&&t.parentNode) t.parentNode.replaceChild(frag,t); else t._jt=1;});}
  var tip=document.createElement('div'); tip.id='tip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip); var cur=null;
  function show(el){var g=GL[el.getAttribute('data-k')]; if(!g) return; cur=el; tip.innerHTML='<b>'+g[0]+'</b><small>'+g[1]+'</small>'+g[2];
    var r=el.getBoundingClientRect(); tip.classList.add('on'); var tw=tip.offsetWidth, th=tip.offsetHeight, x=Math.min(window.innerWidth-tw-10,Math.max(10,r.left+r.width/2-tw/2)), y=r.top-th-10; if(y<60) y=r.bottom+10;
    tip.style.left=x+'px'; tip.style.top=y+'px';}
  function hide(){tip.classList.remove('on'); cur=null;}
  document.addEventListener('mouseover',function(e){var el=e.target.closest&&e.target.closest('.jt'); if(el) show(el); else if(cur) hide();});
  document.addEventListener('focusin',function(e){var el=e.target.closest&&e.target.closest('.jt'); if(el) show(el);});
  document.addEventListener('focusout',function(e){ if(e.target.closest&&e.target.closest('.jt')) hide();});
  document.addEventListener('click',function(e){var el=e.target.closest&&e.target.closest('.jt'); if(el){ if(cur===el) hide(); else show(el);} else hide();});
  window.addEventListener('scroll',function(){ if(cur) hide();},{passive:true});
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') hide();});
  decorate(document.body);
  new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(nd){ if(nd.nodeType===3&&!nd._jt) decorate(nd); else if(nd.nodeType===1&&!nd.classList.contains('jt')&&nd.id!=='tip') decorate(nd);});});}).observe(document.body,{childList:true,subtree:true});
}
