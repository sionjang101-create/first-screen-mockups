'use strict';
const C = [
  { k: 'anniv',    n: '창립기념식',  c: '#ffb877', led: '우리의<br>서른 번째 해', s: '지나온 해를 한 겹씩 쌓아 무대에 올립니다.' },
  { k: 'award',    n: '시상식',      c: '#ffcf8f', led: '이제, 이름을 <br>부르겠습니다', s: '이름이 불리는 몇 초에 빛과 음악을 모읍니다.' },
  { k: 'vision',   n: '비전 선포식', c: '#8cc4ff', led: '다음 십 년을 <br>켭니다', s: '버튼을 누르는 순간 무대 전체가 바뀝니다.' },
  { k: 'official', n: '공식행사',    c: '#f1e7d6', led: '지금부터<br>시작하겠습니다', s: '식순과 의전을 차분하게 이어 갑니다.' }];
const GEO = { w: { led: [.15789, .23801, .84211, .59357], a: 16 / 9, p: .42 }, m: { led: [.1092, .22845, .8908, .68534], a: 9 / 16, p: .30 } };
const CLOSE = { w: [-.08036, .03492, 1.08036, .6381], m: [-.06667, .05, 1.06667, .7125] };   // 시상식은 트로피 앞으로 다가간 사진
const $ = s => document.querySelector(s), hall = $('#hall'), box = $('.cues'), tallQ = matchMedia('(max-aspect-ratio:4/5)'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let cur = -1, busy = null, auto = 0, spot = null;

C.forEach((c, i) => {
  const s = document.createElement('div'); s.className = 'scene lit'; s.dataset.k = c.k;
  s.innerHTML = `<picture><source media="(max-aspect-ratio:4/5)" srcset="img/m_${c.k}.jpg"><img src="img/w_${c.k}.jpg" alt=""></picture><div class="led"><p>${c.led}</p></div>`;
  if (c.k === 'vision') {                                        // 단추 → 해 → 글자 순서로 켜진다
    let n = 0; const ch = [...c.led.replace('<br>', '|')].map(x => x === '|' ? '<br>' : x === ' ' ? ' ' : `<b style="--i:${Math.abs(n++ - 3.5)}">${x}</b>`).join('');
    const art = cl => `<picture class="${cl}"><source media="(max-aspect-ratio:4/5)" srcset="img/earth_m.jpg"><img src="img/earth_w.jpg" alt=""></picture>`;
    s.innerHTML = `<div class="cam"><picture><source media="(max-aspect-ratio:4/5)" srcset="img/m_vision.jpg"><img src="img/w_vision.jpg" alt=""></picture><i class="orb"></i><div class="led">${art('night')}${art('day')}<i class="sun"></i><i class="ray"></i><p>${ch}</p></div></div>`;
  }
  c.el = s; hall.append(s);
  const b = document.createElement('button'); b.type = 'button'; b.textContent = c.n; b.setAttribute('aria-pressed', 'false'); b.onclick = () => light(i); c.b = b; box.append(b);
});
function fit() {                                                // 사진을 화면에 채운 뒤 LED 자리에 글자를 맞춘다
  const g = tallQ.matches ? GEO.m : GEO.w, W = innerWidth, H = innerHeight, s = Math.max(W / g.a, H), w = s * g.a, x = (W - w) / 2, y = (H - s) * g.p;
  C.forEach(q => { const [a, b, c, d] = q.k === 'award' ? CLOSE[tallQ.matches ? 'm' : 'w'] : g.led; const l = q.el.querySelector('.led').style; l.left = x + a * w + 'px'; l.top = y + b * s + 'px'; l.width = (c - a) * w + 'px'; l.height = (d - b) * s + 'px';
    if (q.k === 'vision') {                                      // LED가 화면 폭을 넘칠 때까지 다가간다
      const lw = (c - a) * w, lh = (d - b) * s, tall = tallQ.matches, z = tall ? W * 1.1 / lw : Math.max(W / lw, Math.min(W * 1.2 / lw, H * .62 / lh)), v = q.el.firstElementChild.style;
      v.setProperty('--z', z); v.setProperty('--ox', x + (a + c) / 2 * w + 'px'); v.setProperty('--oy', y + b * s + 'px'); v.setProperty('--dy', (tall ? H * .10 : -H * .025) - y - b * s + 'px');
      const o = q.el.querySelector('.orb').style; o.left = x + w / 2 + 'px'; o.top = y + d * s + lh * .02 + 'px'; o.width = lw * .13 + 'px';
    } });
}
function light(i, px, py) {
  clearTimeout(auto); if (i === cur) return; const c = C[i], el = c.el; stopSpot(); cur = i;
  clearTimeout(busy); C.forEach(q => { if (q !== c) { q.el.classList.remove('spot'); } });
  el.classList.remove('done', 'open'); el.style.transition = 'none'; el.style.setProperty('--r', '0px'); hall.append(el);
  el.style.setProperty('--x', (px ?? innerWidth / 2) + 'px'); el.style.setProperty('--y', (py ?? innerHeight * .4) + 'px'); el.offsetWidth;
  el.style.transition = ''; el.style.removeProperty('--r'); el.classList.add('open');
  busy = setTimeout(() => { el.classList.add('done'); C.forEach(q => { if (q !== c) { q.el.classList.remove('done', 'open'); q.el.style.setProperty('--r', '0px'); } }); }, still ? 0 : 1550);
  C.forEach(q => q.b.setAttribute('aria-pressed', q === c)); $('#say').textContent = c.s; document.body.classList.add('on'); document.documentElement.style.setProperty('--lit', c.c);
}
// 처음에는 어두운 행사장에 핀 조명 하나만 움직인다
const el0 = C[0].el; let tx = innerWidth * .2, ty = innerHeight * .75, x = tx, y = ty, own = false, t0 = performance.now(), R = () => Math.max(120, Math.min(innerWidth, innerHeight) * .24);
function spin(now) {
  if (cur >= 0) return; const t = (now - t0) / 1000;
  if (!own) { tx = innerWidth * (.5 + .36 * Math.sin(t * .9 - 1.2)); ty = innerHeight * (.60 + .13 * Math.cos(t * 1.3)); }
  x += (tx - x) * .12; y += (ty - y) * .12; el0.style.setProperty('--x', x + 'px'); el0.style.setProperty('--y', y + 'px'); el0.style.setProperty('--r', Math.min(1, t / .6) * R() + 'px'); spot = requestAnimationFrame(spin);
}
function stopSpot() { cancelAnimationFrame(spot); }
addEventListener('pointermove', e => { if (cur < 0 && e.pointerType === 'mouse') { if (!own) { own = true; clearTimeout(auto); auto = setTimeout(() => light(0, x, y), 6000); } tx = e.clientX; ty = e.clientY; } });
hall.addEventListener('click', e => light((cur + 1) % C.length, e.clientX, e.clientY));
addEventListener('resize', fit); tallQ.addEventListener('change', fit); fit();
const hs = C.findIndex(c => '#' + c.k === location.hash);
const ready = i => Promise.race([C[i].el.querySelector('img').decode().catch(() => {}), new Promise(r => setTimeout(r, 6000))]);   // 사진이 온 뒤에 불을 켠다
if (still || hs >= 0) ready(Math.max(0, hs)).then(() => light(Math.max(0, hs)));
else { spot = requestAnimationFrame(spin); ready(0).then(() => { if (cur < 0 && !own) auto = setTimeout(() => light(0, x, y), 4200); }); }
let tt; document.querySelectorAll('[data-soon]').forEach(b => b.onclick = () => { const t = $('#toast'); t.textContent = '첫 화면 시안이라 다음 화면은 아직 없습니다.'; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); });
