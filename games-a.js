/* Medo Zou — games-a.js */
(function(){
  const U=window.U,SFX=window.SFX;

  // 1) لودو (4 لاعبين)
  MIDO.reg({
    id:"ludo4",name:"لودو (4 لاعبين)",icon:"🎲",desc:"العب مع 4 أصحاب أو بوتات!",tag:"4 لاعبين • أصوات 🔥",
    start(stage,opts){
      const NM=["الأحمر 🔴","الأخضر 🟢","الأصفر 🟡","الأزرق 🔵"],CL=["#ff4757","#2ed573","#f5b942","#00e5ff"];
      const PTH=[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
      const ST=[0,13,26,39],SF=new Set([0,8,13,21,26,34,39,47]);
      const HM=[[[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],[[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],[[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],[[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]]];
      const BS=[[[1.5,1.5],[3.5,1.5],[1.5,3.5],[3.5,3.5]],[[10.5,1.5],[12.5,1.5],[10.5,3.5],[12.5,3.5]],[[10.5,10.5],[12.5,10.5],[10.5,12.5],[12.5,12.5]],[[1.5,10.5],[3.5,10.5],[1.5,12.5],[3.5,12.5]]];
      let hm=4,tk,tn,dc,rl,ov,bt=null;
      U.sel(opts,"الحقيقيين:",[{v:4,t:"4 أصحاب"},{v:3,t:"3 + بوت"},{v:2,t:"2 + 2 بوت"},{v:1,t:"إنت + 3 بوت"}],hm,v=>{hm=+v;rst();});
      U.btn(opts,"🔄 إعادة","",()=>rst());
      const st=U.add(stage,"div","","");st.style.cssText="font-weight:bold;margin-bottom:7px;font-size:15px";
      const cv=U.add(stage,"canvas");cv.width=360;cv.height=360;const ctx=cv.getContext("2d"),CS=24;
      const rb=U.btn(stage,"🎲 ارمي النرد","",()=>roll());rb.style.marginTop="9px";
      const bot=p=>p>=hm;
      const xy=(p,s,i)=>s===-1?BS[p][i]:s<=50?PTH[(ST[p]+s)%52]:HM[p][Math.min(5,s-51)];
      const ok=(p,i,d)=>tk[p][i]!==56&&(tk[p][i]===-1?d===6:tk[p][i]+d<=56);
      function dr(){
        ctx.fillStyle="#f4f6fb";ctx.fillRect(0,0,360,360);
        [[0,0],[9,0],[9,9],[0,9]].forEach(([bx,by],p)=>{ctx.fillStyle=CL[p];ctx.fillRect(bx*CS,by*CS,6*CS,6*CS);ctx.fillStyle="#fff";ctx.fillRect((bx+.8)*CS,(by+.8)*CS,4.4*CS,4.4*CS);});
        PTH.forEach(([x,y],i)=>{ctx.fillStyle=ST.includes(i)?CL[ST.indexOf(i)]:SF.has(i)?"#dfe6f5":"#fff";ctx.fillRect(x*CS,y*CS,CS,CS);ctx.strokeStyle="#cbd5e1";ctx.strokeRect(x*CS,y*CS,CS,CS);if(SF.has(i)&&!ST.includes(i)){ctx.fillStyle="#64748b";ctx.font="12px sans-serif";ctx.textAlign="center";ctx.fillText("★",x*CS+12,y*CS+16);}});
        HM.forEach((a,p)=>a.forEach(([x,y],i)=>{if(i===5)return;ctx.fillStyle=CL[p];ctx.fillRect(x*CS,y*CS,CS,CS);ctx.strokeStyle="#fff";ctx.strokeRect(x*CS,y*CS,CS,CS);}));
        [[6,6,6,9,0],[6,6,9,6,1],[9,6,9,9,2],[6,9,9,9,3]].forEach(([a,b,c,d,p])=>{ctx.fillStyle=CL[p];ctx.beginPath();ctx.moveTo(180,180);ctx.lineTo(a*CS,b*CS);ctx.lineTo(c*CS,d*CS);ctx.closePath();ctx.fill();});
        for(let p=0;p<4;p++)for(let i=0;i<4;i++){const[tx,ty]=xy(p,tk[p][i],i),x=(tx+.5)*CS,y=(ty+.5)*CS,mv=rl&&p===tn&&ok(p,i,dc);ctx.beginPath();ctx.arc(x,y,mv?10:8.5,0,Math.PI*2);ctx.fillStyle=CL[p];ctx.fill();ctx.lineWidth=mv?3:2;ctx.strokeStyle=mv?"#111":"#fff";ctx.stroke();}
      }
      const us=()=>{st.style.color=CL[tn];st.textContent=`دور ${NM[tn]}${dc?" • النرد: "+dc:""}`;rb.disabled=ov||rl||bot(tn);};
      const nxt=()=>{tn=(tn+1)%4;rl=false;dc=0;us();dr();if(bot(tn)&&!ov)bt=setTimeout(roll,520);};
      function mv(i){
        if(!rl||ov||!ok(tn,i,dc))return;
        let s=tk[tn][i];s=s===-1?0:s+dc;tk[tn][i]=s;SFX.move();
        if(s>=0&&s<=50){const gp=(ST[tn]+s)%52;if(!SF.has(gp))for(let o=0;o<4;o++)if(o!==tn)for(let j=0;j<4;j++){const os=tk[o][j];if(os>=0&&os<=50&&(ST[o]+os)%52===gp){tk[o][j]=-1;SFX.hit();MIDO.toast(`💥 ${NM[tn]} أكل ${NM[o]}!`);}}}
        dr();
        if(tk[tn].every(v=>v===56)){ov=true;us();if(!bot(tn))MIDO.win(`ملك اللودو! ${NM[tn]} كسب! 👑`);else MIDO.loss();return;}
        if(dc===6){rl=false;dc=0;us();if(bot(tn))bt=setTimeout(roll,480);else MIDO.toast("🔥 6! العب تاني!");}else nxt();
      }
      function roll(){
        if(ov||rl)return;SFX.dice();dc=1+Math.floor(Math.random()*6);rl=true;
        const m=[0,1,2,3].filter(i=>ok(tn,i,dc));us();dr();
        if(!m.length){MIDO.toast(`${NM[tn]} جاب ${dc}`);bt=setTimeout(nxt,600);return;}
        if(bot(tn)||m.length===1)bt=setTimeout(()=>mv(m[Math.floor(Math.random()*(bot(tn)?m.length:1))]),420);
        else st.textContent=`${NM[tn]} • النرد ${dc} — اختار قطعة!`;
      }
      cv.onpointerdown=e=>{if(!rl||bot(tn)||ov)return;const r=cv.getBoundingClientRect(),mx=((e.clientX-r.left)/r.width)*360,my=((e.clientY-r.top)/r.height)*360;for(let i=0;i<4;i++)if(ok(tn,i,dc)){const[tx,ty]=xy(tn,tk[tn][i],i);if(Math.hypot(mx-(tx+.5)*CS,my-(ty+.5)*CS)<18)return mv(i);}};
      function rst(){clearTimeout(bt);tk=[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];tn=0;dc=0;rl=false;ov=false;us();dr();}
      rst();MIDO.cleanup(()=>clearTimeout(bt));
    }
  });

  // 2) افصل الألوان ∞
  MIDO.reg({
    id:"colorsort",name:"افصل الألوان",icon:"🧪",desc:"افصل كل لون في أنبوبة • لانهائي ∞",tag:"مستويات ∞ • ذكاء",
    start(stage,opts){
      const PAL=["#ff4757","#00e5ff","#f5b942","#2ed573","#a55eea","#ff7f50","#ff6b81","#1e90ff"];
      let lvl=MIDO.load("cs_lvl",1),tb=[],sl=-1,hs=[];
      const info=U.add(stage,"div","muted",""),wr=U.add(stage,"div");wr.style.cssText="display:flex;flex-wrap:wrap;gap:11px;justify-content:center;padding:12px 4px";
      U.btn(opts,"↩️ تراجع","btn-secondary",()=>{if(hs.length){tb=JSON.parse(hs.pop());sl=-1;SFX.move();dr();}});
      U.btn(opts,"➕ أنبوبة","btn-secondary",()=>{if(tb.length<12){tb.push([]);dr();}});
      U.btn(opts,"🔄 إعادة","",()=>bld(lvl));
      const sol=()=>tb.every(t=>!t.length||(t.length===4&&t.every(c=>c===t[0])));
      function bld(n){lvl=n;sl=-1;hs=[];const nc=Math.min(PAL.length,3+Math.floor((n-1)/2)),all=[];for(let c=0;c<nc;c++)for(let k=0;k<4;k++)all.push(PAL[c]);all.sort(()=>Math.random()-.5);tb=Array.from({length:nc},(_,i)=>all.slice(i*4,i*4+4));tb.push([]);if(nc>=5)tb.push([]);dr();}
      function pour(a,b){if(a===b||!tb[a].length||tb[b].length>=4)return 0;const c=tb[a][tb[a].length-1];if(tb[b].length&&tb[b][tb[b].length-1]!==c)return 0;hs.push(JSON.stringify(tb));while(tb[a].length&&tb[a][tb[a].length-1]===c&&tb[b].length<4)tb[b].push(tb[a].pop());SFX.coin();return 1;}
      function dr(){info.innerHTML=`المستوى <strong>${lvl} ∞</strong>`;wr.innerHTML="";tb.forEach((t,i)=>{const bx=U.add(wr,"div");bx.style.cssText=`width:42px;height:126px;border:3px solid ${sl===i?"#f5b942":"rgba(255,255,255,.35)"};border-top:none;border-radius:0 0 21px 21px;display:flex;flex-direction:column-reverse;padding:3px;gap:2px;cursor:pointer;transform:${sl===i?"translateY(-9px)":"none"}`;t.forEach(c=>{U.add(bx,"div").style.cssText=`height:26px;border-radius:5px;background:${c}`;});bx.onclick=()=>{if(sl===-1){if(t.length){sl=i;SFX.click();dr();}}else if(sl===i){sl=-1;dr();}else{if(!pour(sl,i))SFX.hit();sl=-1;dr();if(sol()){lvl++;MIDO.save("cs_lvl",lvl);MIDO.win(`عديت لمستوى ${lvl} ∞! 🎉`);bld(lvl);}}};});}
      bld(lvl);
    }
  });

  // 3) من سيربح المليون
  MIDO.reg({
    id:"million",name:"من سيربح المليون",icon:"💰",desc:"12 سؤال للوصول للمليون!",tag:"مسابقة فخمة 🔥",
    start(stage,opts){
      const PR=["100","200","500","1,000","2,000","5,000","10,000","25,000","50,000","125,000","500,000","1,000,000"];
      let qs=[],ix=0,u5=0,ua=0,us=0,lk=0;
      const top=U.add(stage,"div","muted",""),qb=U.add(stage,"div"),ob=U.add(stage,"div");
      qb.style.cssText="font-size:18px;font-weight:bold;background:linear-gradient(135deg,#0f2050,#182f70);border:2px solid var(--ac);border-radius:14px;padding:15px;margin:10px 0";
      ob.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:9px";
      const b5=U.btn(opts,"50:50","btn-secondary",()=>{if(u5||lk)return;u5=1;b5.disabled=true;let h=0;ob.querySelectorAll("button").forEach((b,i)=>{if(i!==qs[ix].a&&h<2){b.style.visibility="hidden";h++;}});});
      const ba=U.btn(opts,"👥 الجمهور","btn-secondary",()=>{if(ua||lk)return;ua=1;ba.disabled=true;const q=qs[ix];MIDO.toast(`👥 الجمهور مع: (${q.o[q.a]}) بنسبة ${60+Math.floor(Math.random()*25)}%`);});
      const bs=U.btn(opts,"⏭️ تغيير","btn-secondary",()=>{if(us||lk)return;us=1;bs.disabled=true;const ex=(window.MIDO_CONTENT.million||[]).find(x=>!qs.includes(x));if(ex){qs[ix]=ex;ren();}});
      U.btn(opts,"🔄 إعادة","",()=>rst());
      function ren(){lk=0;const q=qs[ix];top.innerHTML=`سؤال <strong>${ix+1}/12</strong> • <strong style="color:var(--ac)">${PR[ix]} جنيه 💰</strong>`;qb.textContent=q.q;ob.innerHTML="";q.o.forEach((tx,i)=>{const bt=U.add(ob,"button","btn btn-secondary",`${"أبجد"[i]}) ${tx}`);bt.style.cssText="padding:11px;border:1px solid var(--ac2)";bt.onclick=()=>{if(lk)return;lk=1;if(i===q.a){bt.style.background="var(--ok)";bt.style.color="#081810";SFX.coin();setTimeout(()=>{if(++ix>=12){MIDO.win("مليونير! كسبت 1,000,000 جنيه 🏆💰");rst();}else ren();},650);}else{bt.style.background="var(--er)";ob.querySelectorAll("button")[q.a].style.background="var(--ok)";setTimeout(()=>{MIDO.loss();rst();},850);}};});}
      function rst(){const all=[...(window.MIDO_CONTENT.million||[])];if(!all.length){qb.textContent="ارفع data.js";return;}qs=all.sort(()=>Math.random()-.5).slice(0,12);ix=0;u5=ua=us=0;b5.disabled=ba.disabled=bs.disabled=false;ren();}
      rst();
    }
  });

  // 4) المتاهة ∞
  MIDO.reg({
    id:"maze_inf",name:"المتاهة",icon:"🌀",desc:"اوصل للكنز الذهبي • لانهائي ∞",tag:"مستويات ∞",
    start(stage,opts){
      let lvl=MIDO.load("mz_lvl",1),sz=9,gr=[],px=1,py=1,gx=7,gy=7;
      const info=U.add(stage,"div","muted",""),cv=U.add(stage,"canvas");cv.width=330;cv.height=330;const ctx=cv.getContext("2d");
      U.btn(opts,"🔄 إعادة","",()=>gen(lvl));
      function gen(n){lvl=n;sz=Math.min(29,7+Math.floor((n-1)/2)*2);let s=n*971+17;const rnd=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};gr=Array.from({length:sz},()=>Array(sz).fill(1));const st=[[1,1]];gr[1][1]=0;const D=[[0,-2],[2,0],[0,2],[-2,0]];while(st.length){const[cx,cy]=st[st.length-1],ch=D.map(([dx,dy])=>[cx+dx,cy+dy,dx,dy]).filter(([nx,ny])=>nx>0&&ny>0&&nx<sz-1&&ny<sz-1&&gr[ny][nx]===1);if(!ch.length){st.pop();continue;}const[nx,ny,dx,dy]=ch[Math.floor(rnd()*ch.length)];gr[cy+dy/2][cx+dx/2]=0;gr[ny][nx]=0;st.push([nx,ny]);}px=1;py=1;gx=sz-2;gy=sz-2;gr[gy][gx]=0;info.textContent=`مستوى ${lvl} ∞ (${sz}×${sz})`;dr();}
      function dr(){const c=330/sz;ctx.fillStyle="#080d18";ctx.fillRect(0,0,330,330);ctx.fillStyle="#223055";for(let y=0;y<sz;y++)for(let x=0;x<sz;x++)if(gr[y][x])ctx.fillRect(x*c,y*c,c,c);ctx.fillStyle="#f5b942";ctx.beginPath();ctx.arc(gx*c+c/2,gy*c+c/2,c*.36,0,Math.PI*2);ctx.fill();ctx.fillStyle="#00e5ff";ctx.beginPath();ctx.arc(px*c+c/2,py*c+c/2,c*.36,0,Math.PI*2);ctx.fill();}
      const mv=d=>{let nx=px,ny=py;if(d==="up")ny--;if(d==="down")ny++;if(d==="left")nx--;if(d==="right")nx++;if(gr[ny]&&gr[ny][nx]===0){px=nx;py=ny;SFX.move();dr();if(px===gx&&py===gy){lvl++;MIDO.save("mz_lvl",lvl);MIDO.win(`عديت لمستوى ${lvl} ∞ 🎉`);gen(lvl);}}};
      const ok=e=>{const m={ArrowUp:"up",w:"up",ArrowDown:"down",s:"down",ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right"};if(m[e.key]){e.preventDefault();mv(m[e.key]);}};
      document.addEventListener("keydown",ok);U.pad(stage,mv);gen(lvl);MIDO.cleanup(()=>document.removeEventListener("keydown",ok));
    }
  });

  // 5) إكس أو
  MIDO.reg({
    id:"xo",name:"إكس أو (XO)",icon:"❌",desc:"ضد صاحبك أو الذكاء",tag:"2 لاعب / AI",
    start(stage,opts){
      let mode="ai",diff="hard",b=Array(9).fill(""),t="X",ov=false;
      const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      U.sel(opts,"اللعب:",[{v:"ai",t:"الذكاء 🤖"},{v:"p",t:"صاحبك 👥"}],mode,v=>{mode=v;rst();});
      U.sel(opts,"الصعوبة:",[{v:"easy",t:"سهل"},{v:"med",t:"متوسط"},{v:"hard",t:"صعب"}],diff,v=>{diff=v;rst();});
      U.btn(opts,"🔄 إعادة","",()=>rst());
      const st=U.add(stage,"div","","");st.style.cssText="font-weight:bold;color:var(--ac);margin-bottom:9px";
      const g=U.add(stage,"div");g.style.cssText="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:270px;margin:0 auto";
      const wf=a=>{for(const l of L)if(a[l[0]]&&a[l[0]]===a[l[1]]&&a[l[0]]===a[l[2]])return{w:a[l[0]],l};return a.every(Boolean)?{w:"d",l:[]}:null;};
      const mm=(a,d,mx)=>{const r=wf(a);if(r)return r.w==="O"?10-d:r.w==="X"?d-10:0;let bs=mx?-99:99;for(let i=0;i<9;i++)if(!a[i]){a[i]=mx?"O":"X";bs=mx?Math.max(bs,mm(a,d+1,false)):Math.min(bs,mm(a,d+1,true));a[i]="";}return bs;};
      const ai=()=>{const e=b.map((v,i)=>v?null:i).filter(v=>v!==null);if(diff==="easy"||(diff==="med"&&Math.random()<.45))return e[Math.floor(Math.random()*e.length)];let bs=-99,mv=e[0];for(const i of e){b[i]="O";const s=mm(b,0,false);b[i]="";if(s>bs){bs=s;mv=i;}}return mv;};
      const dr=(wl=[])=>{g.innerHTML="";b.forEach((v,i)=>{const c=U.add(g,"div","",v);c.style.cssText=`aspect-ratio:1/1;border-radius:12px;font-size:38px;font-weight:bold;display:flex;align-items:center;justify-content:center;cursor:pointer;background:${wl.includes(i)?"rgba(46,213,115,.28)":"#131b30"};color:${v==="O"?"#00e5ff":"#f5b942"}`;c.onclick=()=>play(i);});};
      const fin=r=>{ov=true;dr(r.l);if(r.w==="d")MIDO.toast("🤝 تعادل!");else if(r.w==="X")MIDO.win("كسبت (X)! 🎉");else if(mode==="ai")MIDO.loss();else MIDO.win("اللاعب التاني (O) كسب! 🎉");};
      function play(i){if(ov||b[i])return;b[i]=t;SFX.move();let r=wf(b);if(r)return fin(r);t=t==="X"?"O":"X";dr();if(mode==="ai"&&t==="O")setTimeout(()=>{if(ov)return;b[ai()]="O";SFX.move();r=wf(b);if(r)return fin(r);t="X";dr();},260);}
      function rst(){b=Array(9).fill("");t="X";ov=false;st.textContent="دور X";dr();}rst();
    }
  });
})();
