/* Medo Zou — pubg.js (3D FPS بتحكم تاتش كامل بدون أسهم — جويستيك + دوران بالصباعين!) */
(function(){
  const U=window.U,SFX=window.SFX;
  const WEP=[
    {id:0,n:"AKM",dmg:28,cd:11,fov:72,c:0xf5b942,len:.9,w:.09,spread:.018,pel:1},
    {id:1,n:"شوت جن",dmg:18,cd:28,fov:72,c:0xf97316,len:.75,w:.12,spread:.11,pel:5},
    {id:2,n:"قناص AWM",dmg:95,cd:40,fov:32,c:0x9333ea,len:1.2,w:.07,spread:.002,pel:1}
  ];
  const SKINS=[0xff4757,0xe84393,0x0984e3,0x6c5ce7,0xe17055,0xfdcb6e,0x00b894,0x3b82f6];
  const DIFFS=[{acc:.22,cd:65,spd:.07},{acc:.13,cd:48,spd:.09},{acc:.07,cd:36,spd:.11}];

  function loadThree(cb){
    if(window.THREE)return cb();
    const s=document.createElement("script");
    s.src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.onload=cb;
    s.onerror=()=>MIDO.toast("تأكد من وجود إنترنت لتحميل محرك الـ 3D!");
    document.head.appendChild(s);
  }

  MIDO.reg({
    id:"medo_pubg_3d",name:"ميدو باتل رويال 3D",icon:"🎯",desc:"3D FPS • تحكم تاتش كامل زي ببجي!",tag:"3D Touch 🔥",
    start(stage,opts){
      const wait=U.add(stage,"div","muted","⏳ جاري تحميل محرك الـ 3D...");
      loadThree(()=>{wait.remove();start3D(stage,opts);});
    }
  });

  function start3D(stage,opts){
    let mode="br",enemyCnt=18,curW=0,scoped=0,raf=null,dead=0,kills=0,hp=100,meds=3,shield=240,fireCd=0,zoneR=68;
    let yaw=0,pitch=0,joyX=0,joyY=0,ks={},fireHold=0,recoil=0,flashT=0;
    const W=130,half=W/2;

    U.sel(opts,"الوضع:",[{v:"br",t:"باتل رويال (18)"},{v:"big",t:"باتل رويال (32)"},{v:"1v1",t:"1 ضد 1"}],mode,v=>{mode=v;reset();});
    U.btn(opts,"🔄 جديد","",()=>reset());

    const hud=U.add(stage,"div","muted","");hud.style.cssText="font-size:12px;font-weight:bold;margin-bottom:5px";
    const box=U.add(stage,"div");box.style.cssText="position:relative;width:100%;max-width:420px;height:330px;margin:0 auto;border-radius:14px;overflow:hidden;background:#0a1220;touch-action:none";
    const cross=U.add(box,"div","","+");cross.style.cssText="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#00e5ff;font-size:22px;font-weight:bold;pointer-events:none;text-shadow:0 0 4px #000";
    const scopeRing=U.add(box,"div");scopeRing.style.cssText="position:absolute;inset:0;border:48px solid rgba(0,0,0,.88);border-radius:50%;pointer-events:none;display:none";
    const hitMark=U.add(box,"div");hitMark.style.cssText="position:absolute;inset:0;box-shadow:inset 0 0 38px rgba(255,0,0,0);pointer-events:none;transition:.1s";
    const hint=U.add(box,"div","","الشمال: حركة | اليمين: لف");hint.style.cssText="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);font-size:10px;background:rgba(0,0,0,.45);padding:2px 8px;border-radius:10px;color:#fff;pointer-events:none";

    // جويستيك عائم شفاف يظهر تحت الصباع الشمال
    const jBase=U.add(box,"div");jBase.style.cssText="position:absolute;width:88px;height:88px;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:rgba(0,0,0,.25);display:none;pointer-events:none;transform:translate(-50%,-50%)";
    const jKnob=U.add(jBase,"div");jKnob.style.cssText="position:absolute;left:50%;top:50%;width:36px;height:36px;border-radius:50%;background:rgba(245,185,66,.85);transform:translate(-50%,-50%)";

    // أزرار سريعة أسفل الشاشة (بدون أسهم)
    const wb=U.add(stage,"div","btn-row");wb.style.cssText="justify-content:center;gap:6px;margin-top:8px";
    function rWep(){wb.innerHTML="";WEP.forEach(w=>{const b=U.add(wb,"button","btn "+(curW===w.id?"":"btn-secondary"),w.n);b.style.cssText="padding:5px 10px;font-size:12px";b.onclick=()=>{curW=w.id;scoped=0;updGun();SFX.click();rWep();};});}
    const cb=U.add(stage,"div","btn-row");cb.style.cssText="justify-content:center;gap:8px;margin-top:7px";
    const fb=U.add(cb,"button","btn","🔥 إطلاق");fb.style.cssText="padding:12px 24px;font-size:15px;touch-action:none";
    fb.onpointerdown=e=>{e.preventDefault();fireHold=1;shoot();};
    fb.onpointerup=fb.onpointerleave=fb.onpointercancel=()=>fireHold=0;
    const sb=U.add(cb,"button","btn btn-secondary","🔭 سكوب");sb.style.padding="12px 14px";sb.onclick=()=>{scoped=!scoped;updScope();SFX.click();};
    const hb=U.add(cb,"button","btn btn-success","💊 علاج");hb.style.padding="12px 14px";hb.onclick=()=>{if(meds>0&&hp<100){meds--;hp=Math.min(100,hp+40);SFX.coin();}};

    const scene=new THREE.Scene();
    scene.background=new THREE.Color(0x6fb6ff);
    scene.fog=new THREE.FogExp2(0x7cc0ff,.0085);
    const CW=Math.min(420,Math.max(320,box.clientWidth||360)),CH=330;
    const camera=new THREE.PerspectiveCamera(72,CW/CH,.1,260);
    scene.add(camera);

    const renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.setSize(CW,CH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
    renderer.domElement.style.cssText="width:100%;height:100%;display:block";
    box.insertBefore(renderer.domElement,box.firstChild);

    scene.add(new THREE.HemisphereLight(0xdff0ff,0x355c32,.9));
    const sun=new THREE.DirectionalLight(0xfff4d6,.95);sun.position.set(40,65,30);scene.add(sun);

    const ground=new THREE.Mesh(new THREE.PlaneGeometry(W+40,W+40),new THREE.MeshLambertMaterial({color:0x3f7a38}));
    ground.rotation.x=-Math.PI/2;scene.add(ground);
    const roadM=new THREE.MeshLambertMaterial({color:0x333945});
    const r1=new THREE.Mesh(new THREE.PlaneGeometry(W,7),roadM);r1.rotation.x=-Math.PI/2;r1.position.y=.03;scene.add(r1);
    const r2=new THREE.Mesh(new THREE.PlaneGeometry(7,W),roadM);r2.rotation.x=-Math.PI/2;r2.position.y=.03;scene.add(r2);

    // السلاح 3D
    const gunG=new THREE.Group();
    const gunBody=new THREE.Mesh(new THREE.BoxGeometry(.11,.13,.9),new THREE.MeshLambertMaterial({color:0x1e293b}));
    const gunAccent=new THREE.Mesh(new THREE.BoxGeometry(.12,.06,.35),new THREE.MeshLambertMaterial({color:0xf5b942}));
    gunAccent.position.set(0,.04,.1);
    const flash=new THREE.Mesh(new THREE.SphereGeometry(.09,6,6),new THREE.MeshBasicMaterial({color:0xffe066}));
    flash.position.set(0,.02,-.55);flash.visible=false;
    gunG.add(gunBody,gunAccent,flash);gunG.position.set(.28,-.26,-.52);camera.add(gunG);

    function updGun(){const w=WEP[curW];gunBody.scale.set(w.w/.11,1,w.len/.9);gunAccent.material.color.setHex(w.c);flash.position.z=-w.len*.62;updScope();}
    function updScope(){camera.fov=scoped?WEP[curW].fov:72;camera.updateProjectionMatrix();scopeRing.style.display=(scoped&&curW===2)?"block":"none";gunG.visible=!(scoped&&curW===2);}

    const zoneMesh=new THREE.Mesh(new THREE.CylinderGeometry(1,1,28,36,1,true),new THREE.MeshBasicMaterial({color:0x00e5ff,transparent:true,opacity:.26,side:THREE.DoubleSide}));
    zoneMesh.position.y=14;scene.add(zoneMesh);

    const walls=[],bots=[],lootObjs=[],worldGroup=new THREE.Group();scene.add(worldGroup);
    function clearWorld(){while(worldGroup.children.length)worldGroup.remove(worldGroup.children[0]);walls.length=0;bots.length=0;lootObjs.length=0;}
    function mkBuilding(x,z,w,h,d,col){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:col}));m.position.set(x,h/2,z);worldGroup.add(m);const rf=new THREE.Mesh(new THREE.BoxGeometry(w+.4,.4,d+.4),new THREE.MeshLambertMaterial({color:0x1e293b}));rf.position.set(x,h+.2,z);worldGroup.add(rf);walls.push({x,z,hw:w/2,hd:d/2});}
    function mkTree(x,z){const tr=new THREE.Mesh(new THREE.CylinderGeometry(.3,.45,2.6,6),new THREE.MeshLambertMaterial({color:0x6d4c41}));tr.position.set(x,1.3,z);worldGroup.add(tr);const lf=new THREE.Mesh(new THREE.ConeGeometry(2.1,4.6,7),new THREE.MeshLambertMaterial({color:0x1b5e20}));lf.position.set(x,4.2,z);worldGroup.add(lf);walls.push({x,z,hw:.6,hd:.6});}
    function mkBot(x,z,id){
      const g=new THREE.Group(),sk=SKINS[id%SKINS.length];
      const body=new THREE.Mesh(new THREE.BoxGeometry(.85,1.2,.48),new THREE.MeshLambertMaterial({color:sk}));body.position.y=1.3;
      const head=new THREE.Mesh(new THREE.BoxGeometry(.55,.55,.55),new THREE.MeshLambertMaterial({color:0xf1c27d}));head.position.y=2.2;
      const helm=new THREE.Mesh(new THREE.BoxGeometry(.62,.28,.62),new THREE.MeshLambertMaterial({color:0x1e293b}));helm.position.y=2.45;
      const legL=new THREE.Mesh(new THREE.BoxGeometry(.32,.85,.35),new THREE.MeshLambertMaterial({color:0x1e293b}));legL.position.set(-.22,.42,0);
      const legR=legL.clone();legR.position.x=.22;
      const bGun=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.75),new THREE.MeshLambertMaterial({color:0x111827}));bGun.position.set(.45,1.4,.4);
      const hpBg=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.14),new THREE.MeshBasicMaterial({color:0x000000,side:THREE.DoubleSide}));hpBg.position.y=2.95;
      const hpFg=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.1),new THREE.MeshBasicMaterial({color:0xff4757,side:THREE.DoubleSide}));hpFg.position.set(0,2.95,.01);
      g.add(body,head,helm,legL,legR,bGun,hpBg,hpFg);g.position.set(x,0,z);worldGroup.add(g);
      return{g,legL,legR,hpFg,hpBg,hp:100,alive:1,cd:45+Math.random()*60,df:DIFFS[id%DIFFS.length],ph:Math.random()*6,hitMeshes:[body,head,helm,legL,legR],id};
    }
    const blocked=(x,z,r)=>{if(Math.abs(x)>half-1||Math.abs(z)>half-1)return 1;for(const w of walls)if(Math.abs(x-w.x)<w.hw+r&&Math.abs(z-w.z)<w.hd+r)return 1;return 0;};

    function reset(){
      clearWorld();dead=0;kills=0;hp=100;meds=3;shield=240;fireCd=0;zoneR=68;yaw=0;pitch=0;scoped=0;joyX=joyY=0;
      camera.position.set(0,1.75,0);
      const bc=[0x64748b,0x94a3b8,0x8d6e63,0x475569];
      for(let i=0;i<14;i++){const x=(Math.random()-.5)*(W-26),z=(Math.random()-.5)*(W-26);if(Math.hypot(x,z)<12)continue;mkBuilding(x,z,6+Math.random()*6,4.5+Math.random()*4,6+Math.random()*6,bc[i%4]);}
      for(let i=0;i<28;i++){const x=(Math.random()-.5)*(W-16),z=(Math.random()-.5)*(W-16);if(Math.hypot(x,z)<8)continue;mkTree(x,z);}
      for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),new THREE.MeshLambertMaterial({color:0x2ed573}));m.position.set((Math.random()-.5)*(W-20),.7,(Math.random()-.5)*(W-20));worldGroup.add(m);lootObjs.push(m);}
      enemyCnt=mode==="1v1"?1:mode==="big"?32:18;
      for(let i=0;i<enemyCnt;i++){let x,z;for(let t=0;t<30;t++){x=(Math.random()-.5)*(W-18);z=(Math.random()-.5)*(W-18);if(Math.hypot(x,z)>16&&!blocked(x,z,1.2))break;}bots.push(mkBot(x,z,i));}
      rWep();updGun();
    }

    // تحكم Multi-Touch (الشمال = جويستيك عائم | اليمين = دوران الكاميرا 360°)
    let moveId=null,lookId=null,jOx=0,jOy=0,lPx=0,lPy=0;
    const onTS=e=>{
      e.preventDefault();
      const rect=box.getBoundingClientRect();
      for(const t of e.changedTouches){
        const rx=t.clientX-rect.left,ry=t.clientY-rect.top;
        if(rx<rect.width*.48&&moveId===null){
          moveId=t.identifier;jOx=rx;jOy=ry;
          jBase.style.left=rx+"px";jBase.style.top=ry+"px";jBase.style.display="block";
          jKnob.style.transform="translate(-50%,-50%)";
        }else if(rx>=rect.width*.48&&lookId===null){
          lookId=t.identifier;lPx=t.clientX;lPy=t.clientY;
        }
      }
    };
    const onTM=e=>{
      e.preventDefault();
      const rect=box.getBoundingClientRect();
      for(const t of e.changedTouches){
        if(t.identifier===moveId){
          const dx=(t.clientX-rect.left)-jOx,dy=(t.clientY-rect.top)-jOy;
          const dist=Math.hypot(dx,dy),maxR=36,cl=Math.min(dist,maxR),ang=Math.atan2(dy,dx);
          const kx=Math.cos(ang)*cl,ky=Math.sin(ang)*cl;
          joyX=kx/maxR;joyY=ky/maxR;
          jKnob.style.transform=`translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
        }else if(t.identifier===lookId){
          const dx=t.clientX-lPx,dy=t.clientY-lPy;lPx=t.clientX;lPy=t.clientY;
          yaw-=dx*.007;pitch=Math.max(-.45,Math.min(.45,pitch-dy*.005));
        }
      }
    };
    const onTE=e=>{
      for(const t of e.changedTouches){
        if(t.identifier===moveId){moveId=null;joyX=joyY=0;jBase.style.display="none";}
        if(t.identifier===lookId)lookId=null;
      }
    };
    box.addEventListener("touchstart",onTS,{passive:false});
    box.addEventListener("touchmove",onTM,{passive:false});
    box.addEventListener("touchend",onTE);
    box.addEventListener("touchcancel",onTE);

    // دعم الكمبيوتر بالماوس و WASD
    let mDrag=0,mx0=0,my0=0;
    renderer.domElement.onmousedown=e=>{mDrag=1;mx0=e.clientX;my0=e.clientY;};
    window.onmousemove=e=>{if(!mDrag)return;yaw-=(e.clientX-mx0)*.005;pitch=Math.max(-.45,Math.min(.45,pitch-(e.clientY-my0)*.004));mx0=e.clientX;my0=e.clientY;};
    window.onmouseup=()=>mDrag=0;
    const kd=e=>{ks[e.key.toLowerCase()]=1;if(e.code==="Space")shoot();if("123".includes(e.key)){curW=+e.key-1;updGun();rWep();}};
    const ku=e=>ks[e.key.toLowerCase()]=0;
    document.addEventListener("keydown",kd);document.addEventListener("keyup",ku);

    const ray=new THREE.Raycaster(),center=new THREE.Vector2(0,0);
    function shoot(){
      if(dead||fireCd>0)return;
      const w=WEP[curW];fireCd=w.cd;recoil=.12;flashT=3;flash.visible=true;SFX.shoot();
      const tm=[];bots.forEach(b=>{if(b.alive)b.hitMeshes.forEach(m=>{m.userData.bot=b;tm.push(m);});});
      let got=0;
      for(let p=0;p<w.pel;p++){
        center.set((Math.random()-.5)*w.spread,(Math.random()-.5)*w.spread);
        ray.setFromCamera(center,camera);
        const h=ray.intersectObjects(tm,false);
        if(h.length&&h[0].distance<(curW===1?22:95)){
          const b=h[0].object.userData.bot;
          if(b&&b.alive){b.hp-=w.dmg;got=1;b.hpFg.scale.x=Math.max(0,b.hp/100);if(b.hp<=0){b.alive=0;b.g.visible=false;kills++;SFX.coin();MIDO.toast(`💀 قتلت بوت #${b.id+1}`);}}
        }
      }
      if(got)SFX.hit();
    }

    function loop(){
      if(!dead){
        if(shield>0)shield--;if(fireCd>0)fireCd--;if(fireHold)shoot();
        if(flashT>0&&--flashT===0)flash.visible=false;
        recoil*=.8;gunG.position.z=-.52+recoil;
        if(zoneR>14)zoneR-=.018;zoneMesh.scale.set(zoneR,1,zoneR);

        camera.rotation.order="YXZ";camera.rotation.y=yaw;camera.rotation.x=pitch;
        const f=((ks.w||ks.arrowup?1:0)-(ks.s||ks.arrowdown?1:0))-joyY;
        const s=((ks.d||ks.arrowright?1:0)-(ks.a||ks.arrowleft?1:0))+joyX;
        const spd=.22,fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
        const nx=camera.position.x+(fx*f+rx*s)*spd,nz=camera.position.z+(fz*f+rz*s)*spd;
        if(!blocked(nx,camera.position.z,.8))camera.position.x=nx;
        if(!blocked(camera.position.x,nz,.8))camera.position.z=nz;
        if(shield<=0&&Math.hypot(camera.position.x,camera.position.z)>zoneR)hp-=.08;

        for(let i=lootObjs.length-1;i>=0;i--){const m=lootObjs[i];m.rotation.y+=.04;if(Math.hypot(m.position.x-camera.position.x,m.position.z-camera.position.z)<2.2){meds++;worldGroup.remove(m);lootObjs.splice(i,1);SFX.coin();MIDO.toast("💊 علاج +1");}}

        let aliveB=0;
        for(const b of bots)if(b.alive){
          aliveB++;b.hpBg.lookAt(camera.position);b.hpFg.lookAt(camera.position);
          const dx=camera.position.x-b.g.position.x,dz=camera.position.z-b.g.position.z,d=Math.hypot(dx,dz);
          b.ph+=.14;b.legL.rotation.x=Math.sin(b.ph)*.5;b.legR.rotation.x=-Math.sin(b.ph)*.5;
          if(d>9&&d<55){const a=Math.atan2(dx,dz);b.g.rotation.y=a;const bx=b.g.position.x+Math.sin(a)*b.df.spd,bz=b.g.position.z+Math.cos(a)*b.df.spd;if(!blocked(bx,bz,.8)){b.g.position.x=bx;b.g.position.z=bz;}}
          else if(Math.hypot(b.g.position.x,b.g.position.z)>zoneR-4){const a=Math.atan2(-b.g.position.x,-b.g.position.z);b.g.rotation.y=a;b.g.position.x+=Math.sin(a)*b.df.spd;b.g.position.z+=Math.cos(a)*b.df.spd;}
          if(shield<=0&&d<36&&--b.cd<=0){b.cd=b.df.cd;if(Math.random()>b.df.acc*2){hp-=Math.max(4,10-d*.12);hitMark.style.boxShadow="inset 0 0 38px rgba(255,0,0,.65)";setTimeout(()=>hitMark.style.boxShadow="inset 0 0 38px rgba(255,0,0,0)",130);}}
        }
        if(hp<=0){dead=1;MIDO.loss();}else if(!aliveB){dead=1;MIDO.win(`BOOYAH 3D! ${kills} Kills 🏆🔥`);}
        hud.textContent=`❤️ ${Math.max(0,Math.round(hp))} | 💊 ${meds} | 👥 ${aliveB+1} | 💀 ${kills}${shield>0?" | 🛡️ درع":""}`;
      }
      renderer.render(scene,camera);
      raf=requestAnimationFrame(loop);
    }
    reset();loop();
    MIDO.cleanup(()=>{
      cancelAnimationFrame(raf);
      box.removeEventListener("touchstart",onTS);box.removeEventListener("touchmove",onTM);box.removeEventListener("touchend",onTE);box.removeEventListener("touchcancel",onTE);
      document.removeEventListener("keydown",kd);document.removeEventListener("keyup",ku);
      window.onmousemove=null;window.onmouseup=null;renderer.dispose();
    });
  }
})();
