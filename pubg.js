/* Medo Zou — pubg.js: باتل رويال 52 لاعب • كلاش سكواد • 1v1 • 2v2 • أسلحة • عربيات • موتوسيكلات • مباني */
(function(){
  const U=window.U,SFX=window.SFX;
  const WEP=[
    {id:0,n:"مسدس",dmg:18,sp:9,cd:16,rng:42,pel:1,spr:.06,c:"#cbd5e1"},
    {id:1,n:"شوت جن",dmg:16,sp:8,cd:32,rng:24,pel:5,spr:.28,c:"#f97316"},
    {id:2,n:"SMG",dmg:13,sp:10,cd:7,rng:38,pel:1,spr:.11,c:"#00e5ff"},
    {id:3,n:"AKM",dmg:26,sp:12,cd:11,rng:55,pel:1,spr:.05,c:"#f5b942"},
    {id:4,n:"قناص AWM",dmg:92,sp:17,cd:42,rng:85,pel:1,spr:.01,c:"#a855f7"}
  ];
  const SKINS=["#ff4757","#e84393","#0984e3","#6c5ce7","#d63031","#e17055","#fdcb6e","#00b894","#a29bfe","#fab1a0","#636e72"];
  const DIFFS=[{n:"متوسط",acc:.22,cd:55,spd:1.5,hp:85},{n:"صعب",acc:.11,cd:38,spd:1.9,hp:100},{n:"محترف",acc:.05,cd:28,spd:2.2,hp:115}];
  const NAMES=["أحمد","كريم","عمر","زياد","يوسف","فارس","مصطفى","علي","رامي","تامر","سيف","مازن","نور","خالد","وليد","هاني","آدم","محمود","بيبو","تيتو","شيكو","زيكو","فوكس","سنايبر","شبح","أسد","نمر","ذئب","صقر"];

  MIDO.reg({
    id:"medo_pubg_pro",name:"ميدو باتل رويال PRO",icon:"🪂",desc:"52 لاعب • كلاش سكواد • أسلحة • عربيات • موتوسيكلات!",tag:"مباني + قناص + 50+ بوت 🔥",
    start(stage,opts){
      let mode="br",mins=15,raf=null,ks={},tc={dx:0,dy:0},W=2200;
      let p,units,buls,blds,trees,rocks,veh,loots,zr,secs,kills,end,feed="",ftm=0,curW=0,autoF=0,aimA=0,inv=new Set([0]);
      U.sel(opts,"الوضع:",[{v:"br",t:"باتل رويال (52)"},{v:"cs",t:"كلاش سكواد (4v4)"},{v:"2v2",t:"2 ضد 2"},{v:"1v1",t:"1 ضد 1"}],mode,v=>{mode=v;init();});
      U.sel(opts,"الوقت:",[{v:15,t:"15 دقيقة"},{v:30,t:"30 دقيقة"},{v:5,t:"5 دقايق"}],mins,v=>{mins=+v;init();});
      U.btn(opts,"🔄 ماتش جديد","",()=>init());

      const hud=U.add(stage,"div","muted","");hud.style.cssText="font-size:12px;margin-bottom:6px;font-weight:bold";
      const cv=U.add(stage,"canvas");cv.width=360;cv.height=360;const ctx=cv.getContext("2d");

      const wBar=U.add(stage,"div","btn-row");wBar.style.justifyContent="center";
      const cBar=U.add(stage,"div","btn-row");cBar.style.justifyContent="center";
      const vBtn=U.btn(cBar,"🚗 ركوب/نزول","btn-secondary",()=>toggleVeh());
      const fBtn=U.btn(cBar,"🔥 إطلاق","",()=>{fireUnit(p,aimA);});
      const hBtn=U.btn(cBar,"💊 علاج","btn-success",()=>{if(p.med>0&&p.hp<100){p.med--;p.hp=Math.min(100,p.hp+45);SFX.coin();}});
      U.pad(stage,d=>{const m={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];if(m){p.x+=m[0]*14;p.y+=m[1]*14;clampObs(p,12);}});

      function rWep(){
        wBar.innerHTML="";
        WEP.forEach(w=>{
          if(!inv.has(w.id))return;
          const b=U.add(wBar,"button","btn "+(curW===w.id?"":"btn-secondary"),w.n);
          b.style.cssText="padding:5px 8px;font-size:11px";
          b.onclick=()=>{curW=w.id;p.w=w.id;SFX.click();rWep();};
        });
      }

      function hitsRect(x,y,r,b){return x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h;}
      function clampObs(u,r){
        u.x=Math.max(r,Math.min(W-r,u.x));u.y=Math.max(r,Math.min(W-r,u.y));
        for(const b of blds)if(hitsRect(u.x,u.y,r,b)){
          const l=u.x+r-b.x,ri=b.x+b.w-(u.x-r),t=u.y+r-b.y,bo=b.y+b.h-(u.y-r),mn=Math.min(l,ri,t,bo);
          if(mn===l)u.x=b.x-r;else if(mn===ri)u.x=b.x+b.w+r;else if(mn===t)u.y=b.y-r;else u.y=b.y+b.h+r;
        }
        for(const rk of rocks){const d=Math.hypot(u.x-rk.x,u.y-rk.y);if(d<r+rk.r){const a=Math.atan2(u.y-rk.y,u.x-rk.x);u.x=rk.x+Math.cos(a)*(r+rk.r);u.y=rk.y+Math.sin(a)*(r+rk.r);}}
      }

      function init(){
        end=0;kills=0;secs=mins*60;buls=[];feed="";ftm=0;curW=3;inv=new Set([0,3]);
        W=mode==="br"?2200:950;zr=W*.62;
        blds=[];trees=[];rocks=[];veh=[];loots=[];
        const nb=mode==="br"?22:7;
        for(let i=0;i<nb;i++)blds.push({x:120+Math.random()*(W-320),y:120+Math.random()*(W-320),w:70+Math.random()*95,h:60+Math.random()*85,c:["#475569","#64748b","#78350f","#334155"][i%4]});
        for(let i=0;i<(mode==="br"?70:22);i++)trees.push({x:60+Math.random()*(W-120),y:60+Math.random()*(W-120),r:18+Math.random()*14});
        for(let i=0;i<(mode==="br"?32:10);i++)rocks.push({x:80+Math.random()*(W-160),y:80+Math.random()*(W-160),r:14+Math.random()*12});
        // عربيات وموتوسيكلات
        for(let i=0;i<(mode==="br"?12:2);i++){const moto=i%2===0;veh.push({x:200+Math.random()*(W-400),y:200+Math.random()*(W-400),a:Math.random()*6,moto,spd:0,drv:null});}
        // لوت أسلحة وعلاج
        for(let i=0;i<(mode==="br"?42:12);i++){
          const x=100+Math.random()*(W-200),y=100+Math.random()*(W-200);
          loots.push(i%3===0?{x,y,t:"med"}:{x,y,t:"wep",w:1+Math.floor(Math.random()*4)});
        }
        p={id:0,name:"ميدو 👑",team:0,x:W/2,y:W/2,hp:100,maxHp:100,w:3,cd:0,med:2,veh:null,skin:"#f5b942",isP:1,alive:1};
        units=[p];
        const totalEnemies=mode==="br"?51:mode==="cs"?4:mode==="2v2"?2:1;
        const allies=mode==="cs"?3:mode==="2v2"?1:0;
        for(let i=0;i<allies;i++)units.push(mkBot(units.length,0));
        for(let i=0;i<totalEnemies;i++)units.push(mkBot(units.length,mode==="br"?i+2:1));
        clampObs(p,13);rWep();
      }

      function mkBot(id,team){
        const df=DIFFS[Math.floor(Math.random()*DIFFS.length)];
        const u={id,name:NAMES[id%NAMES.length]+id,team,x:100+Math.random()*(W-200),y:100+Math.random()*(W-200),hp:df.hp,maxHp:df.hp,w:Math.floor(Math.random()*5),cd:20+Math.random()*40,med:1,veh:null,skin:team===0?"#00e5ff":SKINS[id%SKINS.length],df,alive:1,ang:Math.random()*6,mvT:0,tx:W/2,ty:W/2};
        clampObs(u,12);return u;
      }

      function toggleVeh(){
        if(p.veh){p.veh.drv=null;p.veh=null;SFX.click();return;}
        const v=veh.find(v=>!v.drv&&Math.hypot(v.x-p.x,v.y-p.y)<48);
        if(v){v.drv=p;p.veh=v;SFX.coin();MIDO.toast(v.moto?"🏍️ ركبت موتوسيكل!":"🚗 ركبت عربية!");}
        else MIDO.toast("قرّب من عربية أو موتوسيكل الأول!");
      }

      function fireUnit(u,ang){
        if(!u.alive||u.cd>0)return;
        const w=WEP[u.w];u.cd=w.cd;
        for(let k=0;k<w.pel;k++){
          const a=ang+(Math.random()-.5)*w.spr;
          buls.push({x:u.x+Math.cos(a)*14,y:u.y+Math.sin(a)*14,vx:Math.cos(a)*w.sp,vy:Math.sin(a)*w.sp,dmg:w.dmg,l:w.rng,o:u,c:w.c});
        }
        if(u.isP)SFX.shoot();
      }

      cv.onpointerdown=e=>{
        const r=cv.getBoundingClientRect(),sx=((e.clientX-r.left)/r.width)*360,sy=((e.clientY-r.top)/r.height)*360;
        aimA=Math.atan2(sy-180,sx-180);fireUnit(p,aimA);
      };
      cv.onpointermove=e=>{if(e.buttons){const r=cv.getBoundingClientRect();aimA=Math.atan2(((e.clientY-r.top)/r.height)*360-180,((e.clientX-r.left)/r.width)*360-180);}};
      const kd=e=>{ks[e.key.toLowerCase()]=1;if(e.key.toLowerCase()==="e")toggleVeh();if("12345".includes(e.key)){const id=+e.key-1;if(inv.has(id)){curW=id;p.w=id;rWep();}}};
      const ku=e=>ks[e.key.toLowerCase()]=0;
      document.addEventListener("keydown",kd);document.addEventListener("keyup",ku);

      let secT=0;
      function loop(){
        if(!end){
          if(++secT>=60){secT=0;if(--secs<=0){end=1;MIDO.toast("انتهى وقت الماتش!");MIDO.loss();}}
          if(ftm>0)ftm--;
          const minZ=mode==="br"?90:120;
          if(zr>minZ)zr-=mode==="br"?.16:.08;

          // حركة اللاعب
          p.cd=Math.max(0,p.cd-1);
          const dx=(ks.arrowright||ks.d?1:0)-(ks.arrowleft||ks.a?1:0),dy=(ks.arrowdown||ks.s?1:0)-(ks.arrowup||ks.w?1:0);
          const sp=p.veh?(p.veh.moto?7.2:5.8):3.1;
          if(dx||dy){const l=Math.hypot(dx,dy);p.x+=dx/l*sp;p.y+=dy/l*sp;clampObs(p,p.veh?16:12);if(p.veh){p.veh.x=p.x;p.veh.y=p.y;p.veh.a=Math.atan2(dy,dx);}}
          if(p.veh)for(const e of units)if(e.alive&&e.team!==p.team&&Math.hypot(e.x-p.x,e.y-p.y)<24&&(dx||dy)){e.hp-=3;if(e.hp<=0){e.alive=0;kills++;feed=`🚗 دهست ${e.name}!`;ftm=140;SFX.hit();}}

          // لوت
          for(let i=loots.length-1;i>=0;i--){
            const lt=loots[i];
            if(Math.hypot(lt.x-p.x,lt.y-p.y)<22){
              if(lt.t==="med"){p.med++;SFX.coin();MIDO.toast("💊 أخدت علاج");}
              else{inv.add(lt.w);curW=lt.w;p.w=lt.w;rWep();SFX.coin();MIDO.toast(`🔫 أخدت ${WEP[lt.w].n}!`);}
              loots.splice(i,1);
            }
          }

          // حركة وذكاء البوتات (بتضرب بعض + بتهرب من الزون + علاج)
          const aliveUnits=units.filter(u=>u.alive);
          for(const u of aliveUnits){
            if(Math.hypot(u.x-W/2,u.y-W/2)>zr)u.hp-=.12;
            if(u.hp<=0){u.alive=0;continue;}
            if(u.isP)continue;
            u.cd=Math.max(0,u.cd-1);
            if(u.hp<40&&u.med>0){u.med--;u.hp=Math.min(u.maxHp,u.hp+35);}
            const dZ=Math.hypot(u.x-W/2,u.y-W/2);
            // أقرب عدو
            let near=null,nd=330;
            for(const e of aliveUnits){if(e.team===u.team)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<nd){nd=d;near=e;}}
            if(dZ>zr-35){const a=Math.atan2(W/2-u.y,W/2-u.x);u.x+=Math.cos(a)*u.df.spd;u.y+=Math.sin(a)*u.df.spd;u.ang=a;}
            else if(near){
              const a=Math.atan2(near.y-u.y,near.x-u.x);u.ang=a;
              if(nd>140){u.x+=Math.cos(a)*u.df.spd;u.y+=Math.sin(a)*u.df.spd;}
              else{u.x+=Math.cos(a+Math.PI/2)*(u.id%2?1:-1)*1.1;u.y+=Math.sin(a+Math.PI/2)*(u.id%2?1:-1)*1.1;}
              if(u.cd<=0){fireUnit(u,a+(Math.random()-.5)*u.df.acc);u.cd=u.df.cd;}
            }else if(--u.mvT<=0){u.mvT=80+Math.random()*90;u.tx=W/2+(Math.random()-.5)*zr;u.ty=W/2+(Math.random()-.5)*zr;}
            else{const a=Math.atan2(u.ty-u.y,u.tx-u.x);u.x+=Math.cos(a)*u.df.spd*.7;u.y+=Math.sin(a)*u.df.spd*.7;}
            clampObs(u,11);
          }

          // الرصاص
          for(let i=buls.length-1;i>=0;i--){
            const b=buls[i];b.x+=b.vx;b.y+=b.vy;
            if(--b.l<=0||blds.some(r=>hitsRect(b.x,b.y,2,r))){buls.splice(i,1);continue;}
            for(const u of units){
              if(!u.alive||u.team===b.o.team)continue;
              if(Math.hypot(b.x-u.x,b.y-u.y)<13){
                u.hp-=b.dmg;buls.splice(i,1);
                if(u.alive&&u.hp<=0){
                  u.alive=0;
                  if(b.o.isP){kills++;feed=`💀 قتلت ${u.name} (${WEP[b.o.w].n})`;ftm=140;SFX.hit();}
                  else if(u.isP){end=1;MIDO.loss();}
                }
                break;
              }
            }
          }

          const enemiesLeft=units.filter(u=>u.alive&&u.team!==0).length;
          if(!p.alive&&!end){end=1;MIDO.loss();}
          else if(enemiesLeft===0&&!end){end=1;MIDO.win(`BOOYAH! كسبت ${mode==="br"?"الباتل رويال":"الماتش"} بـ ${kills} Kills! 🏆🔥`);}
        }

        // الرسم
        const ox=180-p.x,oy=180-p.y;
        ctx.fillStyle="#1f3b2c";ctx.fillRect(0,0,360,360);
        ctx.save();ctx.translate(ox,oy);
        // طرق
        ctx.fillStyle="#2f3542";ctx.fillRect(0,W/2-34,W,68);ctx.fillRect(W/2-34,0,68,W);
        // مباني
        blds.forEach(b=>{ctx.fillStyle=b.c;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeStyle="#0f172a";ctx.lineWidth=3;ctx.strokeRect(b.x,b.y,b.w,b.h);});
        // صخور
        ctx.fillStyle="#64748b";rocks.forEach(r=>{ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,Math.PI*2);ctx.fill();});
        // لوت
        loots.forEach(l=>{ctx.fillStyle=l.t==="med"?"#2ed573":WEP[l.w].c;ctx.fillRect(l.x-7,l.y-7,14,14);});
        // عربيات وموتوسيكلات
        veh.forEach(v=>{ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.a);ctx.fillStyle=v.moto?"#a855f7":"#e67e22";ctx.fillRect(v.moto?-14:-22,v.moto?-6:-12,v.moto?28:44,v.moto?12:24);ctx.restore();});
        // شجر
        trees.forEach(t=>{ctx.fillStyle="rgba(22,101,52,.78)";ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,Math.PI*2);ctx.fill();});
        // زون
        ctx.strokeStyle="#00e5ff";ctx.lineWidth=5;ctx.beginPath();ctx.arc(W/2,W/2,zr,0,Math.PI*2);ctx.stroke();
        // شخصيات
        for(const u of units)if(u.alive){
          ctx.fillStyle=u.skin;ctx.beginPath();ctx.arc(u.x,u.y,u.isP?12:11,0,Math.PI*2);ctx.fill();
          ctx.strokeStyle=u.isP?"#fff":u.team===0?"#00e5ff":"#000";ctx.lineWidth=2;ctx.stroke();
          if(!u.isP&&Math.hypot(u.x-p.x,u.y-p.y)<220){ctx.fillStyle="#000";ctx.fillRect(u.x-12,u.y-18,24,4);ctx.fillStyle=u.team===0?"#2ed573":"#ff4757";ctx.fillRect(u.x-12,u.y-18,24*(u.hp/u.maxHp),4);}
        }
        // رصاص
        buls.forEach(b=>{ctx.fillStyle=b.c;ctx.beginPath();ctx.arc(b.x,b.y,3,0,Math.PI*2);ctx.fill();});
        ctx.restore();

        // ميني ماب
        const ms=68,sx=ms/W;ctx.fillStyle="rgba(0,0,0,.6)";ctx.fillRect(6,6,ms,ms);
        ctx.strokeStyle="#00e5ff";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(6+W/2*sx,6+W/2*sx,zr*sx,0,Math.PI*2);ctx.stroke();
        ctx.fillStyle="#f5b942";ctx.fillRect(6+p.x*sx-2,6+p.y*sx-2,4,4);
        for(const u of units)if(u.alive&&!u.isP&&Math.hypot(u.x-p.x,u.y-p.y)<520){ctx.fillStyle=u.team===0?"#00e5ff":"#ff4757";ctx.fillRect(6+u.x*sx-1,6+u.y*sx-1,2.5,2.5);}

        if(ftm>0){ctx.fillStyle="rgba(0,0,0,.7)";ctx.fillRect(85,8,265,24);ctx.fillStyle="#f5b942";ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.fillText(feed,217,24);}
        const aliveCnt=units.filter(u=>u.alive).length,mm=String(Math.floor(secs/60)).padStart(2,"0"),ss=String(secs%60).padStart(2,"0");
        hud.textContent=`❤️ ${Math.max(0,Math.round(p.hp))} | 💊 ${p.med} | 👥 ${aliveCnt} | 💀 ${kills} | ⏱️ ${mm}:${ss} | 🔫 ${WEP[curW].n}`;
        raf=requestAnimationFrame(loop);
      }
      init();loop();MIDO.cleanup(()=>{cancelAnimationFrame(raf);document.removeEventListener("keydown",kd);document.removeEventListener("keyup",ku);});
    }
  });
})();
