/* Medo Zou — games-c.js */
(function(){
  const U=window.U,SFX=window.SFX;

  // 1) عربيات سباق ∞
  MIDO.reg({
    id:"race_inf",name:"عربيات سباق",icon:"🏎️",desc:"تفادى الزحمة • لانهائي ∞",tag:"مستويات ∞",
    start(stage,opts){
      let lvl=MIDO.load("rc_l",1),raf=null,ln=1,tr=[],ds=0,gl=800,dash=0,tk=0;
      const lanes=[62,160,258],info=U.add(stage,"div","muted",""),cv=U.add(stage,"canvas");cv.width=320;cv.height=390;const ctx=cv.getContext("2d");
      const go=n=>{lvl=n;ln=1;tr=[];ds=0;gl=750+n*110;tk=0;},mv=d=>{ln=Math.max(0,Math.min(2,ln+d));SFX.move();};
      const rw=U.add(stage,"div","btn-row");rw.style.justifyContent="center";
      U.btn(rw,"⬅️ شمال","btn-secondary",()=>mv(-1));U.btn(rw,"يمين ➡️","btn-secondary",()=>mv(1));
      const ok=e=>{if(e.key==="ArrowLeft"||e.key==="a")mv(-1);if(e.key==="ArrowRight"||e.key==="d")mv(1);};
      document.addEventListener("keydown",ok);U.btn(opts,"🔄 إعادة","",()=>go(lvl));
      const car=(x,y,c)=>{ctx.fillStyle=c;ctx.fillRect(x-20,y-28,40,56);ctx.fillStyle="#0b1222";ctx.fillRect(x-14,y-12,28,15);};
      function loop(){const sp=4.5+lvl*.13;ctx.fillStyle="#181d2c";ctx.fillRect(0,0,320,390);ctx.fillStyle="#2b3248";ctx.fillRect(18,0,284,390);dash=(dash+sp)%42;ctx.fillStyle="#fff";for(let y=-42;y<430;y+=42){ctx.fillRect(112,y+dash,4,22);ctx.fillRect(206,y+dash,4,22);}ds+=sp;if(++tk>=Math.max(22,60-lvl*.6)){tk=0;const k=Math.floor(Math.random()*3);tr.push({ln:k,y:-45,c:["#ff4757","#ffa502","#a55eea"][k]});}for(let i=tr.length-1;i>=0;i--){const c=tr[i];c.y+=sp*.85;car(lanes[c.ln],c.y,c.c);if(c.ln===ln&&Math.abs(c.y-325)<50){MIDO.loss();go(lvl);break;}if(c.y>440)tr.splice(i,1);}car(lanes[ln],325,"#00e5ff");info.textContent=`مستوى ${lvl} ∞ • ${Math.min(100,Math.round(ds/gl*100))}%`;if(ds>=gl){lvl++;MIDO.save("rc_l",lvl);MIDO.win(`مستوى ${lvl} ∞! 🏁🎉`);go(lvl);}raf=requestAnimationFrame(loop);}
      go(lvl);loop();MIDO.cleanup(()=>{cancelAnimationFrame(raf);document.removeEventListener("keydown",ok);});
    }
  });

  // 2) باتل رويال (تشبه ببجي 2D)
  MIDO.reg({
    id:"pubg2d",name:"باتل رويال (ببجي)",icon:"🔫",desc:"آخر واحد صامد بالزون يكسب!",tag:"أكشن 2D 🔥",
    start(stage,opts){
      let diff="med",raf=null,p,bots,bl,meds,zr,kills,end,tgt=null,ks={},cd=0;
      U.sel(opts,"الصعوبة:",[{v:"easy",t:"سهل"},{v:"med",t:"متوسط"},{v:"hard",t:"صعب"}],diff,v=>{diff=v;go();});
      U.btn(opts,"🔄 جيم جديد","",()=>go());
      const info=U.add(stage,"div","muted",""),cv=U.add(stage,"canvas");cv.width=340;cv.height=350;const ctx=cv.getContext("2d");
      const go=()=>{const cnt=diff==="easy"?6:diff==="med"?10:14;p={x:410,y:410,hp:100,a:0};bots=Array.from({length:cnt},()=>({x:80+Math.random()*660,y:80+Math.random()*660,hp:diff==="hard"?60:40,cd:45}));bl=[];meds=Array.from({length:5},()=>({x:100+Math.random()*620,y:100+Math.random()*620}));zr=440;kills=0;end=0;tgt=null;};
      cv.onpointerdown=e=>{const r=cv.getBoundingClientRect(),wx=p.x-170+((e.clientX-r.left)/r.width)*340,wy=p.y-175+((e.clientY-r.top)/r.height)*350;p.a=Math.atan2(wy-p.y,wx-p.x);if(cd<=0){bl.push({x:p.x,y:p.y,vx:Math.cos(p.a)*8,vy:Math.sin(p.a)*8,o:"p",l:55});cd=11;SFX.shoot();}tgt={x:wx,y:wy};};
      const kd=e=>ks[e.key.toLowerCase()]=1,ku=e=>ks[e.key.toLowerCase()]=0;document.addEventListener("keydown",kd);document.addEventListener("keyup",ku);
      function loop(){
        if(!end){
          cd=Math.max(0,cd-1);let dx=(ks.arrowright||ks.d?1:0)-(ks.arrowleft||ks.a?1:0),dy=(ks.arrowdown||ks.s?1:0)-(ks.arrowup||ks.w?1:0);
          if(dx||dy){const l=Math.hypot(dx,dy);p.x+=dx/l*3;p.y+=dy/l*3;tgt=null;}else if(tgt){const d=Math.hypot(tgt.x-p.x,tgt.y-p.y);if(d>8){p.x+=(tgt.x-p.x)/d*2.7;p.y+=(tgt.y-p.y)/d*2.7;}}
          p.x=Math.max(15,Math.min(805,p.x));p.y=Math.max(15,Math.min(805,p.y));
          if(zr>70)zr-=.12;if(Math.hypot(p.x-410,p.y-410)>zr)p.hp-=.16;
          for(let i=meds.length-1;i>=0;i--)if(Math.hypot(p.x-meds[i].x,p.y-meds[i].y)<20){p.hp=Math.min(100,p.hp+35);meds.splice(i,1);SFX.coin();}
          bots.forEach(b=>{const dp=Math.hypot(p.x-b.x,p.y-b.y),dz=Math.hypot(b.x-410,b.y-410);if(dz>zr-20){const a=Math.atan2(410-b.y,410-b.x);b.x+=Math.cos(a)*1.5;b.y+=Math.sin(a)*1.5;}else if(dp<230){const a=Math.atan2(p.y-b.y,p.x-b.x);if(dp>105){b.x+=Math.cos(a)*1.1;b.y+=Math.sin(a)*1.1;}if(--b.cd<=0){bl.push({x:b.x,y:b.y,vx:Math.cos(a)*6.5,vy:Math.sin(a)*6.5,o:"b",l:50});b.cd=diff==="hard"?42:70;}}});
          for(let i=bl.length-1;i>=0;i--){const x=bl[i];x.x+=x.vx;x.y+=x.vy;if(--x.l<=0){bl.splice(i,1);continue;}if(x.o==="p"){for(let j=bots.length-1;j>=0;j--)if(Math.hypot(x.x-bots[j].x,x.y-bots[j].y)<14){bots[j].hp-=22;bl.splice(i,1);SFX.hit();if(bots[j].hp<=0){bots.splice(j,1);kills++;}break;}}else if(Math.hypot(x.x-p.x,x.y-p.y)<13){p.hp-=diff==="hard"?11:7;bl.splice(i,1);}}
          if(p.hp<=0){end=1;MIDO.loss();}else if(!bots.length){end=1;MIDO.win(`فوز الباتل رويال بـ ${kills} Kills! 🏆🔥`);}
        }
        ctx.fillStyle="#183324";ctx.fillRect(0,0,340,350);ctx.save();ctx.translate(170-p.x,175-p.y);
        ctx.strokeStyle="#00e5ff";ctx.lineWidth=4;ctx.beginPath();ctx.arc(410,410,zr,0,Math.PI*2);ctx.stroke();
        ctx.fillStyle="#2ed573";meds.forEach(m=>ctx.fillRect(m.x-7,m.y-7,14,14));
        ctx.fillStyle="#ff4757";bots.forEach(b=>{ctx.beginPath();ctx.arc(b.x,b.y,11,0,Math.PI*2);ctx.fill();});
        ctx.fillStyle="#f5b942";ctx.beginPath();ctx.arc(p.x,p.y,12,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#ffe066";bl.forEach(x=>{ctx.beginPath();ctx.arc(x.x,x.y,3,0,Math.PI*2);ctx.fill();});ctx.restore();
        info.textContent=`❤️ ${Math.max(0,Math.round(p.hp))} | المتبقي: ${bots.length+1} | Kills: ${kills}`;raf=requestAnimationFrame(loop);
      }
      go();loop();MIDO.cleanup(()=>{cancelAnimationFrame(raf);document.removeEventListener("keydown",kd);document.removeEventListener("keyup",ku);});
    }
  });

  // 3) كوتشينة 21
  MIDO.reg({
    id:"cards21",name:"كوتشينة (21)",icon:"🃏",desc:"قرب من 21 بدون تعديها",tag:"نقاط محفوظة",
    start(stage,opts){
      const S=["♠","♥","♦","♣"],R=[["A",11],["2",2],["3",3],["4",4],["5",5],["6",6],["7",7],["8",8],["9",9],["10",10],["J",10],["Q",10],["K",10]];
      let dk=[],pl=[],dl=[],ov=0,ch=MIDO.load("cch",500);
      U.btn(opts,"🔄 جولة","",()=>nw());U.btn(opts,"💰 شحن 500","btn-secondary",()=>{ch=500;MIDO.save("cch",ch);dr();});
      const info=U.add(stage,"div","muted",""),dB=U.add(stage,"div"),pB=U.add(stage,"div"),rw=U.add(stage,"div","btn-row");rw.style.justifyContent="center";
      U.btn(rw,"➕ اسحب","",()=>{if(ov)return nw();pl.push(dk.pop());SFX.move();dr();if(tot(pl)>21)fin();});
      U.btn(rw,"✋ وقف","btn-secondary",()=>{if(ov)return;while(tot(dl)<17)dl.push(dk.pop());fin();});
      const tot=h=>{let s=h.reduce((a,c)=>a+c.v,0),ac=h.filter(c=>c.t==="A").length;while(s>21&&ac-->0)s-=10;return s;};
      const cds=(h,hd)=>h.map((c,i)=>hd&&!i?`<span style="display:inline-flex;width:44px;height:62px;background:#223055;border-radius:8px;align-items:center;justify-content:center;margin:3px">🂠</span>`:`<span style="display:inline-flex;flex-direction:column;width:44px;height:62px;background:#fff;color:${"♥♦".includes(c.s)?"#d63031":"#111"};border-radius:8px;align-items:center;justify-content:center;margin:3px;font-weight:bold">${c.t}<small>${c.s}</small></span>`).join("");
      const dr=()=>{info.textContent=`رصيدك: ${ch}`;dB.innerHTML=`<div>الديلر ${ov?`(${tot(dl)})`:""}</div>${cds(dl,!ov)}`;pB.innerHTML=`<div style="margin-top:8px">ورقك (${tot(pl)})</div>${cds(pl,0)}`;};
      const fin=()=>{ov=1;const p=tot(pl),d=tot(dl);if(p>21||(d<=21&&d>p)){MIDO.save("cch",ch);dr();MIDO.loss();}else if(p===d){ch+=50;MIDO.save("cch",ch);dr();MIDO.toast("🤝 تعادل!");}else{ch+=100;MIDO.save("cch",ch);dr();MIDO.win(`كسبت 21 (${p} ضد ${d})! 🎉`);}};
      const nw=()=>{if(ch<50)return MIDO.toast("اضغط شحن 500!");ch-=50;ov=0;dk=[];S.forEach(s=>R.forEach(([t,v])=>dk.push({s,t,v})));dk.sort(()=>Math.random()-.5);pl=[dk.pop(),dk.pop()];dl=[dk.pop(),dk.pop()];dr();if(tot(pl)===21)fin();};
      nw();
    }
  });

  // 4) دومينة
  MIDO.reg({
    id:"domino",name:"دومينة",icon:"🁢",desc:"خلص بلاطاتك قبل الكمبيوتر",tag:"AI • 3 مستويات",
    start(stage,opts){
      let bon=[],ph=[],ah=[],ch=[],tn="p",ov=0,df="med";
      U.sel(opts,"الصعوبة:",[{v:"easy",t:"سهل"},{v:"med",t:"متوسط"},{v:"hard",t:"صعب"}],df,v=>{df=v;rst();});
      U.btn(opts,"🔄 إعادة","",()=>rst());
      const st=U.add(stage,"div","","");st.style.cssText="color:var(--ac);font-weight:bold;margin-bottom:7px";
      const bd=U.add(stage,"div");bd.style.cssText="background:#112b1f;border-radius:11px;padding:9px;min-height:52px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-bottom:9px";
      const ht=U.add(stage,"div","muted",""),he=U.add(stage,"div");he.style.cssText="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-top:7px";
      U.btn(stage,"📥 اسحب","btn-secondary",()=>{if(ov||tn!=="p")return;if(!bon.length){tn="a";return setTimeout(ai,420);}ph.push(bon.pop());SFX.move();dr();}).style.marginTop="9px";
      const en=()=>ch.length?[ch[0][0],ch[ch.length-1][1]]:null;
      const th=(t,bg="#f7f3e8")=>`<span style="background:${bg};color:#111;padding:5px 8px;border-radius:6px;font-weight:bold;font-size:13px">${t[0]}|${t[1]}</span>`;
      const pt=t=>{const e=en();if(!e){ch.push([...t]);return 1;}if(t[1]===e[0]){ch.unshift([t[0],t[1]]);return 1;}if(t[0]===e[0]){ch.unshift([t[1],t[0]]);return 1;}if(t[0]===e[1]){ch.push([t[0],t[1]]);return 1;}if(t[1]===e[1]){ch.push([t[1],t[0]]);return 1;}return 0;};
      const dr=()=>{bd.innerHTML=ch.map(t=>th(t)).join("")||`<span class="muted">ابدأ بأي بلاطة</span>`;ht.textContent=`ورقك ${ph.length} • الخصم ${ah.length} • السحبة ${bon.length}`;he.innerHTML="";const e=en();ph.forEach((t,i)=>{const ok=!e||t.includes(e[0])||t.includes(e[1]);const b=U.add(he,"button","",th(t,ok?"#fff":"#888"));b.style.cssText=`background:none;border:none;cursor:pointer;opacity:${ok?1:.5}`;b.onclick=()=>{if(ov||tn!=="p")return;if(!pt(t))return SFX.hit();SFX.move();ph.splice(i,1);dr();if(!ph.length){ov=1;return MIDO.win("كسبت الدومينة! 🎉");}tn="a";setTimeout(ai,420);};});};
      const ai=()=>{if(ov)return;const e=en(),pl=ah.map((t,i)=>({t,i})).filter(x=>!e||x.t.includes(e[0])||x.t.includes(e[1]));if(pl.length){const c=df==="hard"?pl.sort((a,b)=>(b.t[0]+b.t[1])-(a.t[0]+a.t[1]))[0]:pl[0];pt(c.t);ah.splice(c.i,1);SFX.move();dr();if(!ah.length){ov=1;return MIDO.loss();}tn="p";st.textContent="دورك!";}else if(bon.length){ah.push(bon.pop());setTimeout(ai,280);}else{ov=1;const ps=ph.reduce((s,t)=>s+t[0]+t[1],0),as=ah.reduce((s,t)=>s+t[0]+t[1],0);if(ps<=as)MIDO.win("كسبت بالنقط! 🎉");else MIDO.loss();}};
      const rst=()=>{bon=[];for(let i=0;i<=6;i++)for(let j=i;j<=6;j++)bon.push([i,j]);bon.sort(()=>Math.random()-.5);ph=bon.splice(0,7);ah=bon.splice(0,7);ch=[];tn="p";ov=0;st.textContent="دورك!";dr();};rst();
    }
  });

  // 5) روليت الحظ
  MIDO.reg({
    id:"roulette",name:"روليت الحظ",icon:"🎡",desc:"لف العجلة بنقاط ترفيهية",tag:"نقاط محفوظة",
    start(stage,opts){
      let cn=MIDO.load("rcn",500),ang=0,sp=0,raf=null,pk="red";
      const nm=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],rd=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
      U.sel(opts,"الرهان:",[{v:"red",t:"أحمر 🔴"},{v:"black",t:"أسود ⚫"},{v:"green",t:"أخضر 🟢"}],pk,v=>pk=v);
      U.btn(opts,"🔄 شحن 500","btn-secondary",()=>{cn=500;MIDO.save("rcn",cn);up();});
      const info=U.add(stage,"div","","");info.style.cssText="font-weight:bold;color:var(--ac);margin-bottom:7px";
      const cv=U.add(stage,"canvas");cv.width=260;cv.height=260;const ctx=cv.getContext("2d");
      U.btn(stage,"🎡 لف (-50)","",()=>{if(sp||cn<50)return;cn-=50;up();sp=1;SFX.dice();let vl=.28+Math.random()*.15;const s=()=>{ang+=vl;vl*=.982;dr();if(vl>.004)raf=requestAnimationFrame(s);else{sp=0;const st=Math.PI*2/nm.length,x=((-Math.PI/2-ang)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),h=nm[Math.floor(x/st)],cl=h===0?"green":rd.has(h)?"red":"black";if(cl===pk){const pr=pk==="green"?700:100;cn+=pr;MIDO.save("rcn",cn);up();MIDO.win(`جه ${h}! +${pr} 🎉`);}else{MIDO.save("rcn",cn);MIDO.loss();}}};s();});
      const up=()=>info.textContent=`رصيدك: ${cn} 💰`;
      const dr=()=>{ctx.clearRect(0,0,260,260);const st=Math.PI*2/nm.length;nm.forEach((n,i)=>{const a=ang+i*st;ctx.beginPath();ctx.moveTo(130,130);ctx.arc(130,130,116,a,a+st);ctx.closePath();ctx.fillStyle=n===0?"#2ed573":rd.has(n)?"#ff4757":"#111625";ctx.fill();});ctx.fillStyle="#f5b942";ctx.beginPath();ctx.moveTo(130,14);ctx.lineTo(122,2);ctx.lineTo(138,2);ctx.fill();};
      up();dr();MIDO.cleanup(()=>cancelAnimationFrame(raf));
    }
  });

  // 6) كونكت 4
  MIDO.reg({
    id:"connect4",name:"كونكت 4",icon:"🔴",desc:"وصل 4 كور",tag:"2 لاعب / AI",
    start(stage,opts){
      let md="ai",df="med",b,tn,ov;
      U.sel(opts,"اللعب:",[{v:"ai",t:"الذكاء"},{v:"p",t:"صاحبك"}],md,v=>{md=v;rst();});
      U.btn(opts,"🔄 إعادة","",()=>rst());
      const st=U.add(stage,"div","","");st.style.cssText="font-weight:bold;color:var(--ac);margin-bottom:7px";
      const g=U.add(stage,"div");g.style.cssText="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;max-width:300px;margin:0 auto;background:#162447;padding:7px;border-radius:11px";
      const dp=c=>{for(let r=5;r>=0;r--)if(!b[r][c])return r;return -1;};
      const wn=p=>{for(let r=0;r<6;r++)for(let c=0;c<7;c++)if(b[r][c]===p)for(const[dr,dc]of[[1,0],[0,1],[1,1],[1,-1]]){let o=1;for(let k=1;k<4;k++){const nr=r+dr*k,nc=c+dc*k;if(nr<0||nr>5||nc<0||nc>6||b[nr][nc]!==p){o=0;break;}}if(o)return 1;}return 0;};
      const dr=()=>{g.innerHTML="";for(let r=0;r<6;r++)for(let c=0;c<7;c++){const v=b[r][c],d=U.add(g,"div");d.style.cssText=`aspect-ratio:1/1;border-radius:50%;cursor:pointer;background:${v===1?"#f5b942":v===2?"#ff4757":"#0a0f1f"}`;d.onclick=()=>pl(c);}};
      const ai=()=>{const v=[];for(let c=0;c<7;c++)if(dp(c)>=0)v.push(c);for(const p of[2,1])for(const c of v){const r=dp(c);b[r][c]=p;const w=wn(p);b[r][c]=0;if(w)return c;}return v[Math.floor(Math.random()*v.length)];};
      const pl=c=>{if(ov)return;const r=dp(c);if(r<0)return;b[r][c]=tn;SFX.move();dr();if(wn(tn)){ov=1;if(tn===1)MIDO.win("كسبت كونكت 4! 🎉");else if(md==="ai")MIDO.loss();else MIDO.win("الأحمر كسب! 🎉");return;}if(b[0].every(Boolean)){ov=1;return MIDO.toast("تعادل");}tn=3-tn;st.textContent=tn===1?"دور الأصفر 🟡":"دور الأحمر 🔴";if(md==="ai"&&tn===2)setTimeout(()=>pl(ai()),260);};
      const rst=()=>{b=Array.from({length:6},()=>Array(7).fill(0));tn=1;ov=0;st.textContent="دور الأصفر 🟡";dr();};rst();
    }
  });

  // 7) السلم والثعبان
  MIDO.reg({
    id:"snakes_ladders",name:"السلم والثعبان",icon:"🪜",desc:"ارمي النرد لرقم 100",tag:"2 لاعب / AI",
    start(stage,opts){
      const L={4:14,9:31,21:42,28:84,51:67,71:91,80:99},S={17:7,54:34,62:19,64:60,87:24,93:73,95:75,98:79};
      let md="ai",ps=[1,1],tn=0,ov=0;
      U.sel(opts,"اللعب:",[{v:"ai",t:"الكمبيوتر"},{v:"p",t:"صاحبك"}],md,v=>{md=v;rst();});
      U.btn(opts,"🔄 إعادة","",()=>rst());
      const st=U.add(stage,"div","","");st.style.cssText="font-weight:bold;color:var(--ac);margin-bottom:7px";
      const bd=U.add(stage,"div");bd.style.cssText="display:grid;grid-template-columns:repeat(10,1fr);gap:2px;max-width:330px;margin:0 auto";
      U.btn(stage,"🎲 نرد","",()=>rl()).style.marginTop="9px";
      const dr=()=>{bd.innerHTML="";for(let r=9;r>=0;r--)for(let c=0;c<10;c++){const n=r%2===0?r*10+c+1:r*10+(10-c),d=U.add(bd,"div");d.style.cssText=`aspect-ratio:1/1;font-size:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:3px;background:${L[n]?"#143d2c":S[n]?"#3d1822":(r+c)%2?"#10172a":"#18223d"}`;d.innerHTML=`<span>${n}${L[n]?"🪜":S[n]?"🐍":""}</span><span>${ps[0]===n?"🔵":""}${ps[1]===n?"🟠":""}</span>`;}};
      const rl=()=>{if(ov)return;SFX.dice();const d=1+Math.floor(Math.random()*6);if(ps[tn]+d<=100)ps[tn]+=d;if(L[ps[tn]]){ps[tn]=L[ps[tn]];SFX.coin();}if(S[ps[tn]]){ps[tn]=S[ps[tn]];SFX.hit();}st.textContent=`${tn?"البرتقالي":"الأزرق"} جاب ${d}`;dr();if(ps[tn]===100){ov=1;if(!tn)MIDO.win("الأزرق كسب! 🎉");else if(md==="ai")MIDO.loss();else MIDO.win("البرتقالي كسب! 🎉");return;}tn=1-tn;if(md==="ai"&&tn===1)setTimeout(rl,580);};
      const rst=()=>{ps=[1,1];tn=0;ov=0;st.textContent="دور الأزرق 🔵";dr();};rst();
    }
  });

  // 8) ذكاء: الذاكرة + الحساب ∞ + ترتيب الأرقام
  MIDO.reg({
    id:"memory",name:"ذكاء: الذاكرة",icon:"🧠",desc:"طابق الإيموجيز",tag:"3 مستويات",
    start(stage,opts){
      const ic=["🦁","🚀","🔥","💎","⚽","🎸","🍕","🌟","🐉","🎯","👑","🏆"];
      let cs=[],op=[],mt=0,mv=24,lk=0;
      U.btn(opts,"🔄 إعادة","",()=>rst());
      const info=U.add(stage,"div","muted",""),g=U.add(stage,"div");g.style.cssText="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-width:290px;margin:9px auto 0";
      const dr=()=>{info.textContent=`حركات: ${mv} • ${mt}/8`;g.innerHTML="";cs.forEach((c,i)=>{const d=U.add(g,"div","",c.r||c.k?c.v:"❓");d.style.cssText=`aspect-ratio:1/1;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;background:${c.k?"#1c4e38":c.r?"#24335e":"#121a30"}`;d.onclick=()=>{if(lk||c.r||c.k)return;c.r=1;SFX.click();op.push(i);dr();if(op.length===2){lk=1;mv--;const[a,b]=op;if(cs[a].v===cs[b].v){cs[a].k=cs[b].k=1;SFX.coin();mt++;op=[];lk=0;dr();if(mt===8)MIDO.win("ذاكرتك حديد! 🎉");}else setTimeout(()=>{cs[a].r=cs[b].r=0;op=[];lk=0;dr();if(mv<=0){MIDO.loss();rst();}},500);}};});};
      const rst=()=>{const p=ic.slice(0,8);cs=[...p,...p].sort(()=>Math.random()-.5).map(v=>({v,r:0,k:0}));op=[];mt=0;mv=24;lk=0;dr();};rst();
    }
  });

  MIDO.reg({
    id:"math_inf",name:"ذكاء: الحساب ∞",icon:"➕",desc:"حل بسرعة • لانهائي ∞",tag:"مستويات ∞",
    start(stage,opts){
      let lvl=MIDO.load("mt_l",1),qi=0,tm=null,lf=10,ans=0;
      const info=U.add(stage,"div","muted",""),qb=U.add(stage,"div","","");qb.style.cssText="font-size:28px;font-weight:bold;color:var(--ac);margin:12px 0";
      const inp=U.add(stage,"input");inp.type="text";inp.style.cssText="max-width:180px;text-align:center";
      U.btn(stage,"✅ تأكيد","",()=>chk()).style.marginTop="8px";U.btn(opts,"🔄 إعادة","",()=>go(lvl));
      function nq(){clearInterval(tm);const mx=6+lvl*3,op=lvl<5?"+":lvl<12?(Math.random()<.5?"+":"-"):["+","-","×"][Math.floor(Math.random()*3)];let x=1+Math.floor(Math.random()*mx),y=1+Math.floor(Math.random()*mx);if(op==="×"){x=2+Math.floor(Math.random()*(4+Math.floor(lvl/4)));y=2+Math.floor(Math.random()*10);}if(op==="-"&&y>x)[x,y]=[y,x];ans=op==="+"?x+y:op==="-"?x-y:x*y;qb.textContent=`${x} ${op} ${y} = ?`;inp.value="";lf=Math.max(5,13-Math.floor(lvl/8));info.textContent=`مستوى ${lvl} ∞ • ${qi+1}/5 • ⏱️ ${lf}ث`;tm=setInterval(()=>{if(--lf<=0){clearInterval(tm);MIDO.loss();go(lvl);}info.textContent=`مستوى ${lvl} ∞ • ${qi+1}/5 • ⏱️ ${lf}ث`;},1000);}
      function chk(){if(+inp.value===ans){SFX.coin();if(++qi>=5){clearInterval(tm);lvl++;MIDO.save("mt_l",lvl);MIDO.win(`مستوى ${lvl} ∞! 🎉`);go(lvl);}else nq();}else{clearInterval(tm);MIDO.loss();go(lvl);}}
      function go(n){lvl=n;qi=0;nq();}inp.onkeydown=e=>{if(e.key==="Enter")chk();};go(lvl);MIDO.cleanup(()=>clearInterval(tm));
    }
  });
})();
