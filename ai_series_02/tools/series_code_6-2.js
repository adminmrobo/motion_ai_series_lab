/* ══ 시리즈 목록 ══ */
var SERIES=[{f:'6-1_motion_library.html',n:'6-1',t:'동작 창고',ready:1},{f:'6-2_pixel_characters.html',n:'6-2',t:'변신 준비',ready:1},{f:'6-3_inbetween.html',n:'6-3',t:'사이를 채워라',ready:1},{n:'6-4',t:'얼굴을 지켜라'},{n:'6-5',t:'셋이 함께'},{n:'6-6',t:'최종 검수'}];
(function(){var el=document.getElementById('series');if(!el)return;var cur=el.getAttribute('data-cur');
  el.innerHTML='<span class="lab">애니메이션 생성 · 2차 지령</span><a href="index.html">미션 목록</a>'+SERIES.map(function(s){
    if(s.n===cur)return '<a class="cur" href="#top" aria-current="page">'+s.n+' '+s.t+'</a>';
    if(s.ready)return '<a href="'+s.f+'">'+s.n+' '+s.t+'</a>';return '<span class="off" title="준비 중">'+s.n+' '+s.t+'</span>'}).join('')})();

/* ══ 공통 A: 코드 패널 ══ */
var CODE={};
(function(){
function src(id){var el=document.getElementById('src-'+id);return el?el.textContent.replace(/^\n/,''):''}
CODE.code1={name:'6-2_code1_posemap',title:'6-2 키 포즈를 픽셀 캐릭터로 · 코드 1: 포즈 맵과 첫·끝 장면 점검',text:src('code1')};
CODE.code2={name:'6-2_code2_cutout',title:'6-2 키 포즈를 픽셀 캐릭터로 · 코드 2: 조각 붙이기로 스프라이트 시트 만들기',text:src('code2')};
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var KW=/\b(import|from|as|def|return|for|in|if|else|elif|lambda|with|while|True|False|None|and|or|not|try|except|pass)\b/g;
function hl(code){return code.split('\n').map(function(line){var out='',i=0,q=null,start=0;
  for(;i<line.length;i++){var ch=line[i];
    if(q){if(ch==='\\'){i++;continue}if(ch===q){out+='<span class="cm-s">'+esc(line.slice(start,i+1))+'</span>';q=null;start=i+1}continue}
    if(ch==='"'||ch==="'"){out+=esc(line.slice(start,i)).replace(KW,'<span class="cm-k">$1</span>');q=ch;start=i;continue}
    if(ch==='#'){out+=esc(line.slice(start,i)).replace(KW,'<span class="cm-k">$1</span>')+'<span class="cm-c">'+esc(line.slice(i))+'</span>';start=line.length;break}}
  if(start<line.length)out+=q?'<span class="cm-s">'+esc(line.slice(start))+'</span>':esc(line.slice(start)).replace(KW,'<span class="cm-k">$1</span>');
  return out}).join('\n')}
function toast(msg){var t=document.getElementById('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},1800)}
function copy(text,msg){function fb(){var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(msg||'복사했습니다')}catch(e){toast('복사하지 못했습니다. 직접 선택해 복사해 주세요')}document.body.removeChild(ta)}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(function(){toast(msg||'복사했습니다')},fb);else fb()}
function download(name,text,mime){try{var b=new Blob([text],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);toast(name+' 내려받기')}catch(e){toast('이 환경에서는 내려받기가 막혀 있습니다. "복사"를 써 주세요')}}
function notebook(c){var cells=[{cell_type:'markdown',metadata:{},source:['# '+c.title+'\n','\n','애니메이션 생성 시리즈 6-2 · 글 안상선. CC BY-NC 4.0 (비상업적 이용, 출처 표기 필수). 위에서부터 차례로 실행한다(Shift + Enter).']}];
  var chunks=[],cur=[];c.text.split('\n').forEach(function(l){if(/^# ─{6,}/.test(l)&&cur.length){chunks.push(cur);cur=[]}cur.push(l)});if(cur.length)chunks.push(cur);
  chunks.forEach(function(ch){while(ch.length&&ch[ch.length-1].trim()==='')ch.pop();cells.push({cell_type:'code',execution_count:null,metadata:{},outputs:[],source:ch.map(function(l,i){return l+(i<ch.length-1?'\n':'')})})});
  return JSON.stringify({cells:cells,metadata:{kernelspec:{display_name:'Python 3',language:'python',name:'python3'},language_info:{name:'python'},colab:{provenance:[]}},nbformat:4,nbformat_minor:5},null,1)}
document.querySelectorAll('.codepanel').forEach(function(p){var c=CODE[p.getAttribute('data-code')];p.querySelector('pre code').innerHTML=hl(c.text);
  p.querySelectorAll('[data-act]').forEach(function(b){b.addEventListener('click',function(){var a=b.getAttribute('data-act');
    if(a==='copy')copy(c.text,'코드를 복사했습니다');else if(a==='py')download(c.name+'.py',c.text,'text/x-python');else download(c.name+'.ipynb',notebook(c),'application/x-ipynb+json')})})});
document.getElementById('run1').textContent=RUN1;document.getElementById('run2').textContent=RUN2;
CODE.copy=copy;CODE.toast=toast;
})();

