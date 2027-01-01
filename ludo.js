/* Medo Zou — ludo.js (لودو 4 لاعبين PRO • جرافيك عالي • أنيميشن نط • نرد متحرك • نظام نقاط 🪙) */
(function () {
  "use strict";
  const U = window.U, SFX = window.SFX;

  // نظام النقاط المشترك (محفوظ تلقائياً في الحساب)
  window.MIDO_WALLET = window.MIDO_WALLET || {
    get() { return MIDO.load("coins", 200); },
    add(n) { const v = Math.max(0, this.get() + n); MIDO.save("coins", v); return v; },
    spend(n) {
      if (this.get() < n) return false;
      MIDO.save("coins", this.get() - n);
      return true;
    }
  };
  const W = window.MIDO_WALLET;

  // إزالة اللودو القديمة عشان متتكررش
  window.MIDO_GAMES = window.MIDO_GAMES.filter(g => g.id !== "ludo4" && g.id !== "ludo_pro");

  MIDO.reg({
    id: "ludo_pro",
    name: "لودو PRO (4 لاعبين)",
    icon: "🎲",
    desc: "جرافيك فخم • نرد متحرك • أنيميشن • نظام نقاط 🪙",
    tag: "4 لاعبين • PRO 🔥",
    start(stage, opts) {
      const NAMES = ["الأحمر", "الأخضر", "الأصفر", "الأزرق"];
      const EMO = ["🔴", "🟢", "🟡", "🔵"];
      const COL = ["#e63946", "#16a34a", "#eab308", "#0284c7"];
      const COL_L = ["#ff758f", "#4ade80", "#fde047", "#38bdf8"];
      const COL_D = ["#7f1d1d", "#14532d", "#713f12", "#0c4a6e"];

      const PATH = [
        [1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],
        [8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],
        [13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],
        [6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]
      ];
      const START = [0, 13, 26, 39];
      const SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
      const HOME = [
        [[1,7],[2,7],[3,7],[4,7],[5,7],[6.15,7]],
        [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6.15]],
        [[13,7],[12,7],[11,7],[10,7],[9,7],[7.85,7]],
        [[7,13],[7,12],[7,11],[7,10],[7,9],[7,7.85]]
      ];
      const BASE = [
        [[2,2],[4,2],[2,4],[4,4]],
        [[11,2],[13,2],[11,4],[13,4]],
        [[11,11],[13,11],[11,13],[13,13]],
        [[2,11],[4,11],[2,13],[4,13]]
      ];

      let humans = 4, tokens, turn, dice, rolled, rolling, moving, over, raf = null, timer = null;
      let animTok = null, particles = [], pulseT = 0, shakeT = 0;

      // شريط الإعدادات
      U.sel(opts, "اللاعبين:", [
        { v: 4, t: "4 أصحاب" }, { v: 3, t: "3 + بوت" }, { v: 2, t: "2 + 2 بوت" }, { v: 1, t: "إنت + 3 بوت" }
      ], humans, v => { humans = +v; reset(); });
      U.btn(opts, "🔄 إعادة", "", () => reset());

      // شريط الحالة والنقاط
      const topBar = U.add(stage, "div");
      topBar.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;padding:8px 12px;background:#10172b;border:1px solid rgba(255,255,255,.08);border-radius:12px";
      const statusEl = U.add(topBar, "div");
      statusEl.style.cssText = "font-weight:bold;font-size:14px";
      const coinEl = U.add(topBar, "div");
      coinEl.style.cssText = "font-weight:bold;color:#f5b942;font-size:14px";

      // كانفاس عالي الدقة (Retina)
      const SIZE = 360, PAD = 10, BOARD = SIZE - PAD * 2, CS = BOARD / 15;
      const cv = U.add(stage, "canvas");
      const DPR = Math.min(window.devicePixelRatio || 1, 2.5);
      cv.width = SIZE * DPR;
      cv.height = SIZE * DPR;
      cv.style.cssText = `width:100%;max-width:${SIZE}px;height:auto;border-radius:18px;box-shadow:0 16px 40px rgba(0,0,0,.55);cursor:pointer;display:block;margin:0 auto`;
      const ctx = cv.getContext("2d");
      ctx.scale(DPR, DPR);

      // لوحة النرد والمتجر
      const ctrl = U.add(stage, "div");
      ctrl.style.cssText = "display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px";
      const diceCv = U.add(ctrl, "canvas");
      diceCv.width = 58 * DPR; diceCv.height = 58 * DPR;
      diceCv.style.cssText = "width:58px;height:58px;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.45)";
      const dctx = diceCv.getContext("2d"); dctx.scale(DPR, DPR);

      const rollBtn = U.btn(ctrl, "🎲 ارمي النرد", "", () => startRoll());
      rollBtn.style.cssText += ";padding:12px 22px;font-size:15px";
      const rerollBtn = U.btn(ctrl, "🔄 إعادة رمي (80🪙)", "btn-secondary", () => buyReroll());
      rerollBtn.style.cssText += ";padding:11px 12px;font-size:12px";

      const isBot = p => p >= humans;
      const updateCoins = () => { coinEl.textContent = `🪙 ${W.get()}`; };

      function gridToPx(gx, gy) { return [PAD + gx * CS, PAD + gy * CS]; }
      function tokenPos(p, step, idx) {
        if (step === -1) return BASE[p][idx];
        if (step <= 50) { const [x, y] = PATH[(START[p] + step) % 52]; return [x + 0.5, y + 0.5]; }
        const [x, y] = HOME[p][Math.min(5, step - 51)];
        return [x + 0.5, y + 0.5];
      }
      function canMove(p, idx, d) {
        const s = tokens[p][idx];
        if (s === 56) return false;
        if (s === -1) return d === 6;
        return s + d <= 56;
      }

      function burst(px, py, color, n = 16) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, sp = 1.6 + Math.random() * 3.4;
          particles.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 2 + Math.random() * 3, life: 28, max: 28, color });
        }
      }

      function roundRect(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r); c.closePath();
      }

      function drawDice(val, angle = 0) {
        dctx.clearRect(0, 0, 58, 58);
        dctx.save();
        dctx.translate(29, 29); dctx.rotate(angle);
        const g = dctx.createLinearGradient(-26, -26, 26, 26);
        g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#dbeafe");
        roundRect(dctx, -26, -26, 52, 52, 12);
        dctx.fillStyle = g; dctx.fill();
        dctx.lineWidth = 2.5; dctx.strokeStyle = COL[turn]; dctx.stroke();

        const pips = {
          1: [[0,0]],
          2: [[-11,-11],[11,11]],
          3: [[-11,-11],[0,0],[11,11]],
          4: [[-11,-11],[11,-11],[-11,11],[11,11]],
          5: [[-11,-11],[11,-11],[0,0],[-11,11],[11,11]],
          6: [[-11,-12],[11,-12],[-11,0],[11,0],[-11,12],[11,12]]
        };
        dctx.fillStyle = val === 6 ? "#e63946" : "#0f172a";
        (pips[val] || pips[1]).forEach(([px, py]) => {
          dctx.beginPath(); dctx.arc(px, py, 4.4, 0, Math.PI * 2); dctx.fill();
        });
        dctx.restore();
      }

      function drawBoard() {
        // إطار خشبي فاخر
        const wood = ctx.createLinearGradient(0, 0, SIZE, SIZE);
        wood.addColorStop(0, "#8b5a2b"); wood.addColorStop(0.5, "#5c3a1e"); wood.addColorStop(1, "#3e2723");
        roundRect(ctx, 0, 0, SIZE, SIZE, 18); ctx.fillStyle = wood; ctx.fill();

        // أرضية كريمية ناعمة
        roundRect(ctx, PAD, PAD, BOARD, BOARD, 8); ctx.fillStyle = "#faf7f0"; ctx.fill();

        // قواعد الأربعة ألوان بتدرج وظل
        const corners = [[0,0],[9,0],[9,9],[0,9]];
        corners.forEach(([bx, by], p) => {
          const x = PAD + bx * CS, y = PAD + by * CS, sz = 6 * CS;
          const gr = ctx.createLinearGradient(x, y, x + sz, y + sz);
          gr.addColorStop(0, COL_L[p]); gr.addColorStop(1, COL[p]);
          ctx.fillStyle = gr; ctx.fillRect(x, y, sz, sz);
          ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, sz, sz);

          roundRect(ctx, x + CS * .78, y + CS * .78, CS * 4.44, CS * 4.44, 14);
          ctx.fillStyle = "#ffffff"; ctx.fill();
          ctx.strokeStyle = "rgba(0,0,0,.1)"; ctx.stroke();

          BASE[p].forEach(([gx, gy]) => {
            const [cx, cy] = gridToPx(gx, gy);
            ctx.beginPath(); ctx.arc(cx, cy, CS * .52, 0, Math.PI * 2);
            ctx.fillStyle = "#f1f5f9"; ctx.fill();
            ctx.lineWidth = 2.5; ctx.strokeStyle = COL[p]; ctx.stroke();
          });
        });

        // مسار اللعب
        PATH.forEach(([x, y], i) => {
          const px = PAD + x * CS, py = PAD + y * CS;
          const si = START.indexOf(i);
          ctx.fillStyle = si !== -1 ? COL_L[si] : (SAFE.has(i) ? "#e2e8f0" : "#ffffff");
          ctx.fillRect(px, py, CS, CS);
          ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1; ctx.strokeRect(px, py, CS, CS);
          if (SAFE.has(i)) {
            ctx.fillStyle = si !== -1 ? "#fff" : "#64748b";
            ctx.font = `bold ${CS * .62}px sans-serif`;
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("★", px + CS / 2, py + CS / 2 + 1);
          }
        });

        // ممرات الفوز الملونة
        HOME.forEach((arr, p) => {
          arr.forEach(([x, y], i) => {
            if (i === 5) return;
            const px = PAD + x * CS, py = PAD + y * CS;
            const g = ctx.createLinearGradient(px, py, px + CS, py + CS);
            g.addColorStop(0, COL_L[p]); g.addColorStop(1, COL[p]);
            ctx.fillStyle = g; ctx.fillRect(px, py, CS, CS);
            ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.strokeRect(px, py, CS, CS);
          });
        });

        // مثلث التاج في النص
        const midX = PAD + 7.5 * CS, midY = PAD + 7.5 * CS;
        const tris = [[6,6,6,9,0],[6,6,9,6,1],[9,6,9,9,2],[6,9,9,9,3]];
        tris.forEach(([a,b,c,d,p]) => {
          ctx.fillStyle = COL[p];
          ctx.beginPath(); ctx.moveTo(midX, midY);
          ctx.lineTo(PAD + a * CS, PAD + b * CS);
          ctx.lineTo(PAD + c * CS, PAD + d * CS);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
        });
        ctx.beginPath(); ctx.arc(midX, midY, CS * .56, 0, Math.PI * 2);
        ctx.fillStyle = "#f5b942"; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
        ctx.font = `${CS * .75}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("👑", midX, midY + 1);
      }

      function drawToken(px, py, p, scale = 1, movable = false, hop = 0) {
        const r = CS * .39 * scale;
        // ظل
        ctx.beginPath(); ctx.ellipse(px, py + r * .55, r * .92, r * .46, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fill();

        const ty = py - hop;
        // حلقة نبض لو القطعة قابلة للتحريك
        if (movable) {
          const pr = r + 3.5 + Math.sin(pulseT * .16) * 2.5;
          ctx.beginPath(); ctx.arc(px, ty, pr, 0, Math.PI * 2);
          ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2.6; ctx.stroke();
          ctx.beginPath(); ctx.arc(px, ty, pr - 1.2, 0, Math.PI * 2);
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2; ctx.stroke();
        }
        // جسم القطعة 3D
        const g = ctx.createRadialGradient(px - r * .3, ty - r * .35, r * .1, px, ty, r);
        g.addColorStop(0, COL_L[p]); g.addColorStop(0.65, COL[p]); g.addColorStop(1, COL_D[p]);
        ctx.beginPath(); ctx.arc(px, ty, r, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
        // لمعة بيضاء فوق
        ctx.beginPath(); ctx.arc(px - r * .28, ty - r * .28, r * .25, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,.65)"; ctx.fill();
      }

      function render() {
        pulseT++;
        ctx.save();
        if (shakeT > 0) {
          shakeT--;
          ctx.translate((Math.random() - .5) * 5, (Math.random() - .5) * 5);
        }
        ctx.clearRect(0, 0, SIZE, SIZE);
        drawBoard();

        // تجميع القطع عشان لو اتنين فوق بعض يتوزعوا شوية
        const posMap = {};
        for (let p = 0; p < 4; p++) for (let i = 0; i < 4; i++) {
          if (animTok && animTok.p === p && animTok.i === i) continue;
          const [gx, gy] = tokenPos(p, tokens[p][i], i);
          const key = `${gx.toFixed(1)}_${gy.toFixed(1)}`;
          (posMap[key] = posMap[key] || []).push({ p, i, gx, gy });
        }

        Object.values(posMap).forEach(arr => {
          arr.forEach((it, idx) => {
            const off = arr.length > 1 ? (idx - (arr.length - 1) / 2) * 5 : 0;
            const [px, py] = gridToPx(it.gx, it.gy);
            const mv = rolled && !moving && !isBot(turn) && it.p === turn && canMove(it.p, it.i, dice);
            drawToken(px + off, py, it.p, arr.length > 1 ? .82 : 1, mv, 0);
          });
        });

        // رسم القطعة اللي بتنط دلوقتي
        if (animTok) {
          const [px, py] = gridToPx(animTok.gx, animTok.gy);
          drawToken(px, py, animTok.p, 1.08, false, animTok.hop);
        }

        // الشظايا
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx; pt.y += pt.vy; pt.vy += .12; pt.life--;
          ctx.globalAlpha = Math.max(0, pt.life / pt.max);
          ctx.fillStyle = pt.color;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
          if (pt.life <= 0) particles.splice(i, 1);
        }
        ctx.restore();
        raf = requestAnimationFrame(render);
      }

      function updUI() {
        statusEl.style.color = COL_L[turn];
        statusEl.textContent = `دور ${EMO[turn]} ${NAMES[turn]}` + (dice ? ` • النرد: ${dice}` : "");
        rollBtn.disabled = over || rolled || rolling || moving || isBot(turn);
        rerollBtn.disabled = over || !rolled || rolling || moving || isBot(turn);
        updateCoins();
      }

      function buyReroll() {
        if (over || !rolled || rolling || moving || isBot(turn)) return;
        if (!W.spend(80)) return MIDO.toast("محتاج 80 🪙! اكسب أو كل قطع عشان تجمع نقاط.");
        rolled = false; dice = 0; updUI(); startRoll();
      }

      function startRoll() {
        if (over || rolled || rolling || moving) return;
        rolling = true; SFX.dice(); updUI();
        let ticks = 0;
        const spin = setInterval(() => {
          ticks++;
          const fv = 1 + Math.floor(Math.random() * 6);
          drawDice(fv, (Math.random() - .5) * .6);
          if (ticks >= 10) {
            clearInterval(spin);
            rolling = false;
            dice = 1 + Math.floor(Math.random() * 6);
            rolled = true;
            drawDice(dice, 0);
            updUI();

            const mv = [0,1,2,3].filter(i => canMove(turn, i, dice));
            if (!mv.length) {
              MIDO.toast(`${EMO[turn]} ${NAMES[turn]} جاب ${dice} — مفيش حركة`);
              timer = setTimeout(nextTurn, 700);
              return;
            }
            if (isBot(turn)) {
              const best = pickBotMove(turn, mv, dice);
              timer = setTimeout(() => moveToken(best), 420);
            } else if (mv.length === 1) {
              timer = setTimeout(() => moveToken(mv[0]), 380);
            } else {
              statusEl.textContent = `${EMO[turn]} ${NAMES[turn]} جاب ${dice} — اضغط على قطعة بتلمع!`;
            }
          }
        }, 48);
      }

      function pickBotMove(p, mv, d) {
        // البوت يفضل الأكل أو الخروج أو الوصول للبيت
        for (const i of mv) {
          const ns = tokens[p][i] === -1 ? 0 : tokens[p][i] + d;
          if (ns === 56) return i;
          if (ns <= 50) {
            const gp = (START[p] + ns) % 52;
            if (!SAFE.has(gp)) {
              for (let o = 0; o < 4; o++) if (o !== p)
                for (let j = 0; j < 4; j++)
                  if (tokens[o][j] >= 0 && tokens[o][j] <= 50 && (START[o] + tokens[o][j]) % 52 === gp) return i;
            }
          }
        }
        return mv.find(i => tokens[p][i] === -1) ?? mv[Math.floor(Math.random() * mv.length)];
      }

      function moveToken(idx) {
        if (!rolled || moving || over || !canMove(turn, idx, dice)) return;
        moving = true; updUI();
        const p = turn, startS = tokens[p][idx];
        const steps = startS === -1 ? [0] : Array.from({ length: dice }, (_, k) => startS + k + 1);
        let k = 0;

        function hopOne() {
          const from = tokenPos(p, k === 0 ? startS : steps[k - 1], idx);
          const to = tokenPos(p, steps[k], idx);
          let f = 0, frames = 8;
          function animF() {
            f++;
            const t = f / frames;
            animTok = { p, i: idx, gx: from[0] + (to[0] - from[0]) * t, gy: from[1] + (to[1] - from[1]) * t, hop: Math.sin(t * Math.PI) * 14 };
            if (f < frames) { timer = setTimeout(animF, 18); }
            else {
              animTok = null;
              tokens[p][idx] = steps[k];
              SFX.move();
              k++;
              if (k < steps.length) hopOne();
              else finishMove(p, idx, steps[steps.length - 1]);
            }
          }
          animF();
        }
        hopOne();
      }

      function finishMove(p, idx, s) {
        let extra = dice === 6;
        // أكل قطعة الخصم
        if (s >= 0 && s <= 50) {
          const gp = (START[p] + s) % 52;
          if (!SAFE.has(gp)) {
            for (let o = 0; o < 4; o++) if (o !== p) for (let j = 0; j < 4; j++) {
              const os = tokens[o][j];
              if (os >= 0 && os <= 50 && (START[o] + os) % 52 === gp) {
                const [gx, gy] = tokenPos(o, os, j);
                const [px, py] = gridToPx(gx, gy);
                burst(px, py, COL[o], 20);
                tokens[o][j] = -1; shakeT = 10; SFX.hit(); extra = true;
                if (!isBot(p)) { W.add(25); MIDO.toast(`💥 أكلت ${NAMES[o]}! +25 🪙`); }
                else MIDO.toast(`💥 ${NAMES[p]} أكل ${NAMES[o]}!`);
              }
            }
          }
        }
        // وصول قطعة لبيت الفوز
        if (s === 56) {
          const [gx, gy] = tokenPos(p, 56, idx);
          const [px, py] = gridToPx(gx, gy);
          burst(px, py, "#f5b942", 26);
          SFX.coin(); extra = true;
          if (!isBot(p)) { W.add(50); MIDO.toast("👑 قطعة وصلت الفوز! +50 🪙"); }
        }
        moving = false;
        if (tokens[p].every(v => v === 56)) {
          over = true; updUI();
          if (!isBot(p)) { W.add(150); updateCoins(); MIDO.win(`👑 ملك اللودو! ${NAMES[p]} كسب (+150 🪙)`); }
          else MIDO.loss();
          return;
        }
        if (extra) {
          rolled = false; dice = 0; updUI();
          if (isBot(p)) timer = setTimeout(startRoll, 550);
          else MIDO.toast("🔥 لفة زيادة! العب تاني");
        } else {
          nextTurn();
        }
      }

      function nextTurn() {
        turn = (turn + 1) % 4; rolled = false; dice = 0; updUI();
        if (isBot(turn) && !over) timer = setTimeout(startRoll, 550);
      }

      cv.onpointerdown = e => {
        if (!rolled || moving || over || isBot(turn)) return;
        const r = cv.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width) * SIZE;
        const my = ((e.clientY - r.top) / r.height) * SIZE;
        for (let i = 0; i < 4; i++) if (canMove(turn, i, dice)) {
          const [gx, gy] = tokenPos(turn, tokens[turn][i], i);
          const [px, py] = gridToPx(gx, gy);
          if (Math.hypot(mx - px, my - py) < CS * .85) return moveToken(i);
        }
      };

      function reset() {
        clearTimeout(timer);
        tokens = [[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];
        turn = 0; dice = 0; rolled = false; rolling = false; moving = false; over = false;
        animTok = null; particles = []; shakeT = 0;
        drawDice(6, 0); updUI();
      }

      reset(); render();
      MIDO.cleanup(() => { cancelAnimationFrame(raf); clearTimeout(timer); });
    }
  });
})();
