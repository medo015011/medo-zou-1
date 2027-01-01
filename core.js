/* Medo Zou — core.js */
window.MIDO_GAMES=[];
window.MIDO_CONTENT={riddles:[],jokes:[],quotes:[],million:[]};
const SK="medo_zou_v4",OK="memedo0015"; // عند النشر يُنقل التحقق لـ Firebase Auth
let lastSub=0,isOwner=false,cln=null,lh=0,lt=null,sndOn=true,ax=null,rDiff="all";

function tn(f,d,tp="sine",v=.08,dl=0){
  if(!sndOn)return;
  try{
    if(!ax)ax=new(window.AudioContext||window.webkitAudioContext)();
    if(ax.state==="suspended")ax.resume();
    const o=ax.createOscillator(),g=ax.createGain();
    o.type=tp;o.frequency.value=f;
    g.gain.setValueAtTime(v,ax.currentTime+dl);
    g.gain.exponentialRampToValueAtTime(.001,ax.currentTime+dl+d);
    o.connect(g);g.connect(ax.destination);
    o.start(ax.currentTime+dl);o.stop(ax.currentTime+dl+d);
  }catch(_){}
}
window.SFX={
  click:()=>tn(520,.05,"triangle",.06),
  move:()=>tn(310,.06,"sine",.05),
  jump:()=>{tn(280,.08,"sine",.07);tn(460,.09,"sine",.06,.05);},
  hit:()=>tn(180,.07,"square",.05),
  coin:()=>{tn(720,.06,"sine",.06);tn(980,.1,"sine",.06,.06);},
  dice:()=>{for(let i=0;i<4;i++)tn(220+Math.random()*250,.04,"triangle",.06,i*.05);},
  shoot:()=>tn(150,.08,"sawtooth",.05),
  win:()=>[523,659,784,1046].forEach((f,i)=>tn(f,.18,"triangle",.09,i*.09)),
  loss:()=>[320,250,180].forEach((f,i)=>tn(f,.2,"sawtooth",.06,i*.11))
};
function toggleSound(){sndOn=!sndOn;document.getElementById("snd-toggle").textContent=sndOn?"🔊":"🔇";if(sndOn)SFX.click();}
function handleGoogleSignIn(){SFX.click();showToast("لتفعيل دخول جوجل الحقيقي، اربط المشروع بـ Firebase Auth (مجاني) بعد رفع الموقع على Netlify/Vercel.");}

const ns=()=>new Date().toLocaleString("ar-EG");
const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
const bad=t=>/(<script|javascript:|onerror=|onload=|drop\s+table|union\s+select|<iframe|eval\(|document\.cookie)/i.test(t);
const nrm=s=>String(s||"").trim().toLowerCase().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ال/g,"").replace(/\s+/g,"");

function defS(){return{visitors:0,banner:"أهلاً بيك في Medo Zou! مستويات لانهائية ∞ + أصوات 🔥",rLvl:{all:0,easy:0,med:0,hard:0},wins:0,losses:0,gd:{},cq:[],pq:[],cmp:[],sec:[],aiN:""};}
function loadS(){
  try{
    const r=localStorage.getItem(SK);if(!r)return defS();
    const p=JSON.parse(r),d=defS();
    for(const k in d)if(p[k]==null)p[k]=d[k];
    if(typeof p.rLvl!=="object")p.rLvl=d.rLvl;
    return p;
  }catch(_){const f=defS();f.sec.unshift({time:ns(),type:"بوت التصليح",detail:"إصلاح ملف الحفظ التالف 🛠️"});return f;}
}
let S=loadS();S.visitors++;
function saveS(){try{localStorage.setItem(SK,JSON.stringify(S));}catch(_){S.sec=S.sec.slice(0,6);}}
saveS();

function logSec(tp,dt){S.sec.unshift({time:ns(),type:String(tp),detail:String(dt)});if(S.sec.length>40)S.sec.pop();saveS();if(isOwner)renderOwnerPanel();}
window.addEventListener("error",e=>logSec("بوت التصليح",e.message||"خطأ"));
document.addEventListener("contextmenu",e=>{e.preventDefault();logSec("حماية","منع كليك يمين");});
document.addEventListener("keydown",e=>{
  if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==="m"){e.preventDefault();openSecretModal();return;}
  if(e.key==="F12"||(e.ctrlKey&&["u","s"].includes(e.key.toLowerCase()))){e.preventDefault();logSec("حماية","منع "+e.key);}
});

function showToast(m){const t=document.getElementById("toast");t.textContent=m;t.style.display="block";clearTimeout(t._t);t._t=setTimeout(()=>t.style.display="none",2800);}
function showWin(m){SFX.win();document.getElementById("fb-emoji").textContent="🎉🏆🥳🔥";const x=document.getElementById("fb-text");x.style.color="var(--ok)";x.textContent=m||"ألف مبروك كسبت! 🎉";document.getElementById("feedback-overlay").classList.add("show");}
function showLoss(){SFX.loss();document.getElementById("fb-emoji").textContent="😢💔😔";const x=document.getElementById("fb-text");x.style.color="var(--er)";x.textContent="ميدو بيقولك حاول تاني يمكن تكسب";document.getElementById("feedback-overlay").classList.add("show");}
function closeFeedback(){SFX.click();document.getElementById("feedback-overlay").classList.remove("show");}

window.MIDO={
  sfx:window.SFX,
  win(m){S.wins++;saveS();updHome();showWin(m);},
  loss(){S.losses++;saveS();updHome();showLoss();},
  toast:showToast,
  save(k,v){S.gd[k]=v;saveS();},
  load(k,fb){return S.gd[k]===undefined?fb:S.gd[k];},
  cleanup(fn){cln=fn;},
  reg(g){if(!window.MIDO_GAMES.some(x=>x.id===g.id))window.MIDO_GAMES.push(g);}
};
window.U={
  add(p,t,c,h){const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;p.appendChild(e);return e;},
  btn(p,tx,c,fn){const b=this.add(p,"button","btn "+(c||""),tx);b.onclick=()=>{SFX.click();fn();};return b;},
  sel(p,lb,op,v,fn){
    const w=this.add(p,"div");w.style.cssText="display:flex;align-items:center;gap:5px;font-size:13px";
    this.add(w,"span","muted",lb);
    const s=document.createElement("select");s.style.cssText="width:auto;margin:0;padding:5px 8px";
    op.forEach(o=>{const e=document.createElement("option");e.value=o.v;e.textContent=o.t;if(String(o.v)===String(v))e.selected=true;s.appendChild(e);});
    s.onchange=()=>{SFX.click();fn(s.value);};w.appendChild(s);return s;
  },
  pad(st,fn){
    const p=this.add(st,"div");p.style.cssText="display:grid;grid-template-columns:repeat(3,52px);gap:6px;justify-content:center;margin-top:8px";
    [null,["⬆️","up"],null,["⬅️","left"],["⬇️","down"],["➡️","right"]].forEach(c=>{
      if(!c)return this.add(p,"div");
      const b=this.add(p,"button","btn btn-secondary",c[0]);b.style.cssText="padding:9px 0;font-size:18px";
      b.onclick=()=>fn(c[1]);b.ontouchstart=e=>{e.preventDefault();fn(c[1]);};
    });
  }
};

function openTab(n,b){
  if(n==="owner"&&!isOwner)return;
  SFX.click();
  document.querySelectorAll(".section").forEach(x=>x.classList.remove("active"));
  document.getElementById("tab-"+n).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(x=>x.classList.remove("active"));
  if(b)b.classList.add("active");
  if(n==="owner")renderOwnerPanel();
  if(n==="home")updHome();
  if(n==="games")renderGames();
}
function updHome(){
  const rt=(window.MIDO_CONTENT.riddles||[]).length;
  document.getElementById("banner-text").textContent=S.banner;
  document.getElementById("home-games-count").textContent=window.MIDO_GAMES.length;
  document.getElementById("home-riddle-lvl").textContent=(S.rLvl.all||0)+1;
  document.getElementById("home-riddle-total").textContent=rt;
  document.getElementById("home-wins").textContent=S.wins;
  document.getElementById("home-losses").textContent=S.losses;
  document.getElementById("home-quotes-count").textContent=(window.MIDO_CONTENT.quotes||[]).length+S.cq.length;
}
function renderGames(){
  const g=document.getElementById("games-grid");
  g.innerHTML=window.MIDO_GAMES.length?window.MIDO_GAMES.map(x=>`<div class="game-card" onclick="launchGame('${esc(x.id)}')"><div class="game-icon">${esc(x.icon)}</div><div class="game-title">${esc(x.name)}</div><div class="muted" style="font-size:12px">${esc(x.desc)}</div><span class="tag">${esc(x.tag)}</span></div>`).join(""):`<p class="muted">ارفع ملفات الألعاب (games-a, games-b, games-c).</p>`;
}
function launchGame(id){
  const g=window.MIDO_GAMES.find(x=>x.id===id);if(!g)return;
  SFX.click();if(cln){try{cln();}catch(_){}cln=null;}
  document.getElementById("games-list-card").style.display="none";
  document.getElementById("game-arena-wrap").classList.add("show");
  document.getElementById("active-game-title").textContent=g.icon+" "+g.name;
  const o=document.getElementById("active-game-options"),s=document.getElementById("game-stage");
  o.innerHTML="";s.innerHTML="";
  try{g.start(s,o);}catch(e){logSec("بوت التصليح",g.name+": "+e.message);}
}
function closeGameArena(){SFX.click();if(cln){try{cln();}catch(_){}cln=null;}document.getElementById("game-arena-wrap").classList.remove("show");document.getElementById("games-list-card").style.display="block";}

/* الألغاز: اختيارات + كتابة + صعوبة + بحث */
function filteredRiddles(){
  const all=window.MIDO_CONTENT.riddles||[];
  return rDiff==="all"?all:all.filter(x=>x.d===rDiff);
}
function changeRiddleDiff(){rDiff=document.getElementById("riddle-diff").value;renderRiddle();}
function renderRiddleSearch(){
  const q=(document.getElementById("riddle-search").value||"").trim(),box=document.getElementById("riddle-search-results");
  if(!q){box.innerHTML="";return;}
  const hits=(window.MIDO_CONTENT.riddles||[]).filter(x=>x.q.includes(q)||x.h.includes(q)).slice(0,6);
  box.innerHTML=hits.length?hits.map(x=>`<div class="log-item">${esc(x.q)}<br><small class="muted">💡 ${esc(x.h)} • الإجابة: ${esc(x.a[0])}</small></div>`).join(""):`<p class="muted">مفيش لغز مطابق للبحث.</p>`;
}
function renderRiddle(){
  const l=filteredRiddles(),t=l.length;
  document.getElementById("riddle-total").textContent=t;
  document.getElementById("riddle-total-h").textContent=(window.MIDO_CONTENT.riddles||[]).length;
  if(!t){document.getElementById("riddle-box").textContent="ارفع ملف data.js";return;}
  const cur=S.rLvl[rDiff]||0,idx=cur%t,r=l[idx];
  const pct=Math.round((idx/t)*100);
  document.getElementById("riddle-num").textContent=cur+1;
  document.getElementById("riddle-progress").style.width=pct+"%";
  document.getElementById("riddle-progress-txt").textContent=pct+"%";
  document.getElementById("riddle-box").textContent=r.q;
  const ch=document.getElementById("riddle-choices"),tw=document.getElementById("riddle-text-wrap");
  if(r.mode==="mc"&&r.c&&r.c.length){
    tw.style.display="none";
    ch.innerHTML="";
    r.c.forEach(opt=>{
      const b=document.createElement("button");b.className="btn btn-secondary";b.textContent=opt;
      b.onclick=()=>answerRiddle(opt);ch.appendChild(b);
    });
  }else{
    ch.innerHTML="";tw.style.display="block";document.getElementById("riddle-answer").value="";
  }
}
function answerRiddle(val){
  const l=filteredRiddles();if(!l.length)return;
  const r=l[(S.rLvl[rDiff]||0)%l.length];
  if(r.a.map(nrm).includes(nrm(val))){S.rLvl[rDiff]=(S.rLvl[rDiff]||0)+1;S.wins++;saveS();updHome();renderRiddle();showWin("إجابة صح يا عبقري! 🎉");}
  else{S.losses++;saveS();showLoss();}
}
function checkRiddleText(){const v=document.getElementById("riddle-answer").value;if(!v.trim())return showToast("اكتب الإجابة!");answerRiddle(v);}
function showRiddleHint(){const l=filteredRiddles();if(l.length)showToast("💡 "+l[(S.rLvl[rDiff]||0)%l.length].h);}
function skipRiddle(){S.rLvl[rDiff]=(S.rLvl[rDiff]||0)+1;saveS();updHome();renderRiddle();SFX.move();}
function resetRiddles(){S.rLvl[rDiff]=0;saveS();updHome();renderRiddle();showToast("تمت الإعادة.");}

/* النكت + إعادة الخلط + بحث */
function shuffleJokesNow(){
  const j=window.MIDO_CONTENT.jokes||[];
  for(let i=j.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[j[i],j[k]]=[j[k],j[i]];}
  SFX.dice();renderJokes();showToast("🔀 تم تغيير ترتيب النكت!");
}
function renderJokes(){
  const j=window.MIDO_CONTENT.jokes||[],q=(document.getElementById("jokes-search").value||"").trim();
  const f=q?j.filter(x=>x.includes(q)):j;
  document.getElementById("jokes-count-h").textContent=j.length;
  document.getElementById("jokes-list").innerHTML=f.map((x,i)=>`<div class="joke-item"><strong>#${i+1}</strong> ${esc(x)}</div>`).join("")||`<p class="muted">مفيش نكت مطابقة.</p>`;
}
function renderQuotes(){
  const a=[...S.cq,...(window.MIDO_CONTENT.quotes||[])];
  document.getElementById("quotes-count-h").textContent=a.length;
  document.getElementById("quotes-list").innerHTML=a.map((x,i)=>`<div class="quote-item"><strong>${i+1}.</strong> “${esc(x.text)}”<br><small class="muted">— ${esc(x.author)}</small></div>`).join("");
}

function canSend(){const n=Date.now();if(n-lastSub<3000){logSec("سبام","إرسال متكرر");showToast("استنى ثواني");return false;}lastSub=n;return true;}
function submitQuoteSuggestion(){
  const a=document.getElementById("quote-author").value.trim()||"زائر",t=document.getElementById("quote-input").value.trim();
  if(!t||!canSend())return;if(bad(a)||bad(t)){logSec("XSS","مقولة محظورة");return;}
  S.pq.unshift({id:Date.now(),author:a,text:t,time:ns()});saveS();
  document.getElementById("quote-author").value="";document.getElementById("quote-input").value="";showToast("✅ وصلت لميدو!");
}
function submitComplaint(){
  const n=document.getElementById("comp-name").value.trim()||"زائر",ty=document.getElementById("comp-type").value,m=document.getElementById("comp-msg").value.trim();
  if(!m||!canSend())return;if(bad(n)||bad(m)){logSec("XSS","شكوى محظورة");return;}
  S.cmp.unshift({id:Date.now(),name:n,type:ty,msg:m,time:ns()});saveS();
  document.getElementById("comp-name").value="";document.getElementById("comp-msg").value="";showToast("📨 وصلت لميدو!");
}

/* ميدو AI مصري */
function addMsg(t,w){const b=document.getElementById("ai-chat-box"),d=document.createElement("div");d.className="msg "+w;d.textContent=t;b.appendChild(d);b.scrollTop=b.scrollHeight;}
function aiReply(q){
  const t=q.trim(),p=a=>a[Math.floor(Math.random()*a.length)],nm=S.aiN?" يا "+S.aiN:" يا صاحبي";
  const mn=t.match(/اسمي\s+([^\s،,.]+)/);if(mn){S.aiN=mn[1];saveS();return`منور يا ${S.aiN}! 👑 حفظت اسمك خلاص.`;}
  if(/^[\d\s+\-*/().×÷]+$/.test(t)&&/[+\-*/×÷]/.test(t)){try{const v=Function("return("+t.replace(/×/g,"*").replace(/÷/g,"/").replace(/[^0-9+\-*/().]/g,"")+")")();if(isFinite(v))return`الناتج${nm} = ${v} 🤓`;}catch(_){}}
  if(/نكت/.test(t)){const j=window.MIDO_CONTENT.jokes;return j.length?"خد دي 😂:\n"+p(j):"ارفع data.js";}
  if(/لغز|فزور/.test(t)){const r=window.MIDO_CONTENT.riddles;if(r.length){const x=p(r);return`لغز 🧠:\n${x.q}\n(تلميح: ${x.h})`;}return"ارفع data.js";}
  if(/مقول|حماس|فخم/.test(t)){const q2=window.MIDO_CONTENT.quotes;return q2.length?"🔥 “"+p(q2).text+"”":"ارفع data.js";}
  if(/لعب|رشح/.test(t))return window.MIDO_GAMES.length?`جرب **${p(window.MIDO_GAMES).name}** دلوقتي${nm} 🎮🔥`:"ارفع ملفات الألعاب!";
  if(/ازيك|اهلا|سلام|هاي|صباح|مساء/.test(t))return p([`أهلاً${nm}! منور Medo Zou 🔥`,`تمام الحمد لله${nm}! تحب نكتة ولا لغز ولا لعبة؟`]);
  if(/زهقان|ملل|حزين/.test(t))return`ليه بس${nm}؟ جرب لودو مع صحابك أو قولي نكتة أفرفشك!`;
  if(/ساعة|وقت/.test(t))return"الساعة: "+new Date().toLocaleTimeString("ar-EG");
  if(/شكرا|تسلم/.test(t))return`العفو${nm} 🤝`;
  return`تحت أمرك${nm}! قولي: "نكتة"، "لغز"، "مقولة فخمة"، "رشحلي لعبة"، أو احسبلي مسألة!`;
}
function sendAIChat(){const i=document.getElementById("ai-input"),q=i.value.trim();if(!q)return;if(bad(q)){i.value="";return;}addMsg(q,"me");i.value="";SFX.move();setTimeout(()=>{addMsg(aiReply(q),"ai");SFX.click();},300);}
function quickAI(t){document.getElementById("ai-input").value=t;sendAIChat();}

/* لوحة المالك */
document.getElementById("site-logo").addEventListener("click",()=>{lh++;clearTimeout(lt);lt=setTimeout(()=>lh=0,1600);if(lh>=5){lh=0;openSecretModal();}});
function openSecretModal(){document.getElementById("secret-code-input").value="";document.getElementById("secret-modal").classList.add("show");}
function hideSecretModal(){document.getElementById("secret-code-input").value="";document.getElementById("secret-modal").classList.remove("show");}
function verifySecretCode(){const c=document.getElementById("secret-code-input").value.trim();hideSecretModal();if(c===OK){isOwner=true;const b=document.getElementById("owner-nav-btn");b.style.display="inline-block";openTab("owner",b);SFX.win();}else if(c)logSec("دخول فاشل","كود مالك خطأ");}
function logoutOwner(){isOwner=false;document.getElementById("owner-nav-btn").style.display="none";openTab("home",document.querySelector(".nav-btn"));}
function renderOwnerPanel(){
  document.getElementById("owner-visitors").textContent=S.visitors;
  document.getElementById("owner-online").textContent=1;
  document.getElementById("owner-comp-count").textContent=S.cmp.length;
  document.getElementById("owner-sec-count").textContent=S.sec.length;
  document.getElementById("owner-banner-input").value=S.banner;
  document.getElementById("owner-complaints-list").innerHTML=S.cmp.map(c=>`<div class="log-item"><strong>[${esc(c.type)}]</strong> ${esc(c.name)}<br>${esc(c.msg)}<div class="btn-row"><button class="btn btn-danger" onclick="delComp(${c.id})">حذف</button></div></div>`).join("")||`<p class="muted">لا توجد شكاوي.</p>`;
  document.getElementById("owner-pending-quotes").innerHTML=S.pq.map(q=>`<div class="log-item">“${esc(q.text)}”<br><small class="muted">— ${esc(q.author)}</small><div class="btn-row"><button class="btn btn-success" onclick="appQ(${q.id})">قبول</button><button class="btn btn-danger" onclick="rejQ(${q.id})">رفض</button></div></div>`).join("")||`<p class="muted">لا توجد اقتراحات.</p>`;
  document.getElementById("owner-security-logs").innerHTML=S.sec.map(l=>`<div class="log-item alert"><strong>🛡️ ${esc(l.type)}</strong> ${esc(l.time)}<br>${esc(l.detail)}</div>`).join("")||`<p class="muted">تمام 🟢</p>`;
}
function updateBanner(){const v=document.getElementById("owner-banner-input").value.trim();if(v){S.banner=v;saveS();updHome();showToast("تم ✅");}}
function delComp(id){S.cmp=S.cmp.filter(x=>x.id!==id);saveS();renderOwnerPanel();}
function appQ(id){const f=S.pq.find(x=>x.id===id);if(!f)return;S.cq.unshift({text:f.text,author:f.author});S.pq=S.pq.filter(x=>x.id!==id);saveS();renderQuotes();updHome();renderOwnerPanel();}
function rejQ(id){S.pq=S.pq.filter(x=>x.id!==id);saveS();renderOwnerPanel();}
function clearSecLogs(){S.sec=[];saveS();renderOwnerPanel();}

document.getElementById("ai-input").addEventListener("keydown",e=>{if(e.key==="Enter")sendAIChat();});
document.getElementById("riddle-answer").addEventListener("keydown",e=>{if(e.key==="Enter")checkRiddleText();});
window.bootMedoZou=function(){updHome();renderGames();renderRiddle();renderJokes();renderQuotes();addMsg("أهلاً بيك في Medo Zou! أنا ميدو AI 🤖 اتكلم معايا بالمصري!","ai");};
