{
const $=(s,r=document)=>r.querySelector(s),A=window.ART,X=window.SAP,U=window.UNITS,ST=window.STAGES;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const LES=[['voc','Từ vựng 1'],['voc','Từ vựng 2'],['voc','Từ vựng 3'],['pat','Mẫu câu'],['wri','Viết từ'],['ord','Sắp xếp câu'],['read','Bài đọc và câu hỏi']];

/* ---------- Tiến độ: máy này + đồng bộ khi đăng nhập ---------- */
const KEY='lucie-reading-v1';
const blank=(e=0)=>({e,done:{},xp:{},w:{},ans:{}});
let S=blank(),PH=false,OV={}; // PH: đang mở khóa cho phụ huynh; OV: bài phụ huynh tự mở (1) hoặc khóa (0) trên máy này, '*' là cho cả web
try{S={...blank(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(_){}
try{const o=localStorage.getItem(KEY+'-mo');OV=o?JSON.parse(o)||{}:localStorage.getItem(KEY+'-open')==='1'?{'*':1}:{}}catch(_){}
const luuO=()=>{try{localStorage.setItem(KEY+'-mo',JSON.stringify(OV))}catch(_){}};
const merge=(a,b)=>{ // cùng một lần học: giữ phần tốt/mới hơn của mỗi bên
  if((a.e||0)!==(b.e||0))return (a.e||0)>(b.e||0)?a:b;
  const o=blank(a.e||0),join=(k,pick)=>{for(const x of [a,b])for(const i in x[k]||{})o[k][i]=i in o[k]?pick(o[k][i],x[k][i]):x[k][i]};
  join('done',Math.max);join('xp',Math.max);join('w',(p,q)=>q.u>p.u?q:p);join('ans',(p,q)=>q.u>p.u?q:p);return o};
const stable=v=>v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>k+':'+stable(v[k])).join()+'}':JSON.stringify(v);
let ref=null,ready=false,timer=0,busy=false,again=false;
const push=()=>{if(!ref||!ready)return;clearTimeout(timer);timer=setTimeout(async()=>{if(busy){again=true;return}busy=true;try{await ref.set(JSON.parse(JSON.stringify(S)))}catch(_){}busy=false;if(again){again=false;push()}},900)};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}push()};
(async()=>{try{
  const c=window.claude;if(!c?.use)return;
  c.use('tts').then(t=>{tts=t}).catch(()=>{});
  const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;
  ref=db.doc('data/users/'+id+'/progress');
  ref.onSnapshot(s=>{
    const r=s.exists?{...blank(),...JSON.parse(JSON.stringify(s.data()))}:null;
    if(r){const before=stable(S);S=merge(S,r);if(stable(S)!==before){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}stats();if($('#lesson').hidden&&!document.activeElement?.matches('input'))route(true)}}
    if(!s.metadata?.fromCache){ready=true;if(stable(S)!==stable(r||blank()))push()}
  },()=>{});
}catch(_){}})();

const dk=(p,l)=>p+'-'+l,done=(u,l)=>S.done[dk(u.p,l)]||0,
  // Mầm non có 5 mục, dùng lại số thứ tự cũ để giữ tiến độ: Từ vựng 1-2-3, Sắp xếp câu, Bài đọc (gồm mẫu câu)
  LK=[0,1,2,5,6],LA=[0,1,2,3,4,5,6],ls=u=>kin(u)?LK:LA,ten=(u,l)=>kin(u)&&l===6?'Bài đọc':LES[l][1],
  count=u=>ls(u).filter(l=>done(u,l)).length,het=u=>count(u)===ls(u).length;
const mo=u=>(OV[u.p]??OV['*']??1)!==0, // unit có được mở cho con không
  moB=(u,l)=>mo(u)&&(OV[dk(u.p,l)]!==undefined?OV[dk(u.p,l)]===1:OV['*']===1||l===0||done(u,ls(u)[ls(u).indexOf(l)-1])>0||done(u,l)>0),
  can=(u,l)=>PH||moB(u,l);
const streak=()=>{let n=0,i=S.xp[day()]?0:-1;while(S.xp[day(i)]){n++;i--}return n};
const total=()=>Object.values(S.xp).reduce((a,b)=>a+b,0);
const DB={};U.forEach((u,i)=>{u.i=i;u.v.forEach(v=>{(DB[v[0]]??={v,u})})});
const dueW=()=>Object.keys(S.w).filter(k=>DB[k]&&S.w[k].d<=day()).sort((a,b)=>S.w[a].b-S.w[b].b);
// Chặng Mầm non (s = 7) là lối đi riêng, số K1, K2...; nút Học tiếp theo lối vừa học trên máy này
const KIN=7,kin=u=>u.s===KIN,no=u=>kin(u)?'K'+(u.i-U.findIndex(kin)+1):u.i+1;
let way='';try{way=localStorage.getItem(KEY+'-way')||''}catch(_){}
const next=()=>{for(const u of way==='k'?[...U.filter(kin),...U.filter(u=>!kin(u))]:U)if(mo(u))for(const l of ls(u))if(!done(u,l)&&moB(u,l))return[u,l];return null};
const GAP=[0,1,3,7,14,30,60];
const grade=(k,ok,rev)=>{const o=S.w[k],b=!ok?0:rev?Math.min(6,(o?.b||0)+1):Math.max(1,o?.b||0);
  if(!rev&&ok&&o)return;S.w[k]={b,d:day(GAP[b]),u:Date.now()}};
const stats=()=>{$('#stats').innerHTML=`<span title="Số ngày học liên tiếp">${A.ic.fire}${streak()} ngày</span><span title="Tổng điểm">${A.star(1)}${total()} điểm</span>`;const n=dueW().length;$('#due').textContent=n||''};

/* ---------- Đọc thành tiếng ---------- */
let tts=null,voice=null,sid=0;const syn=window.speechSynthesis;
// iOS có nhiều giọng máy và giọng đùa: bỏ qua, ưu tiên giọng tự nhiên
const ODD=/eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox/i;
const pickV=()=>{const e=(syn?.getVoices()||[]).filter(x=>/^en/i.test(x.lang)),g=e.filter(x=>!ODD.test(x.name)),v=g.length?g:e;voice=v.find(x=>/en.GB/i.test(x.lang)&&/kate|serena|martha|stephanie/i.test(x.name))||v.find(x=>/en.GB/i.test(x.lang)&&/female|sonia|google/i.test(x.name))||v.find(x=>/en.GB/i.test(x.lang))||v.find(x=>/en.US/i.test(x.lang))||v[0]||null};
if(syn){pickV();syn.addEventListener?.('voiceschanged',pickV)}
// Giọng trẻ em thu sẵn: mỗi unit một file audio/pN.mp3, CLIPS[câu]=[N, giây bắt đầu, độ dài]. Thiếu câu nào thì máy tự đọc
const CL=window.CLIPS||{},bufs=new Map();let ac,src=null,cur=0; // cur: bài đang học, để mỗi bài giữ một giọng
const actx=()=>{if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}ac=new(window.AudioContext||window.webkitAudioContext)()}if(ac.state!=='running')ac.resume().catch(()=>{});return ac};
const load=p=>{if(!bufs.has(p)){const b=fetch(`audio/p${p}.mp3?${window.CLIPS_V||''}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>actx().decodeAudioData(a,ok,no)));b.catch(()=>bufs.delete(p));bufs.set(p,b);if(bufs.size>4)bufs.delete(bufs.keys().next().value)}return bufs.get(p)};
const clip=async(c,me)=>{const b=await load(c[0]);if(me!==sid)return false;const a=actx();if(a.state!=='running')await Promise.race([a.resume(),new Promise(r=>setTimeout(r,400))]);if(me!==sid)return false;
  return new Promise(res=>{const n=a.createBufferSource();n.buffer=b;n.connect(a.destination);src=n;const w=setTimeout(()=>res(me===sid),c[2]*1000+700);n.onended=()=>{clearTimeout(w);res(me===sid)};n.start(0,c[1],c[2])})};
const doan=t=>{const k=t.toLowerCase();return CL[cur+'|'+t]||CL[cur+'|'+k]||CL[t]||CL[k]};
const say=async(t,rate)=>{t=t.trim();const c=doan(t);if(c){hush();const me=sid;try{return await clip(c,me)}catch(_){if(me!==sid)return false}}return speak(t,rate)};
const hush=()=>{sid++;try{src?.stop()}catch(_){}src=null;try{if(syn&&(syn.speaking||syn.pending))syn.cancel()}catch(_){}try{tts?.stop()}catch(_){}};
const speak=(t,rate=.88)=>new Promise(res=>{const was=syn&&(syn.speaking||syn.pending);hush();const me=sid;if(syn&&!voice)pickV();
  if(voice||(syn&&!tts)){const u=new SpeechSynthesisUtterance(t);u.lang=voice?.lang||'en-GB';if(voice)u.voice=voice;u.rate=rate;
    // Safari đôi khi không báo đã đọc xong: tự chuyển câu sau một khoảng dư
    let w=setTimeout(()=>res(me===sid),4000+t.length*130/rate);const end=ok=>{clearTimeout(w);res(ok)};
    u.onend=()=>end(me===sid);u.onerror=()=>end(false);speak.keep=u;
    const go=()=>{if(me!==sid)return end(false);try{syn.resume()}catch(_){}syn.speak(u)};
    was?setTimeout(go,70):go()}
  else if(tts)tts.speak(t,{language:'en',rate}).then(()=>res(me===sid),()=>res(false));else res(false)});
const hasV=()=>!!(window.CLIPS||voice||tts);
const sayB=(t,l='Nghe')=>`<button class="say" type="button" data-say="${esc(t)}" aria-label="${l}: ${esc(t)}">${A.ic.say}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say)});
const ding=ok=>{try{actx();[ok?660:240,ok?880:200].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.22)})}catch(_){}};

// iOS chỉ cho phát tiếng sau lần chạm đầu tiên
document.addEventListener('touchend',()=>{try{if(syn&&!syn.speaking){const u=new SpeechSynthesisUtterance(' ');u.volume=0;syn.speak(u)}actx()}catch(_){}},{once:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
// Bàn phím iOS che phần dưới màn hình: bài học co theo vùng còn nhìn thấy
const vv=window.visualViewport,fit=()=>{const L=document.querySelector('#lesson');if(!vv||vv.scale>1.05){L.style.height=L.style.top='';return}const kb=innerHeight-vv.height>120;L.style.top=kb?vv.offsetTop+'px':'';L.style.height=kb?vv.height+'px':'';L.style.bottom=kb?'auto':'';L.classList.toggle('kb',kb);
  const f=document.activeElement;if(kb&&f?.matches('.typ,textarea'))f.scrollIntoView({block:'nearest'})};
vv?.addEventListener('resize',fit);vv?.addEventListener('scroll',fit);
try{navigator.storage?.persist?.()}catch(_){}

/* ---------- Câu trong bài ---------- */
const sents=p=>{const out=[];let a=0;const re=/[.!?]["”']?\s+(?=["“'A-Z(])/g;let m;while(m=re.exec(p)){if(/\b(Mr|Mrs|Dr)\.\s+$/.test(p.slice(a,re.lastIndex)))continue;out.push([a,re.lastIndex]);a=re.lastIndex}out.push([a,p.length]);return out};
const rx=w=>new RegExp('(^|[^\\w])('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![\\w])','i');
const ctx=(u,v)=>{for(const p of u.t)for(const [a,b] of sents(p)){const s=p.slice(a,b).trim(),m=rx(v[1]).exec(s);if(m){const i=m.index+m[1].length;return[s.slice(0,i),m[2],s.slice(i+m[2].length)]}}return['',v[1],'']};
const passage=(u,ev)=>{
  const vs=u.v.map((v,i)=>[v[1],i]).sort((a,b)=>b[0].length-a[0].length),seen=new Set();
  return `<h3 lang="en">${esc(u.en)}</h3>${u.img?`<img src="img/p${u.p}.jpg" alt="" class="${u.img===2?'art':''}">`:''}`+u.t.map(p=>{
    const hits=[];for(const [w,i] of vs){if(seen.has(i))continue;const m=rx(w).exec(p);if(!m)continue;const a=m.index+m[1].length,b=a+m[2].length;if(hits.some(h=>a<h[1]&&b>h[0]))continue;hits.push([a,b,i]);seen.add(i)}
    hits.sort((x,y)=>x[0]-y[0]);
    const e=ev?p.toLowerCase().indexOf(ev.toLowerCase()):-1;
    return `<p lang="en">${sents(p).map(([a,b])=>{let h='',c=a;for(const [x,y,i] of hits)if(x>=a&&y<=b){h+=esc(p.slice(c,x))+`<span role="button" tabindex="0" class="v" data-v="${i}">${esc(p.slice(x,y))}</span>`;c=y}
      h+=esc(p.slice(c,b));return `<span class="s${e>=0&&e<b&&e+ev.length>a?' ev':''}">${h}</span>`}).join('')}</p>`}).join('')};

/* ---------- Trang ---------- */
const main=$('#main');
const K=[0,1,2,1];
const SEL='h2,header p,.back,.canh,.pic,.bub,.trail strong,.trail small,.kh';
let rw=0,rh=0;const rai=()=>{rw=innerWidth;rh=main.offsetHeight;document.querySelectorAll('.stage').forEach(b=>{const k=b.dataset.s,u=b.dataset.u;X.rai(b,u?X.list(U[u]):X.G[k],u?+u+1:+k+90,SEL)})};
// Trong bài học: hình chỉ nằm ngoài khung câu hỏi, bài dài phải cuộn thì chỉ đặt hai bên
const raiL=()=>{const b=$('.body');if(!b||!R)return;const q=$('.q',b),f=$('.foot').getBoundingClientRect(),t=$('.bar').getBoundingClientRect(),dai=b.scrollHeight>b.clientHeight+4,r=q.getBoundingClientRect(),u=R.u;
  X.rai(L,u?X.list(u):X.G[R.i%8],(u?u.i:3)*31+R.i+1,'.body h2,.body p,.body .opt,.body .flash,.body .en-q,.body .btn,.body .say,.body input,.body textarea,.body .slots,.body .tiles,.body .text,.body svg,.body dl',{day:10,max:9,cam:[{left:0,right:innerWidth,top:-50,bottom:t.bottom,width:1,height:1},{left:0,right:innerWidth,top:f.top,bottom:innerHeight+200,width:1,height:1},...(dai?[{left:r.left-10,right:r.right+10,top:0,bottom:innerHeight,width:1,height:1}]:[])]})};
const stars=n=>`<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1,2,3].map(i=>A.star(i<=n)).join('')}</span>`;
const drawTrail=()=>document.querySelectorAll('.trail').forEach(t=>{const s=$('svg',t),o=t.getBoundingClientRect();if(!s)return;const P=[...t.querySelectorAll('.bub')].map(b=>{const r=b.getBoundingClientRect();return[r.left-o.left+r.width/2,r.top-o.top+r.height/2]});
  s.innerHTML=`<path fill="none" stroke="currentColor" opacity=".35" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 15" d="${P.map(([x,y],i)=>i?`C${P[i-1][0]} ${(P[i-1][1]+y)/2} ${x} ${(P[i-1][1]+y)/2} ${x} ${y}`:`M${x} ${y}`).join('')}"/>`});
const band=c=>`--l:${c}`;
const home=()=>{const n=next(),fin=U.filter(het).length,kw=Object.keys(S.w).length;
  main.innerHTML=(PH?bangPH(`<button class="btn ghost" data-tat="1">Mở tất cả</button><button class="btn ghost" data-tat="0">Khóa tất cả</button><button class="btn ghost" data-tat="">Mở lần lượt như ban đầu</button>`,'Bấm ổ khóa bên cạnh mỗi unit để mở hoặc khóa bài đó cho con. Bấm vào unit để xem trước nội dung.'):`<section class="hero">${X.troi()}<div><h1>Từ bình minh đến đêm sao, mỗi ngày một trang</h1>
  <p>${kw?`Em đã gặp ${kw} từ và cụm từ, hoàn thành ${fin} trên ${U.length} unit.`:`${U.length} unit, ${Object.keys(DB).length} từ và cụm từ, đi từ dễ đến khó.`}</p>
  ${n?`<button class="btn" id="go">${kw?'Học tiếp':'Bắt đầu'}: Unit ${no(n[0])}, ${ten(...n)}</button>`:`<a class="btn" href="#words">${U.every(het)?'Em đã đi hết đường. Ôn từ nhé!':'Em đã xong các bài đang mở. Ôn từ nhé!'}</a>`}${kw||n&&kin(n[0])||!mo(U.find(kin))?'':`<button class="btn ghost" id="gok">Bé mới học: Mầm non</button>`}</div></section>`)+
  [KIN,...ST.keys()].slice(0,ST.length).map(k=>[ST[k],k]).map(([s,k])=>`<section class="stage" data-s="${k}" style="${band(X.GIAY[[3,0,6,2,4,5,7,1][k]])}"><div><header>${X.canh(k)}<h2>${s[0]}</h2><p>${s[1]}. Trình độ khoảng ${s[2]}.</p></header>
   <ol class="trail"><svg></svg>${U.filter(u=>u.s===k).map((u,j)=>{const c=count(u);return `<li style="--k:${K[j%4]}" class="${n&&n[0]===u?'now':''}${mo(u)?'':' dong'}"><a href="#u${u.i+1}"><span class="bub" style="--p:${c/ls(u).length*100}">${u.img?`<img src="img/p${u.p}.jpg" alt="" loading="lazy">`:`<span class="num">${u.i+1}</span>`}</span><span><strong>${no(u)}. ${esc(u.en)}</strong><small>${esc(u.vi)}</small><small>${!mo(u)?'Đang khóa':het(u)?'Đã xong':c?`${c}/${ls(u).length} bài`:SRC(u)}</small></span></a>${PH?nutK(mo(u),`data-ku="${u.i}"`,'Unit '+no(u)):''}</li>`}).join('')}</ol></div></section>`).join('')+
  `<footer><p>Phụ huynh bấm ổ khóa ở góc phải phía trên để chọn bài và xem trước.</p><button id="reset">Xóa tiến độ, học lại từ đầu</button></footer>`;
  if($('#go'))$('#go').onclick=()=>start(n[0],n[1]);if($('#gok'))$('#gok').onclick=()=>start(U.find(kin),0);
  main.querySelectorAll('[data-tat]').forEach(b=>b.onclick=()=>{const t=b.dataset.tat;OV=t===''?{}:{'*':+t};luuO();route(true)});
  main.querySelectorAll('[data-ku]').forEach(b=>b.onclick=()=>{const u=U[b.dataset.ku],m=mo(u);xoaB(u);OV[u.p]=m?0:1;luuO();route(true)});
  $('#reset').onclick=()=>ask('Xóa toàn bộ điểm, từ đã học và câu trả lời? Không lấy lại được.',()=>{S=blank(Date.now());save();stats();home()})};
// Ổ khóa phụ huynh
const nutK=(m,at,t)=>`<button type="button" class="kh${m?' mo':''}" ${at} aria-pressed="${!m}" aria-label="${t}: ${m?'đang mở, bấm để khóa':'đang khóa, bấm để mở'}">${m?A.ic.unlock:A.ic.lock}</button>`;
const xoaB=u=>ls(u).forEach(l=>delete OV[dk(u.p,l)]);
const bangPH=(nut,chu)=>`<section class="ph"><div><h2>Đang mở khóa cho phụ huynh</h2><p>${chu} Làm thử lúc này không tính điểm.</p><div class="phn">${nut}<button type="button" class="btn" data-dong>Khóa lại cho con học</button></div></div></section>`;
const veK=()=>{const b=$('#khoa');b.innerHTML=PH?A.ic.unlock:A.ic.lock;b.setAttribute('aria-pressed',PH);b.setAttribute('aria-label',PH?'Đang mở khóa cho phụ huynh, bấm để khóa lại':'Phụ huynh: mở khóa để chọn bài và xem trước');b.title=b.getAttribute('aria-label')};
const doiK=()=>{PH=!PH;veK();if(!PH&&/^#x/.test(location.hash))location.hash='u'+location.hash.slice(2);else route(!PH);if(PH)scrollTo(0,0)};
$('#khoa').onclick=doiK;veK();
main.addEventListener('click',e=>{if(e.target.closest('[data-dong]'))doiK()});
const xem=u=>{const L3=[0,1,2].map(l=>slice(u,l)).filter(x=>x.length);
  main.innerHTML=bangPH(`<a class="btn ghost" href="#u${u.i+1}">Về unit ${no(u)}</a>`,'Đây là toàn bộ nội dung con sẽ học, có sẵn đáp án.')+`<div class="page xem"><h1><span lang="en">${esc(u.en)}</span></h1><p>Unit ${no(u)}. ${esc(u.vi)}. ${SRC(u)}.</p>
  ${L3.map((W,i)=>`<h2>Từ vựng ${i+1}</h2><ul class="bank2">${W.map(v=>`<li>${sayB(v[0])}<div><b lang="en">${esc(v[0])}</b> <i>/${esc(v[3])}/</i><br><span class="vi" data-say="${esc(v[0])}">${esc(v[2])}</span></div></li>`).join('')}</ul>`).join('')}
  <h2>Mẫu câu</h2><ul>${u.pat.map(p=>`<li><b lang="en">${esc(p[0])}</b> ${esc(p[1])}<br><span lang="en">${esc(p[2])}</span> <span class="vi">${esc(p[3])}</span></li>`).join('')}${u.f.map(f=>`<li><span lang="en">${esc(f[0])}<mark>${esc(f[1])}</mark>${esc(f[2])}</span></li>`).join('')}</ul>
  <h2>Sắp xếp câu</h2><ul>${u.o.map(o=>`<li><span lang="en">${esc(o[0])}</span><br><span class="vi" data-say="${esc(o[0])}">${esc(o[1])}</span></li>`).join('')}</ul>
  <h2>Bài đọc</h2><article class="text">${passage(u)}</article>
  <h2>Câu hỏi và đáp án</h2><ol>${u.q.map(q=>`<li><b lang="en">${esc(q[0])}</b><br><mark lang="en">${esc(q[1])}</mark> <span lang="en">/ ${esc(q[2])} / ${esc(q[3])}</span>${q[5]?`<br>${esc(q[5])}`:''}</li>`).join('')}</ol>
  <h2>Nghĩ rộng hơn</h2><p lang="en">${esc(u.g)}</p></div>`;tipOn(main,u)};
const unit=u=>{const f=ls(u).find(l=>!done(u,l)&&moB(u,l));
  main.innerHTML=(PH?bangPH(`<a class="btn ghost" href="#x${u.i+1}">Xem trước nội dung</a><button type="button" class="btn ghost" id="giao">Chỉ mở unit này cho con</button>`,'Bấm ổ khóa bên cạnh mỗi bài để mở hoặc khóa bài đó cho con, hoặc bấm vào bài để làm thử.'):'')+`<section class="stage" data-u="${u.i}" style="${band(X.giay(u))};min-height:calc(100dvh - 64px)"><div><header><a class="back" href="#home">Về lộ trình</a>${u.img?`<img class="pic${u.img===2?' art':''}" src="img/p${u.p}.jpg" alt="">`:X.canh(u.s)}<h2 lang="en">${esc(u.en)}</h2><p>Unit ${no(u)}. ${esc(u.vi)}. ${SRC(u)}.</p>${mo(u)?'':'<p><b>Bài này đang khóa. Con nhờ bố mẹ mở nhé.</b></p>'}</header>
  <ol class="trail"><svg></svg>${ls(u).map((l,j)=>{const t=LES[l][0],n=ten(u,l),d=done(u,l),c=can(u,l);return `<li style="--k:${K[j%4]}" class="${l===f?'now':''}${PH&&!moB(u,l)?' dong':''}"><button id="l${l}" data-l="${l}" ${c?'':'disabled'}><span class="bub" style="--p:${d?100:0}"><span>${c?A.ic[t]:A.ic.lock}</span></span><span><strong>${n}</strong><small>${d?stars(d):c?LD(u,l):mo(u)&&OV[dk(u.p,l)]===undefined?'Học bài trước để mở':'Đang khóa'}</small></span></button>${PH?nutK(moB(u,l),`data-kb="${l}"`,ten(u,l)):''}</li>`}).join('')}</ol></div></section>`;
  main.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>start(u,+b.dataset.l));
  main.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{const l=+b.dataset.kb,m=moB(u,l);if(!mo(u)){ls(u).forEach(x=>OV[dk(u.p,x)]=0);OV[u.p]=1}OV[dk(u.p,l)]=m?0:1;luuO();route(true)});
  if($('#giao'))$('#giao').onclick=()=>{OV={'*':0,[u.p]:1};luuO();doiK();scrollTo(0,0)}};
// Unit nhiều từ (trên 13) chia đều ba bài; các unit khác giữ 4, 4, còn lại
const slice=(u,l)=>{const n=u.v.length,k=kin(u)&&n<14?[0,4,8,n]:n>13||n<11?[0,Math.ceil(n/3),Math.ceil(n*2/3),n]:[0,4,8,n];return u.v.slice(k[l],k[l+1])};
const SRC=u=>kin(u)?'Kindergarten':u.p>100?'Bài đọc thêm':`Trang ${u.p} trong PDF`;
const LD=(u,l)=>kin(u)?(l<3?['Dễ','Vừa','Khó'][l]+': '+esc(slice(u,l).map(v=>v[0]).join(', ')):l===5?u.o.length+' câu xáo trộn':`Mẫu câu, đọc cả bài rồi trả lời ${u.q.length} câu hỏi`):l<3?esc(slice(u,l).map(v=>v[0]).join(', '))||`Ôn lại cả ${u.v.length} từ`:[u.pat.length+(u.p>116&&!kin(u)?' mẫu câu khó trong bài':' mẫu câu quan trọng trong bài'),'Nhớ mặt chữ, viết đúng chính tả',u.o.length+' câu xáo trộn',`Đọc cả bài rồi trả lời ${u.q.length} câu hỏi`][l-3];
const words=()=>{const d=dueW(),kn=Object.keys(S.w).filter(k=>DB[k]);
  main.innerHTML=`<div class="page"><h1>Từ vựng của em</h1><div class="rev">${A.fox()}<div><strong>${d.length?`${d.length} từ cần ôn hôm nay`:kn.length?'Hôm nay không còn từ nào cần ôn':'Em chưa học từ nào'}</strong><p>${kn.length?'Từ làm đúng sẽ quay lại sau 1, 3, 7, 14 rồi 30 ngày. Từ làm sai quay lại ngay.':'Học bài Từ vựng 1 của unit đầu tiên, từ mới sẽ hiện ở đây.'}</p>${kn.length?`<button class="btn" id="rev">${d.length?'Ôn từ ngay':'Ôn thêm 10 từ'}</button>`:'<a class="btn" href="#u1">Đến Unit 1</a>'}</div></div>
  <div class="tools"><input type="search" id="find" placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt" aria-label="Tìm từ"><label class="ck"><input type="checkbox" id="all" ${kn.length?'':'checked'}> Hiện cả từ chưa học</label></div><div class="bank" id="bank"></div></div>`;
  const list=()=>{const q=$('#find').value.trim().toLowerCase(),all=$('#all').checked;
    $('#bank').innerHTML=U.map(u=>{const v=u.v.filter(v=>(all||S.w[v[0]])&&(!q||(v[0]+' '+v[2]).toLowerCase().includes(q)));return v.length?`<h2>${no(u)}. ${esc(u.en)}</h2><ul>${v.map(v=>`<li>${sayB(v[0])}<div><b lang="en">${esc(v[0])}</b> <i>/${esc(v[3])}/</i><br><span class="vi" data-say="${esc(v[0])}">${esc(v[2])}</span></div></li>`).join('')}</ul>`:''}).join('')||'<p>Không tìm thấy từ nào. Thử bật “Hiện cả từ chưa học”.</p>'};
  $('#find').oninput=list;$('#all').onchange=list;list();
  if($('#rev'))$('#rev').onclick=()=>review(d.length?d.slice(0,10):shuf(kn).slice(0,10))};
const route=keep=>{const h=location.hash.slice(1),m=/^[ux](\d+)$/.exec(h),y=scrollY;const w=h==='words',u=m&&U[m[1]-1];
  w?words():u?(PH&&h[0]==='x'?xem(u):unit(u)):home();$('#nav-words').toggleAttribute('aria-current',w);$('#nav-home').toggleAttribute('aria-current',!w);stats();drawTrail();rai();document.fonts?.ready.then(rai);
  if(keep===true)scrollTo(0,y);else{scrollTo(0,0);if(!w&&!u&&route.from){document.querySelector(`a[href="#u${route.from}"]`)?.scrollIntoView({block:'center'})}}route.from=u?u.i+1:0};
addEventListener('hashchange',()=>{if(!$('#lesson').hidden)close_();route()});
new ResizeObserver(()=>{drawTrail();if(innerWidth!==rw||main.offsetHeight!==rh)rai()}).observe(main);
main.addEventListener('load',e=>{if(e.target.matches?.('.pic'))rai()},true);
addEventListener('resize',()=>{if(R&&!L.classList.contains('kb'))raiL()});
let yes=null;const ask=(t,f)=>{$('#ask-t').textContent=t;yes=f;$('#ask').showModal()};
$('#ask-no').onclick=()=>$('#ask').close();$('#ask-yes').onclick=()=>{$('#ask').close();yes?.()};

/* ---------- Dạng bài ---------- */
// Mỗi dạng: draw(el,set) vẽ; set(true) khi có thể kiểm tra; check() trả {ok,ans,note}
const mc=(title,top,right,wrong,o={})=>({draw(el,set){const op=shuf([right,...wrong]);let sel=null;
    el.innerHTML=`<h2>${title}</h2>${top}<div class="opts ${o.g2?'g2':''}">${op.map((x,i)=>`<button type="button" class="opt" aria-pressed="false" ${o.en?'lang="en"':'data-vi'}>${esc(x)}</button>`).join('')}</div>`;
    const B=[...el.querySelectorAll('.opt')];B.forEach((b,i)=>b.onclick=()=>{sel=i;B.forEach((c,j)=>c.setAttribute('aria-pressed',j===i));set(true);const e=o.toEn?o.toEn(op[i]):o.en&&doan(op[i])?op[i]:'';if(e&&hasV())say(e)});
    this.key=k=>B[k-1]?.click();
    this.check=()=>{B.forEach((b,i)=>{b.disabled=true;if(op[i]===right)b.classList.add('ok');else if(i===sel)b.classList.add('no')});return{ok:op[sel]===right,ans:right,note:o.note}};
    if(o.auto)say(o.auto)},word:o.word});
// Từ tiếng Anh của một nghĩa tiếng Việt, ưu tiên từ trong bài đang học
const enOf=(u,t)=>(u.v.find(v=>v[2]===t)||Object.values(DB).find(d=>d.v[2]===t)?.v)?.[0];
// Cụm từ mầm non = các từ lẻ đã học ghép lại
const KW={};U.filter(kin).forEach(u=>u.v.forEach(v=>{if(!v[0].includes(' '))for(const w of[v[0],v[1]])KW[w.toLowerCase()]??=v}));
const ghep=(u,v)=>{if(!kin(u)||!v[0].includes(' '))return'';const P=v[1].split(' ').map(w=>[w,u.v.find(x=>x[0]===w||x[1]===w)||KW[w.toLowerCase()]]).filter(x=>x[1]);return P.length<2?'':`<div class="ghep">${P.map(([w,x])=>`<button type="button" data-say="${esc(x[1]===w?w:x[0])}"><b lang="en">${esc(w)}</b><span class="vi">${esc(x[2].split(',')[0])}</span></button>`).join('<i>+</i>')}</div>`};
const card=(u,v)=>({info:1,draw(el){const c=ctx(u,v);el.innerHTML=`<h2>${kin(u)&&v[0].includes(' ')?'Cụm từ mới':'Từ mới'}</h2><div class="flash"><div class="line">${sayB(v[0])}<p class="w" lang="en">${esc(v[0])}</p></div><p class="ipa">/${esc(v[3])}/</p><p class="big vi" data-say="${esc(v[0])}"><b>${esc(v[2])}</b></p>${ghep(u,v)}${v[4]?`<p lang="en">${esc(v[4])}</p>`:''}<hr><div class="line"><p class="big" lang="en" style="flex:1">${esc(c[0])}<mark>${esc(c[1])}</mark>${esc(c[2])}</p>${sayB(c.join(''),'Nghe câu')}</div></div>`;if(hasV())say(v[0])}});
const others=(u,v,n,f)=>{const out=[];for(const x of shuf([...u.v,...shuf(U.filter(y=>y.s===u.s&&y!==u)).flatMap(y=>y.v).slice(0,20)].slice(0)))if(x[2]!==v[2]&&x[0]!==v[0]&&x[f]!==v[f]&&!out.includes(x[f]))out.push(x[f]);return out.slice(0,n)};
// Bài từ vựng chỉ hỏi và làm đáp án nhiễu bằng từ đã giới thiệu: KN = các từ đã gặp đến lúc này trong unit
let KN=null;
const near=(u,v,n,f)=>{if(KN){const h=U.filter(y=>kin(y)===kin(u)&&y.i<u.i).slice(-6).flatMap(y=>y.v).filter(x=>S.w[x[0]]),r=[],co=x=>x[0].includes(' ')===v[0].includes(' ')?0:1;for(const x of[...shuf(KN),...shuf(h)].sort((a,b)=>co(a)-co(b)))if(x[2]!==v[2]&&x[0]!==v[0]&&x[f]!==v[f]&&!r.includes(x[f]))r.push(x[f]);return r.slice(0,n)}const o=[...new Set(shuf(u.v.filter(x=>x[2]!==v[2]&&x[0]!==v[0])).map(x=>x[f]))].slice(0,n);return o.length<n?others(u,v,n,f):o};
const cum=(u,v)=>kin(u)&&v[0].includes(' ');
const en2vi=(u,v)=>mc(cum(u,v)?'Cụm từ này nghĩa là gì?':'Từ này nghĩa là gì?',`<div class="line en-q">${sayB(v[0])}<p class="w" lang="en">${esc(v[0])}</p></div>`,v[2],near(u,v,3,2),{toEn:t=>enOf(u,t),word:v[0],note:v[0]+': '+v[2]});
const vi2en=(u,v)=>mc(cum(u,v)?'Chọn cụm từ tiếng Anh đúng':'Chọn từ tiếng Anh đúng',`<p class="w vi">${esc(v[2])}</p>`,v[0],near(u,v,3,0),{en:1,word:v[0],note:v[0]+': '+v[2],g2:1});
const listen=(u,v)=>hasV()?mc('Nghe và chọn từ em nghe được',`<div class="line">${sayB(v[0])}<p>Bấm loa để nghe lại</p></div>`,v[0],near(u,v,3,0),{en:1,word:v[0],auto:v[0],note:v[0]+': '+v[2],g2:1}):vi2en(u,v);
const gap=(u,v)=>{const c=ctx(u,v),T=u.t.join(' ').toLowerCase(),hoa=kin(u)&&!c[0].trim(),lo=c[1].toLowerCase(),GT=['in','on'],
  D=near(u,v,9,1).filter(x=>{const y=x.toLowerCase();return !T.includes((c[0]+x+c[2]).toLowerCase())&&!(kin(u)&&((' '+y+' ').includes(' '+lo+' ')||(' '+lo+' ').includes(' '+y+' ')||GT.includes(y)&&GT.includes(lo)))}).slice(0,3).map(x=>hoa?x[0].toUpperCase()+x.slice(1):x);
  return mc('Điền từ vào câu trong bài',`<p class="big en-q" lang="en">${esc(c[0])}<b class="gap">______</b>${esc(c[2])}</p><p class="vi">Nghĩa của từ cần điền: <b>${esc(v[2])}</b></p>`,c[1],D,{en:1,word:v[0],note:c.join(''),g2:1})};
const match=vs=>({auto:1,draw(el,set,finish){el.innerHTML=`<h2>Nối từ với nghĩa</h2><div class="opts g2 short">${(()=>{const a=shuf(vs),b=shuf(vs);return a.map((x,i)=>`<button type="button" class="opt" lang="en" data-k="${esc(x[0])}" data-c="0">${esc(x[0])}</button><button type="button" class="opt" data-k="${esc(b[i][0])}" data-c="1" data-vi>${esc(b[i][2])}</button>`).join('')})()}</div>`;
    let p=null,left=vs.length,bad=0;el.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(hasV())say(b.dataset.k);
      if(!p||p.dataset.c===b.dataset.c){p?.setAttribute('aria-pressed',false);p=b;b.setAttribute('aria-pressed',true);return}
      const q=p;p=null;q.setAttribute('aria-pressed',false);
      if(q.dataset.k===b.dataset.k){for(const x of[q,b]){x.disabled=true;x.classList.add('ok','gone')}if(!--left)finish({ok:bad<2,soft:1,ans:'',note:bad?`Em nối nhầm ${bad} lần.`:''})}
      else{bad++;for(const x of[q,b]){x.classList.add('no');setTimeout(()=>x.classList.remove('no'),500)}}})}});
const clean=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z' -]/g,'').replace(/[\s-]+/g,' ').trim();
const lev=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=r[0];r[0]=i;for(let j=1;j<=b.length;j++){const t=r[j];r[j]=Math.min(r[j]+1,r[j-1]+1,p+(a[i-1]!==b[j-1]));p=t}}return r[b.length]};
const type=v=>({word:v[0],draw(el,set){el.innerHTML=`<h2>Viết từ tiếng Anh</h2><p class="w vi">${esc(v[2])}</p><div class="line">${hasV()?sayB(v[0]).replace(/aria-label="[^"]*"/,'aria-label="Nghe từ cần viết"'):''}<p class="big" style="letter-spacing:.12em" aria-label="Gợi ý chữ cái đầu">${esc(v[0].split(' ').map(w=>w[0]+w.slice(1).replace(/[a-z]/gi,'_')).join('   '))}</p></div><input class="typ" id="typ" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Viết từ" placeholder="Viết ở đây">`;
    const i=$('.typ',el);i.oninput=()=>set(!!i.value.trim());i.focus({preventScroll:true});
    this.check=()=>{i.disabled=true;const a=clean(i.value),b=clean(v[0]),ok=a===b;return{ok,ans:v[0],note:!ok&&lev(a,b)<=2?'Gần đúng rồi, em xem lại chính tả.':ok?v[2]:''}}}});
const tiles=(title,top,parts,glue,ans,note,word)=>({word,draw(el,set){const T=shuf(parts.map((t,i)=>({t,i})));if(parts.length>2&&T.every((x,i)=>x.i===i))T.reverse();let pick=[];
    el.innerHTML=`<h2>${title}</h2>${top}<p class="how">Bấm vào từng ô, hoặc giữ và kéo ô đến đúng chỗ.</p><div class="slots" aria-label="Câu trả lời"></div><div class="tiles">${T.map((x,i)=>`<button type="button" class="tile" lang="en" data-i="${i}">${esc(x.t)}</button>`).join('')}</div>`;
    const sl=$('.slots',el),dr=()=>{sl.innerHTML=pick.map(i=>`<button type="button" class="tile" lang="en" data-o="${i}">${esc(T[i].t)}</button>`).join('');el.querySelectorAll('[data-i]').forEach(b=>{const u=pick.includes(+b.dataset.i);b.classList.toggle('used',u);b.disabled=u});set(pick.length===T.length)};
    const tap=b=>{if(!b||this.lock||b.disabled)return;if(b.dataset.i!==undefined){pick.push(+b.dataset.i);const w=T[+b.dataset.i].t.replace(/^["“]|[",.!?;:”]+$/g,'');if(glue&&w&&doan(w))say(w)}else pick=pick.filter(i=>i!==+b.dataset.o);dr()};
    el.onclick=e=>{if(!e.detail)tap(e.target.closest('.tile'))}; // chỉ bàn phím; chuột và ngón tay xử lý ở pointerup
    // Kéo thả: từ kho lên hàng trả lời, đổi chỗ trong hàng, hoặc kéo ra ngoài để bỏ
    let g=null;const hole=document.createElement('span');hole.className='hole';
    const drop=ok=>{if(!g)return;const d=g;g=null;d.fly?.remove();d.b.classList.remove('lift');if(!d.fly){if(ok)tap(d.b);return}
      const at=hole.isConnected?[...sl.children].filter(x=>x!==d.b).indexOf(hole):-1;hole.remove();
      if(ok){pick=pick.filter(i=>i!==d.i);if(at>=0)pick.splice(at,0,d.i);dr()}};
    el.onpointerdown=e=>{const b=e.target.closest('.tile');if(!b||this.lock||g||e.button||!e.isPrimary)return;g={b,i:+(b.dataset.i??b.dataset.o),x:e.clientX,y:e.clientY,id:e.pointerId}};
    el.onpointermove=e=>{if(!g||e.pointerId!==g.id)return;
      if(!g.fly){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<7)return;const q=g.b.getBoundingClientRect();g.dx=g.x-q.left;g.dy=g.y-q.top;g.fly=g.b.cloneNode(true);g.fly.classList.add('fly');g.fly.style.width=q.width+'px';hole.style.width=q.width+'px';hole.style.height=q.height+'px';el.append(g.fly);g.b.classList.add('lift');try{el.setPointerCapture(g.id)}catch(_){}}
      g.fly.style.transform=`translate(${e.clientX-g.dx}px,${e.clientY-g.dy}px) rotate(-2deg)`;
      const z=sl.getBoundingClientRect();if(e.clientY>z.bottom+12||e.clientY<z.top-60){hole.remove();return}
      const before=[...sl.children].find(x=>{if(x===hole||x===g.b)return false;const q=x.getBoundingClientRect();return e.clientY<q.top-4||(e.clientY<=q.bottom+4&&e.clientX<q.left+q.width/2)});
      if(before?before.previousElementSibling!==hole:sl.lastElementChild!==hole)sl.insertBefore(hole,before||null)};
    el.onpointerup=()=>drop(true);el.onpointercancel=()=>drop(false);
    this.lock=false;this.check=()=>{drop(false);this.lock=true;return{ok:pick.map(i=>T[i].t).join(glue)===parts.join(glue),ans,note}}}});
const order=(s,vi,t='Sắp xếp thành câu đúng')=>{const end=/[.!?]$/.exec(s)?.[0]||'';return tiles(t,`<p class="big vi">${esc(vi)}</p>`,s.replace(/[.!?]$/,'').split(' '),' ',s,'')};
const spell=v=>tiles('Ghép chữ thành từ',`<div class="line">${hasV()?sayB(v[0]).replace(/aria-label="[^"]*"/,'aria-label="Nghe từ cần ghép"'):''}<p class="w vi">${esc(v[2])}</p></div>`,[...v[0]],'',v[0],v[2],v[0]);
// Điền 1-2-3 chữ cái còn thiếu: chọn chữ trong các ô, bấm vào ô đã điền để bỏ ra
const thieu=(v,n)=>({word:v[0],draw(el,set){const c=[...v[0]],I=c.map((x,i)=>/[a-z]/i.test(x)?i:-1).filter(i=>i>=0),H=shuf(I).slice(0,Math.min(n,I.length-1)).sort((a,b)=>a-b),dung=H.map(i=>c[i]),
    T=shuf([...dung,...shuf([...'abdeghiklmnoprstuw'].filter(x=>!v[0].toLowerCase().includes(x))).slice(0,n<2?3:2)]),pick=H.map(()=>-1);let khoa=false;
    el.innerHTML=`<h2>Điền ${H.length>1?H.length+' ':''}chữ cái còn thiếu</h2><div class="line">${hasV()?sayB(v[0]).replace(/aria-label="[^"]*"/,'aria-label="Nghe từ cần điền"'):''}<p class="big vi">${esc(v[2])}</p></div><p class="w chu" lang="en"></p><div class="tiles">${T.map((x,i)=>`<button type="button" class="tile" lang="en" data-i="${i}">${esc(x)}</button>`).join('')}</div>`;
    const B=[...el.querySelectorAll('.tiles .tile')],P=$('.chu',el),dr=()=>{let i=0;P.innerHTML=v[0].split(' ').map(w=>{const h=[...w].map(x=>{const k=H.indexOf(i++);return k<0?esc(x):`<button type="button" class="o" data-o="${k}" aria-label="${pick[k]<0?'Ô trống':'Bỏ chữ '+T[pick[k]]}">${pick[k]<0?'':esc(T[pick[k]])}</button>`}).join('');i++;return `<span>${h}</span>`}).join(' ');
      B.forEach((b,i)=>{const d=pick.includes(i);b.classList.toggle('used',d);b.disabled=d||khoa||!pick.includes(-1)});set(!pick.includes(-1))};
    B.forEach((b,i)=>b.onclick=()=>{const k=pick.indexOf(-1);if(khoa||k<0)return;pick[k]=i;dr()});
    P.onclick=e=>{const o=e.target.closest('.o');if(!o||khoa)return;pick[o.dataset.o]=-1;dr()};dr();
    this.check=()=>{khoa=true;const ok=pick.every((x,k)=>T[x]===dung[k]);B.forEach(b=>b.disabled=true);P.querySelectorAll('.o').forEach((o,k)=>{o.disabled=true;o.classList.add(T[pick[k]]===dung[k]?'ok':'no')});if(ok&&hasV())say(v[0]);return{ok,ans:v[0],note:v[2]}}}});
const kem=(x,t)=>{const d=x.draw;x.draw=function(...a){d.apply(this,a);if(hasV())say(t)};return x}; // tự đọc khi mở câu
const cumtu=v=>tiles('Ghép từ thành cụm',`<div class="line">${hasV()?sayB(v[0]).replace(/aria-label="[^"]*"/,'aria-label="Nghe cụm từ cần ghép"'):''}<p class="w vi">${esc(v[2])}</p></div>`,v[0].split(' '),' ',v[0],v[2],v[0]);
const xep=o=>{const end=/[.!?]$/.test(o[0]);return kem(tiles('Sắp xếp thành câu đúng',`<div class="line">${sayB(o[0],'Nghe câu')}<p class="big vi" data-say="${esc(o[0])}">${esc(o[1])}</p></div>`,(end?o[0].slice(0,-1):o[0]).split(' '),' ',o[0],''),o[0])};
const ngheCau=(u,c)=>{const N=shuf([...u.o,...u.pat.map(p=>[p[2],p[3]])].filter((x,i,a)=>x[1]!==c[1]&&a.findIndex(y=>y[1]===x[1])===i)).slice(0,2);return mc('Nghe câu và chọn nghĩa đúng',`<div class="line">${sayB(c[0],'Nghe câu')}<p>Bấm loa để nghe lại</p></div>`,c[1],N.map(x=>x[1]),{auto:c[0],note:c[0],toEn:t=>[...u.o,...u.pat.map(p=>[p[2],p[3]])].find(x=>x[1]===t)?.[0]})};
const pat=p=>({info:1,draw(el){el.innerHTML=`<h2>Mẫu câu</h2><div class="flash b"><p class="w" style="font-size:clamp(26px,4.500vw,36px)">${esc(p[0])}</p><p class="big vi" data-say="${esc(p[2])}">${esc(p[1])}</p><hr><div class="line">${sayB(p[2],'Nghe câu')}<p class="big"><b lang="en">${esc(p[2])}</b><br><span class="vi" data-say="${esc(p[2])}">${esc(p[3])}</span></p></div></div>`}});
const fill=f=>mc('Chọn từ đúng để hoàn thành câu',`<p class="big en-q" lang="en">${esc(f[0])}<b class="gap">______</b>${esc(f[2])}</p>`,f[1],[f[3],f[4]],{en:1,note:f[0]+f[1]+f[2]});
const tipOn=(el,u)=>{const box=$('.text',el),t=document.createElement('div');t.className='tip';t.hidden=true;t.setAttribute('role','status');box.append(t);
  box.addEventListener('click',e=>{const b=e.target.closest('.v');if(!b)return;const v=u.v[b.dataset.v];t.hidden=false;t.innerHTML=`${sayB(v[0])}<span><b lang="en">${esc(v[0])}</b><br>${esc(v[2])}</span>`;if(hasV())say(b.textContent)})};
const read=u=>({info:1,label:'Em đọc xong rồi',draw(el){el.innerHTML=`<h2>Đọc bài</h2><div class="line"><button type="button" class="btn ghost" id="ra">Nghe cả bài</button><p>Bấm vào từ gạch chân để xem nghĩa.</p></div><article class="text">${passage(u)}</article>`;tipOn(el,u);
    const b=$('#ra',el);if(!hasV()&&!syn){b.hidden=true;return}let on=false;
    b.onclick=async()=>{const S_=[...el.querySelectorAll('.text p .s')];if(on){on=false;hush();return}on=true;b.textContent='Dừng đọc';
      for(const s of S_){if(!on||!s.isConnected)break;s.classList.add('on');s.scrollIntoView({block:'nearest'});const ok=await say(s.textContent.trim(),.9);s.classList.remove('on');if(!ok)break}
      on=false;b.textContent='Nghe cả bài'}}});
const quest=(u,q,n)=>{const m=mc('Câu hỏi '+n,`<p class="big en-q" lang="en">${esc(q[0])}</p>`,q[1],[q[2],q[3]],{en:1});
  return{wide:1,draw(el,set){el.innerHTML=`<article class="text" id="pt" hidden>${passage(u)}</article><div class="side q"><button type="button" class="btn ghost tog" aria-expanded="false" aria-controls="pt">Xem lại bài đọc</button><div class="q" id="qq"></div></div>`;tipOn(el,u);
    const pt=$('#pt',el),tg=$('.tog',el);tg.onclick=()=>{pt.hidden=!pt.hidden;tg.setAttribute('aria-expanded',!pt.hidden);tg.textContent=pt.hidden?'Xem lại bài đọc':'Ẩn bài đọc'};
    m.draw($('#qq',el),set);this.key=m.key;
    this.check=()=>{const r=m.check();pt.innerHTML=passage(u,q[4]);tipOn(el,u);const e=$('.ev',pt);if(innerWidth>=740)e?.scrollIntoView({block:'nearest'});r.note='Trong bài: “'+[...pt.querySelectorAll('.ev')].map(x=>x.textContent.trim()).join(' ')+'”'+(q[5]?' '+q[5]:'');return r}}}};
const think=u=>({info:1,label:'Hoàn thành',draw(el){el.innerHTML=`<h2>Nghĩ rộng hơn</h2><p class="big en-q" lang="en">${esc(u.g)}</p>${kin(u)?'<p>Con nói to câu trả lời bằng tiếng Anh. Câu này không chấm điểm.</p>':`<p>Viết 2 đến 4 câu tiếng Anh. Câu này không chấm điểm, em có thể đưa bố mẹ hoặc thầy cô xem. Gợi ý mở đầu: <span lang="en">I think … because … / Some people believe … / However, …</span></p>`}${kin(u)?'':`<textarea id="think" rows="6" lang="en" aria-label="Câu trả lời của em">${esc(S.ans[u.p]?.t||'')}</textarea>`}`;
  if(!kin(u))$('#think',el).oninput=e=>{if(PH)return;S.ans[u.p]={t:e.target.value,u:Date.now()};save()}}});

/* ---------- Chạy bài ---------- */
// Bài từ vựng mầm non: giới thiệu 4 từ một lượt, hỏi lại theo thứ tự ngẫu nhiên, rồi ôn xen kẽ từ của các bài trước trong unit
const build=(u,l)=>{if(l<3&&!kin(u)){const W=slice(u,l),q=[card(u,W[0]),card(u,W[1]),en2vi(u,W[0]),listen(u,W[1]),...W.slice(2).map(v=>card(u,v))];W.slice(2).forEach((v,i)=>q.push(i%2?listen(u,v):en2vi(u,v)));return[...q,...(W.length>5?[match(W.slice(0,W.length>>1)),match(W.slice(W.length>>1))]:[match(W.length<4?[...W,...shuf(u.v.filter(v=>!W.includes(v))).slice(0,4-W.length)]:W)]),...shuf(W).slice(0,2).map(v=>gap(u,v)),...shuf(W).slice(0,2).map(v=>vi2en(u,v))]}
  if(l<3){const W=slice(u,l),cu=[0,1,2].slice(0,l).flatMap(k=>slice(u,k)),q=[],C=v=>v[0].includes(' '),G=v=>/^[a-z]{3,8}$/i.test(v[0]);KN=[...cu];
    const de=[en2vi,listen,vi2en],mot=(f,v)=>f(u,v),dao=V=>{const r=Math.random()*3|0;shuf(V).forEach((v,k)=>q.push(mot(de[(k+r)%3],v)))};
    for(let i=0;i<W.length;){const k=W.length-i===5?5:4,c=W.slice(i,i+=k);c.forEach(v=>{KN.push(v);q.push(card(u,v))});dao(c)}
    const M=W.length<4?[...W,...shuf(cu).slice(0,4-W.length)]:W;
    q.push(...(M.length>5?[match(M.slice(0,M.length>>1)),match(M.slice(M.length>>1))]:[match(M)]));
    // Mức 1: thiếu 1 chữ. Mức 2: thiếu 2 chữ, ghép từ ngắn. Mức 3: thiếu 3 chữ, ghép cả từ dài và cụm từ
    const V=l?shuf([...W,...shuf(cu).slice(0,l*3)]):shuf(W),on=[],them=(f,v)=>v&&on.push([f,v]),X_=shuf(V.filter(G)).sort((a,b)=>l===1?a[0].length-b[0].length:l>1?b[0].length-a[0].length:0),Y=shuf(KN.filter(C));
    shuf(V.filter(v=>v[0].replace(/[^a-z]/gi,'').length>l+1)).slice(0,3).forEach(v=>them((u,v)=>thieu(v,l+1),v));
    X_.slice(0,l?3:1).forEach(v=>them((u,v)=>kem(spell(v),v[0]),v));
    them(vi2en,Y[0]);them(en2vi,Y[1]||Y[0]);if(l)Y.slice(2,l+2).forEach(v=>them((u,v)=>cumtu(v),v));
    shuf(l?cu:W).slice(0,l+2).forEach(v=>them(de[Math.random()*3|0],v));
    const o=shuf(on);for(let i=1;i<o.length;i++)if(o[i][1]===o[i-1][1]){const k=o.findIndex((x,n)=>n>i&&x[1]!==o[i-1][1]);if(k>0)[o[i],o[k]]=[o[k],o[i]]}
    o.forEach(([f,v])=>q.push(mot(f,v)));KN=null;return q}
  if(kin(u)&&l===5)return u.o.map(xep);
  if(kin(u)&&l===6)return[...u.pat.map(pat),...shuf(u.o).slice(0,2).map(o=>hasV()?ngheCau(u,o):0).filter(Boolean),...u.f.map(fill),read(u),...u.q.map((q,i)=>quest(u,q,i+1)),think(u)];
  if(l===4){const V=shuf(u.v).sort((a,b)=>(S.w[a[0]]?.b??1)-(S.w[b[0]]?.b??1)),a=V.filter(v=>/^[a-z]{4,10}$/.test(v[0])).slice(0,3);return[...a.map(spell),...V.filter(v=>!a.includes(v)&&(u.p<100||v[0].length<19)).slice(0,6).map(type)]}
  if(l===5)return u.o.map(o=>order(o[0],o[1]));
  return[read(u),...u.q.map((q,i)=>quest(u,q,i+1)),think(u)]};
let R=null;const L=$('#lesson');
const run=(items,fin)=>{hush();R={q:items.map(x=>({x,first:true})),n:items.length,i:0,right:0,graded:items.filter(x=>!x.info).length,wrong:new Set,seen:new Set,fin,t:'go',u:U.find(u=>u.p===cur)};L.style.setProperty('--l',R.u?X.giay(R.u):'#fff3cf');
  L.hidden=false;main.inert=true;$('#top').inert=true;document.body.style.overflow='hidden';
  L.innerHTML=`<div class="bar"><button id="quit" aria-label="Thoát bài học">${A.ic.x}</button><div role="progressbar" aria-label="Tiến độ bài học" aria-valuemin="0" aria-valuemax="100"><i></i></div></div><div class="body"></div><div class="foot"><div><p class="fb" aria-live="polite"></p><button class="btn" id="act"></button></div></div>`;
  $('#quit').onclick=()=>R.i?ask('Thoát bài học? Bài này sẽ phải làm lại từ đầu.',close_):close_();$('#act').onclick=act;step()};
const close_=()=>{hush();cur=0;R=null;L.hidden=true;L.innerHTML='';main.inert=false;$('#top').inert=false;document.body.style.overflow='';route(true)};
const prog=()=>{const p=Math.round(R.i/R.q.length*100);$('.bar i').style.width=p+'%';$('.bar div').setAttribute('aria-valuenow',p)};
const foot=(cls,h,b,dis)=>{$('.foot').className='foot '+cls;$('.fb').innerHTML=h;const a=$('#act');a.textContent=b;a.disabled=!!dis};
const step=()=>{hush();if(R.i>=R.q.length)return end();prog();const {x}=R.q[R.i],b=$('.body'),el=document.createElement('div');el.className='q'+(x.wide?' two':'');b.replaceChildren(el);b.scrollTop=0;
  R.state=x.info?'next':'check';foot('','',x.info?x.label||'Tiếp tục':x.auto?'Nối hết các cặp':'Kiểm tra',!x.info);
  x.draw(el,v=>{if(R?.state==='check')$('#act').disabled=!v},judge);raiL()};
const judge=r=>{const o=R.q[R.i],x=o.x;R.state='next';ding(r.ok);
  if(o.first){if(r.ok)R.right++;if(x.word){if(r.ok){if(!R.seen.has(x.word)||!R.wrong.has(x.word))R.seen.add(x.word)}else R.wrong.add(x.word)}}
  if(!r.ok&&!r.soft)R.q.push({x,first:false});
  foot(r.ok?'ok':'no',`<strong>${r.ok?['Chính xác!','Giỏi lắm!','Đúng rồi!'][Math.random()*3|0]:r.soft?'Xong, nhưng còn nhầm':'Chưa đúng'}</strong>${!r.ok&&r.ans?`Đáp án: <b lang="en">${esc(r.ans)}</b><br>`:''}${r.note&&r.note!==r.ans?esc(r.note):''}`,'Tiếp tục');$('#act').focus({preventScroll:true})};
const act=()=>{if(!R)return;if(R.state==='check'){if(!$('#act').disabled)judge(R.q[R.i].x.check())}else if(R.state==='next'){R.i++;step()}else if(R.state==='done')R.after()};
const end=()=>{const pct=R.graded?R.right/R.graded:1,s=pct>=.9?3:pct>=.7?2:1,xp=10+Math.round(pct*10);$('.bar i').style.width='100%';
  if(!R.thu)S.xp[day()]=(S.xp[day()]||0)+xp;const o=R.fin(s,R);if(!R.thu)save();stats();
  $('.body').innerHTML=`<div class="q end">${A.fox()}${stars(s)}<h2>${o.title}</h2><dl><div><dt>Điểm</dt><dd>${R.thu?'Làm thử':'+'+xp}</dd></div><div><dt>Đúng ngay lần đầu</dt><dd>${R.right}/${R.graded}</dd></div><div><dt>Chuỗi ngày</dt><dd>${streak()}</dd></div></dl>${R.wrong.size?`<p>Từ cần xem lại: <b lang="en">${[...R.wrong].map(esc).join(', ')}</b></p>`:''}${o.next?'<button class="btn ghost" id="map">Về unit</button>':''}</div>`;
  if($('#map'))$('#map').onclick=close_;R.state='done';R.after=o.next||close_;foot('','',o.next?o.label:'Xong');raiL()};
const start=(u,l)=>{cur=u.p;if(window.CLIPS)load(u.p).catch(()=>{});way=kin(u)?'k':'m';try{localStorage.setItem(KEY+'-way',way)}catch(_){}go_(u,l)};
const go_=(u,l)=>{run(build(u,l),(s,r)=>{const thu=r.thu,k=dk(u.p,l);if(!thu){S.done[k]=Math.max(S.done[k]||0,s);
  if(l<3)slice(u,l).forEach(v=>grade(v[0],!r.wrong.has(v[0])));r.wrong.forEach(w=>grade(w,false))}
  if(location.hash!=='#u'+(u.i+1))history.replaceState(null,'','#u'+(u.i+1));
  const m=ls(u)[ls(u).indexOf(l)+1],w=U[u.i+1];if(m!==undefined&&!can(u,m))return{title:'Xong bài '+ten(u,l)};return m?{title:'Xong bài '+ten(u,l),next:()=>start(u,m),label:'Bài tiếp: '+ten(u,m)}:{title:`Xong Unit ${no(u)}: ${esc(u.en)}`,...(w&&kin(w)===kin(u)&&(PH||mo(w))?{next:()=>{location.hash='u'+(w.i+1)},label:'Đến Unit '+no(w)}:{})}});R.thu=PH};
const review=ks=>run(shuf(ks.map((k,i)=>{const{v,u}=DB[k];return[kin(u)?/^[a-z]{3,8}$/i.test(k)?spell:x=>thieu(x,2):type,x=>en2vi(u,x),x=>gap(u,x),x=>listen(u,x)][i%4](v)})),(s,r)=>{ks.forEach(k=>grade(k,!r.wrong.has(k),true));return{title:'Ôn xong '+ks.length+' từ'}});
document.addEventListener('keydown',e=>{if(e.target.matches?.('.v')&&/^(Enter| )$/.test(e.key)){e.preventDefault();e.target.click();return}if(!R||$('#ask').open)return;if(e.key==='Enter'&&!e.isComposing&&!e.target.matches('textarea')&&(e.target===document.body||e.target.matches('.typ,.opt'))){e.preventDefault();act()}else if(/^[1-4]$/.test(e.key)&&!e.target.matches('input,textarea')&&R.state==='check')R.q[R.i].x.key?.(+e.key);else if(e.key==='Escape')$('#quit').click()});
route();
}
