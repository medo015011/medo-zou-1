/* Medo Zou — games-b.js */
(function(){
  const U=window.U,SFX=window.SFX;

  // 1) ماين كرافت 2D
  MIDO.reg({
    id:"minicraft",name:"ماين كرافت 2D",icon:"⛏️",desc:"اكسر وابني عالمك واحفظه!",tag:"تعدين وبناء • محفوظة",
    start(stage,opts){
      const C=18,R=13,CS=20;
      const BL=[{i:0,n:"⛏️ كسر",c:""},{i:1,n:"🌿 عشب",c:"#2ed573"},{i:2,n:"🟫 تراب",c:"#7f5539"},{i:3,n:"🪨 حجر",c:"#747d8c"},{i:4,n:"🪵 خشب",c:"#a47148"},{i:5,n:"🍃 ورق",c:"#26de81"},{i:6,n:"🧱 طوب",c:"#c0392b"},{i:7,n:"💎 ماس",c:"#00e5ff"},{i:8,n:"🪙 دهب",c:"#f5b942"}];
      let tl=0,wd,bg={g:0,d:0};
      const info=U.add(stage,"div","muted",""),cv=U.add(stage,"canvas");cv.width=C*CS;cv.height=R*CS;const ctx=cv.getContext("2d");
      const bar=U.add(stage,"div","btn-row");bar.style.justifyContent="center";
      function rBar(){bar.innerHTML="";BL.forEach(b=>{const bt=U.add(bar,"button","btn "+(tl===b.i?"":"btn-secondary"),b.n);bt.style.cssText="padding:5px 8px;font-size:12px";bt.onclick=()=>{tl=b.i;SFX.click();rBar();};});}
      const sv=()=>MIDO.save("mc_w",{wd,bg});
      function gen(){wd=Array.from({length:R},()=>Array(C).fill(0));for(let x=0;x<C;x++){const g=6+Math.round(Math.sin(x*.6));for(let y=g;y<R;y++)wd[y][x]=y===g?1:y<g+2?2:(Math.random()<.06?7:Math.random()<.14?8:3);if(x===4||x===13){for(let t=1;t<=3;t++)if(g-t>=0)wd[g-t][x]=4;for(let lx=-1;lx<=1;lx++)for(let ly=-1;ly<=0;ly++)if(wd[g-4+ly]&&wd[g-4+ly][x+lx]!==undefined)wd[g-4+ly][x+lx]=5;}}bg={g:0,d:0};sv();dr();}
      function dr(){const sky=ctx.createLinearGradient(0,0,0,cv.height);sky.addColorStop(0,"#2e86de");sky.addColorStop(1,"#74b9ff");ctx.fillStyle=sky;ctx.fillRect(0,0,cv.width,cv.height);for(let y=0;y<R;y++)for(let x=0;x<C;x++){const id=wd[y][x];if(!id)continue;ctx.fillStyle=BL[id].c;ctx.fillRect(x*CS,y*CS,CS,CS);ctx.strokeStyle="rgba(0,0,0,.2)";ctx.strokeRect(x*CS,y*CS,CS,CS);if(id===1){ctx.fillStyle="#7f5539";ctx.fillRect(x*CS,y*CS+7,CS,CS-7);}}info.textContent=`🪙 دهب: ${bg.g} • 💎 ماس: ${bg.d} • المس المربع للكسر/البناء`;}
      cv.onpointerdown=e=>{const r=cv.getBoundingClientRect(),x=Math.floor((((e.clientX-r.left)/r.width)*cv.width)/CS),y=Math.floor((((e.clientY-r.top)/r.height)*cv.height)/CS);if(x<0||y<0||x>=C||y>=R)return;if(tl===0){const k=wd[y][x];if(k){if(k===8){bg.g++;SFX.coin();}else if(k===7){bg.d++;SFX.coin();}else SFX.hit();wd[y][x]=0;}}else{wd[y][x]=tl;SFX.move();}sv();dr();};
      U.btn(opts,"🌍 عالم جديد","btn-danger",gen);rBar();
      const s=MIDO.load("mc_w",null);if(s&&s.wd&&s.wd.length===R){wd=s.wd;bg=s.bg||{g:0,d:0};dr();}else gen();
    }
  });

  // 2) روبلوكس أوبي ∞
  MIDO.reg({
    id:"obby_inf",name:"روبلوكس أوبي ∞",icon:"🏃",desc:"نط وتفادى اللافا • مستويات لانهائية!",tag:"باركور ∞ • أصوات 🔥",
    start(stage,opts){
      let lvl=MIDO.load("ob_l",1),raf=null,ks={},tc={l:0,r:0},p,pl,lv,cn,gx,sc;
      const info=U.add(stage,"div","muted",""),cv=U.add(stage,"canvas");cv.width=350;cv.height=280;const ctx=cv.getContext("2d");
      function bld(n){
        lvl=n;sc=0;p={x:20,y:170,vx:0,vy:0,w:20,h:24,og:0};pl=[{x:0,y:215,w:110,h:22,mv:0}];lv=[];cn=[];
        let cx=110,cy=205;const cnt=6+Math.min(20,Math.floor(n*1.2));
        for(let i=0;i<cnt;i++){cx+=36+Math.min(46,n*2.2)+Math.random()*18;cy=Math.max(85,Math.min(220,cy+(Math.random()-.5)*70));const w=Math.max(44,90-Math.min(34,n*1.6)),mv=n>=2&&i%2===1?.8+Math.min(2,n*.08):0;pl.push({x:cx,y:cy,by:cy,w,h:15,mv,ph:Math.random()*6});if(i%2===0)cn.push({x:cx+w/2,y:cy-24,g:0});if(n>=3&&i%3===1)lv.push({x:cx+w/2-11,y:cy-9,w:22,h:9});cx+=w;}
        pl.push({x:cx+35,y:195,w:85,h:22,mv:0});gx=cx+70;
      }
      const rw=U.add(stage,"div","btn-row");rw.style.justifyContent="center";
      const bl=U.add(rw,"button","btn btn-secondary","⬅️"),bj=U.add(rw,"button","btn","⬆️ نط"),br=U.add(rw,"button","btn btn-secondary","➡️");
      bl.onpointerdown=()=>tc.l=1;bl.onpointerup=bl.onpointerleave=()=>tc.l=0;
      br.onpointerdown=()=>tc.r=1;br.onpointerup=br.onpointerleave=()=>tc.r=0;
      bj.onpointerdown=()=>{if(p.og){p.vy=-10.2;p.og=0;SFX.jump();}};
      const kd=e=>{ks[e.key.toLowerCase()]=1;if((e.code==="Space"||e.key==="ArrowUp"||e.key==="w")&&p.og){p.vy=-10.2;p.og=0;SFX.jump();}};
      const ku=e=>ks[e.key.toLowerCase()]=0;
      document.addEventListener("keydown",kd);document.addEventListener("keyup",ku);
      U.btn(opts,"🔄 إعادة","",()=>bld(lvl));
      function loop(){
        p.vx=(ks.arrowright||ks.d||tc.r)?3.7:(ks.arrowleft||ks.a||tc.l)?-3.7:0;
        p.vy+=.52;p.x+=p.vx;p.y+=p.vy;p.og=0;
        pl.forEach(a=>{if(a.mv){a.ph+=.04*a.mv;a.y=a.by+Math.sin(a.ph)*26;}if(p.vy>=0&&p.x+p.w>a.x&&p.x<a.x+a.w&&p.y+p.h>=a.y&&p.y+p.h<=a.y+17){p.y=a.y-p.h;p.vy=0;p.og=1;}});
        lv.forEach(l=>{if(p.x+p.w>l.x&&p.x<l.x+l.w&&p.y+p.h>l.y&&p.y<l.y+l.h){SFX.hit();MIDO.loss();bld(lvl);}});
        cn.forEach(c=>{if(!c.g&&Math.hypot(p.x+10-c.x,p.y+12-c.y)<19){c.g=1;sc++;SFX.coin();}});
        if(p.y>310){MIDO.loss();bld(lvl);}
        if(p.x>=gx-10){lvl++;MIDO.save("ob_l",lvl);MIDO.win(`عديت لمستوى ${lvl} ∞! 🏆`);bld(lvl);}
        const cx=Math.max(0,p.x-100);ctx.fillStyle="#151b3d";ctx.fillRect(0,0,350,280);ctx.save();ctx.translate(-cx,0);
        pl.forEach(a=>{ctx.fillStyle=a.mv?"#00e5ff":"#e2e8f0";ctx.fillRect(a.x,a.y,a.w,a.h);ctx.fillStyle="#2ed573";ctx.fillRect(a.x,a.y,a.w,4);});
        ctx.fillStyle="#ff4757";lv.forEach(l=>ctx.fillRect(l.x,l.y,l.w,l.h));
        ctx.fillStyle="#f5b942";cn.forEach(c=>{if(!c.g){ctx.beginPath();ctx.arc(c.x,c.y,6.5,0,Math.PI*2);ctx.fill();}});
        ctx.fillRect(gx,138,20,57);ctx.fillStyle="#ff4757";ctx.fillRect(p.x,p.y+9,p.w,p.h-9);ctx.fillStyle="#ffe066";ctx.fillRect(p.x+2,p.y,p.w-4,10);ctx.restore();
        info.textContent=`مستوى ${lvl} ∞ • عملات: ${sc}`;raf=requestAnimationFrame(loop);
      }
      bld(lvl);loop();MIDO.cleanup(()=>{cancelAnimationFrame(raf);document.removeEventListener("keydown",kd);document.removeEventListener("keyup",ku);});
    }
  });

  // 3) برايكس بريكر كوست ∞
  MIDO.reg({
    id:"bricks_inf",name:"برايكس بريكر",icon:"🧱",desc:"كسّر المربعات • لانهائي ∞",tag:"مستويات ∞",
    start(stage,opts){
      let lvl=MIDO.load("br_l",1),raf=null,bk=[],bl=[],cnt=3,act=0,aim=0,ang=-Math.PI/2,lf=0,ft=0;
      const info=U.add(stage,"div","muted",""),cv=U.add(stage,"canvas");cv.width=340;cv.height=410;const ctx=cv.getContext("2d");
      function bld(n){lvl=n;bk=[];bl=[];act=0;cnt=Math.min(3+Math.floor(n/2),26);const rs=Math.min(3+Math.floor(n/4),7);for(let r=0;r<rs;r++)for(let c=0;c<6;c++){if(n<12&&r>1&&(r+c+n)%3===0)continue;bk.push({x:7+c*55,y:34+r*24,w:51,h:20,hp:Math.max(1,Math.round(cnt*(.5+n*.07+(rs-r)*.1)))});}info.textContent=`مستوى ${lvl} ∞ • الكور: ${cnt}`;}
      const sa=e=>{const r=cv.getBoundingClientRect();ang=Math.max(-Math.PI+.22,Math.min(-.22,Math.atan2(((e.clientY-r.top)/r.height)*410-390,((e.clientX-r.left)/r.width)*340-170)));};
      cv.onpointerdown=e=>{if(!act){aim=1;sa(e);}};cv.onpointermove=e=>{if(aim&&!act)sa(e);};cv.onpointerup=()=>{if(aim&&!act){aim=0;act=1;lf=cnt;ft=0;SFX.shoot();}};
      U.btn(opts,"🔄 إعادة","",()=>bld(lvl));
      function loop(){
        ctx.fillStyle="#060a14";ctx.fillRect(0,0,340,410);
        if(!act){ctx.strokeStyle="#00e5ff";ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(170,390);ctx.lineTo(170+Math.cos(ang)*150,390+Math.sin(ang)*150);ctx.stroke();ctx.setLineDash([]);}
        if(act&&lf>0&&--ft<=0){const sp=7+Math.min(4,lvl*.05);bl.push({x:170,y:390,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp});lf--;ft=5;}
        for(let i=bl.length-1;i>=0;i--){const b=bl[i];b.x+=b.vx;b.y+=b.vy;if(b.x<6||b.x>334)b.vx*=-1;if(b.y<6)b.vy*=-1;for(let j=bk.length-1;j>=0;j--){const q=bk[j];if(b.x+6>q.x&&b.x-6<q.x+q.w&&b.y+6>q.y&&b.y-6<q.y+q.h){const ox=Math.min(b.x+6-q.x,q.x+q.w-b.x+6),oy=Math.min(b.y+6-q.y,q.y+q.h-b.y+6);if(ox<oy)b.vx*=-1;else b.vy*=-1;SFX.hit();if(--q.hp<=0){bk.splice(j,1);SFX.coin();}break;}}if(b.y>410)bl.splice(i,1);else{ctx.fillStyle="#f5b942";ctx.beginPath();ctx.arc(b.x,b.y,6,0,Math.PI*2);ctx.fill();}}
        if(act&&!lf&&!bl.length){act=0;if(!bk.length){lvl++;MIDO.save("br_l",lvl);MIDO.win(`مستوى ${lvl} ∞! 🎉`);bld(lvl);}else{let l=0;bk.forEach(q=>{q.y+=24;if(q.y+q.h>=380)l=1;});if(l){MIDO.loss();bld(lvl);}}}
        ctx.font="bold 11px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";bk.forEach(q=>{ctx.fillStyle=`hsl(${Math.max(0,190-q.hp*4)},85%,55%)`;ctx.fillRect(q.x,q.y,q.w,q.h);ctx.fillStyle="#080c14";ctx.fillText(q.hp,q.x+q.w/2,q.y+q.h/2+1);});
        ctx.fillStyle="#00e5ff";ctx.beginPath();ctx.arc(170,390,8,0,Math.PI*2);ctx.fill();raf=requestAnimationFrame(loop);
      }
      bld(lvl);loop();MIDO.cleanup(()=>cancelAnimationFrame(raf));
    }
  });

  // 4) الثعبان ∞
  MIDO.reg({
    id:"snake_inf",name:"الثعبان",icon:"🐍",desc:"كل التفاح • لانهائي ∞",tag:"مستويات ∞",
    start(stage,opts){
      let lvl=MIDO.load("sn_l",1),sn=[],d={x:1,y:0},nd={x:1,y:0},f={x:9,y:9},ws=[],sc=0,tg=5,tm=null;
      const info=U.add(stage,"div","muted",""),cv=U.add(stage,"canvas");cv.width=340;cv.height=340;const ctx=cv.getContext("2d"),G=17,C=20;
      const put=()=>{for(let i=0;i<140;i++){const x=Math.floor(Math.random()*G),y=Math.floor(Math.random()*G);if(!sn.some(s=>s.x===x&&s.y===y)&&!ws.some(w=>w.x===x&&w.y===y)){f={x,y};return;}}};
      function go(n){clearInterval(tm);lvl=n;sc=0;tg=4+Math.floor(n*.6);sn=[{x:5,y:8},{x:4,y:8},{x:3,y:8}];d={x:1,y:0};nd={x:1,y:0};ws=[];if(n>=3)for(let i=0;i<Math.min(18,n);i++){const wx=2+((i*5+n)%(G-4)),wy=2+((i*3+n*2)%(G-4));if(!(wy===8&&wx<8))ws.push({x:wx,y:wy});}put();dr();info.textContent=`مستوى ${lvl} ∞ • ${sc}/${tg}`;tm=setInterval(tk,Math.max(58,185-n*2.5));}
      function tk(){d=nd;const h={x:sn[0].x+d.x,y:sn[0].y+d.y};if(h.x<0||h.y<0||h.x>=G||h.y>=G||sn.some(s=>s.x===h.x&&s.y===h.y)||ws.some(w=>w.x===h.x&&w.y===h.y)){clearInterval(tm);MIDO.loss();go(lvl);return;}sn.unshift(h);if(h.x===f.x&&h.y===f.y){SFX.coin();sc++;info.textContent=`مستوى ${lvl} ∞ • ${sc}/${tg}`;if(sc>=tg){clearInterval(tm);lvl++;MIDO.save("sn_l",lvl);MIDO.win(`مستوى ${lvl} ∞! 🎉`);go(lvl);return;}put();}else sn.pop();dr();}
      const dr=()=>{ctx.fillStyle="#080d18";ctx.fillRect(0,0,340,340);ctx.fillStyle="#33416b";ws.forEach(w=>ctx.fillRect(w.x*C+1,w.y*C+1,C-2,C-2));ctx.fillStyle="#ff4757";ctx.beginPath();ctx.arc(f.x*C+10,f.y*C+10,8,0,Math.PI*2);ctx.fill();sn.forEach((s,i)=>{ctx.fillStyle=i?"#2ed573":"#00e5ff";ctx.fillRect(s.x*C+1,s.y*C+1,C-2,C-2);});};
      const sd=k=>{SFX.move();if(k==="up"&&d.y!==1)nd={x:0,y:-1};if(k==="down"&&d.y!==-1)nd={x:0,y:1};if(k==="left"&&d.x!==1)nd={x:-1,y:0};if(k==="right"&&d.x!==-1)nd={x:1,y:0};};
      const ok=e=>{const m={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right"};if(m[e.key]){e.preventDefault();sd(m[e.key]);}};
      document.addEventListener("keydown",ok);U.pad(stage,sd);U.btn(opts,"🔄 إعادة","",()=>go(lvl));go(lvl);MIDO.cleanup(()=>{clearInterval(tm);document.removeEventListener("keydown",ok);});
    }
  });

  // 5) السمكة الكبيرة ∞
  MIDO.reg({
    id:"fish_inf",name:"السمكة الكبيرة",icon:"🦈",desc:"كل الأصغر منك • لانهائي ∞",tag:"مستويات ∞",
    start(stage,opts){
      let lvl=MIDO.load("fi_l",1),raf=null,p={x:170,y:185,r:12,tx:170,ty:185},en=[],tg=26,sp=0;
      const info=U.add(stage,"div","muted",""),cv=U.add(stage,"canvas");cv.width=340;cv.height=360;const ctx=cv.getContext("2d");
      const spw=sm=>{const L=Math.random()<.5,r=sm?Math.max(6,p.r*(.5+Math.random()*.35)):Math.max(6,p.r*(.45+Math.random()*(.9+lvl*.015))),v=(1.1+Math.random()*1.3)*(1+lvl*.02);en.push({x:L?-r-10:350+r,y:24+Math.random()*310,r,vx:L?v:-v});};
      const go=n=>{lvl=n;p={x:170,y:185,r:12,tx:170,ty:185};tg=24+Math.floor(n*1.5);en=[];sp=0;for(let i=0;i<6;i++)spw(1);};
      cv.onpointerdown=cv.onpointermove=e=>{const r=cv.getBoundingClientRect();p.tx=((e.clientX-r.left)/r.width)*340;p.ty=((e.clientY-r.top)/r.height)*360;};
      const df=(f,me)=>{ctx.save();ctx.translate(f.x,f.y);if(!me&&f.vx<0)ctx.scale(-1,1);ctx.fillStyle=me?"#00e5ff":f.r<=p.r?"#2ed573":"#ff4757";ctx.beginPath();ctx.ellipse(0,0,f.r*1.2,f.r*.8,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-f.r,0);ctx.lineTo(-f.r*1.8,-f.r*.6);ctx.lineTo(-f.r*1.8,f.r*.6);ctx.closePath();ctx.fill();ctx.restore();};
      function loop(){ctx.fillStyle="#072442";ctx.fillRect(0,0,340,360);p.x+=(p.tx-p.x)*.14;p.y+=(p.ty-p.y)*.14;if(++sp>Math.max(20,50-lvl*.6)){spw(0);sp=0;}for(let i=en.length-1;i>=0;i--){const e=en[i];e.x+=e.vx;df(e,0);if(Math.hypot(e.x-p.x,e.y-p.y)<p.r+e.r*.68){if(e.r<=p.r){SFX.coin();p.r+=Math.max(1,e.r*.12);en.splice(i,1);if(p.r>=tg){lvl++;MIDO.save("fi_l",lvl);MIDO.win(`مستوى ${lvl} ∞! 🎉`);go(lvl);break;}}else{MIDO.loss();go(lvl);break;}}else if(e.x<-70||e.x>410)en.splice(i,1);}df(p,1);info.textContent=`مستوى ${lvl} ∞ • حجمك: ${Math.round(p.r)}/${tg}`;raf=requestAnimationFrame(loop);}
      U.btn(opts,"🔄 إعادة","",()=>go(lvl));go(lvl);loop();MIDO.cleanup(()=>cancelAnimationFrame(raf));
    }
  });
})();
