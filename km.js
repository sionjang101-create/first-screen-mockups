'use strict';
const G = [
  { k: 'tv',   n: '방송 프로그램', r: 16 / 9,   t: '16:9',   d: 6,    h: ['다음 주가', '기다려진다'], s: '첫 장면부터 채널을 돌리던 손을 멈추게 하는 방송 프로그램.' },
  { k: 'doc',  n: '다큐멘터리',   r: 2.39,     t: '2.39:1', d: 6,    h: ['끝까지', '따라간다'], s: '한 사람, 한 자리를 오래 지켜보는 다큐멘터리.' },
  { k: 'corp', n: '기업 홍보영상', r: 2,        t: '2:1',    d: 6,    h: ['회사가', '보인다'],   s: '긴 설명 대신 먼저 보여 주는 기업 홍보영상.' },
  { k: 'ad',   n: '광고',         r: 9 / 16,   t: '9:16',   d: 3.75, h: ['짧아도', '남는다'],     s: '손안의 화면에서 끝까지 보게 하는 광고.' }];
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = matchMedia('(max-width:760px)');
const room = $('.room'), frame = $('#frame'), h1 = $('h1.head'), over = $('.over'), ratio = $('#ratio'), track = $('#track'), ph = $('#ph'), shade = $('.shade'), tc = $('#tc'), play = $('#play');
const vids = G.map(g => $(`video[data-k=${g.k}]`)), total = G.reduce((a, g) => a + g.d, 0);
let cur = -1, on = !still, box = null, aim = null, drag = false;

const clips = $('.clips');
G.forEach((g, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'clip'; b.setAttribute('role', 'tab'); b.style.flex = `${g.d} 1 0`;
  b.innerHTML = `<i style="background-image:url(img/${g.k}_s.jpg)"></i><span>${phone.matches ? g.n.replace(' 프로그램', '').replace('기업 홍보영상', '기업 홍보').replace('멘터리', '') : g.n}</span>`;
  b.setAttribute('aria-label', g.n);
  b.onkeydown = e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); const j = (i + s + G.length) % G.length; go(j, 0); clips.children[j].focus(); } };
  b.onclick = e => { if (e.detail === 0) go(i, 0); };          // 키보드로 눌렀을 때. 마우스는 아래 끌기가 처리
  clips.append(b);
});

function target() {                                             // 장르의 화면 비율대로 창 크기를 정한다
  const g = G[cur], W = room.clientWidth, H = room.clientHeight, m = phone.matches;
  const lh = h1.offsetHeight / 2, room_ = H - 96;                // 휴대폰에서는 제목이 창 아래쪽에 걸쳐 함께 움직인다
  const maxW = m ? W : W * (g.r >= 2 ? .82 : .74), maxH = m ? room_ - lh * 2.2 : H - 4;
  let w = maxW, h = w / g.r; if (h > maxH) { h = maxH; w = h * g.r; }
  if (!m && g.r > 1) { const o = h1.offsetWidth - (W - w); if (o > 0 && o < lh * .6) { w -= o + 24; h = w / g.r; } }   // 글자가 살짝만 걸치면 아예 떼어 놓는다
  if (!m && g.r >= 2 && h1.offsetWidth > W - w) {                // 창 경계를 둘째와 셋째 글자 사이에 맞춘다
    const q = document.createRange(), n = h1.querySelector('.l1').firstChild; q.setStart(n, 2); q.setEnd(n, 3);
    const k = q.getBoundingClientRect().left - h1.getBoundingClientRect().left + h1.offsetLeft + lh * .012, w2 = W - k; if (w2 / g.r <= maxH) { w = w2; h = w / g.r; }
  }
  const x = m ? W - w : W - w - (g.r < 1 ? W * .27 : 0), y = m ? Math.max(0, (room_ - h - lh * 2.2) / 2) : (H - h) / 2;
  return { x, y, w, h };
}
function paint() {
  const b = box; frame.style.transform = `translate(${b.x}px,${b.y}px)`; frame.style.width = b.w + 'px'; frame.style.height = b.h + 'px';
  h1.style.top = phone.matches ? b.y + b.h + 14 + 'px' : '';
  const r = room.getBoundingClientRect(), t = h1.getBoundingClientRect();
  over.style.transform = `translate(${t.left - r.left - b.x}px,${t.top - r.top - b.y}px)`;   // 같은 글자를 창 안에서는 흰색으로
  const m = phone.matches; shade.style.opacity = m ? 0 : Math.max(0, Math.min(1, (t.left + h1.offsetWidth - r.left - b.x) / 60));   // 글자가 겹칠 때만 그늘
  ratio.style.transform = m ? `translate(${b.x + 10}px,${b.y + 8}px)` : `translate(${b.x + b.w - 14}px,${b.y + b.h - 32}px) translateX(-100%)`; ratio.style.color = '#fff';
  $('#say').style.maxWidth = m ? '' : Math.max(190, aim.x - 22) + 'px';   // 설명 글이 창에 걸리지 않게
}
function go(i, sec, keep) {
  if (i !== cur) {
    cur = i; const g = G[i];
    vids.forEach((v, j) => { v.classList.toggle('on', j === i); if (j !== i) v.pause(); });
    $$('.l1').forEach(e => e.textContent = g.h[0]); $$('.l2').forEach(e => e.textContent = g.h[1]);
    $('#say').textContent = g.s; ratio.textContent = g.t;
    [...clips.children].forEach((c, j) => { c.setAttribute('aria-selected', j === i); c.tabIndex = j === i ? 0 : -1; });
    aim = target(); if (!box || still) box = { ...aim };
  }
  const v = vids[i]; if (!keep) { const s = Math.min(sec, G[i].d - .05); if (Math.abs(v.currentTime - s) > .02) v.currentTime = s; }
  if (on && !drag) v.play().catch(e => { if (e.name === 'NotAllowedError') { on = false; state(); } });
}
function state() { play.toggleAttribute('data-off', !on); play.setAttribute('aria-label', on ? '일시 정지' : '재생'); }
const geo = i => { const c = clips.children[i]; return [c.offsetLeft, c.offsetWidth]; };
function at(x) {                                                // 타임라인의 한 점 → 장르와 시각
  for (let i = G.length - 1; i >= 0; i--) { const [l, w] = geo(i); if (x >= l || i === 0) return go(i, Math.max(0, Math.min(1, (x - l) / w)) * G[i].d); }
}
let last = 0;
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (box && aim) { let mv = 0; for (const k of ['x', 'y', 'w', 'h']) { const e = aim[k] - box[k]; mv += Math.abs(e); box[k] += e * (1 - Math.exp(-dt * 8.5)); } if (mv > .2) paint(); else if (mv) { box = { ...aim }; paint(); } }
  const v = vids[cur], g = G[cur]; let s = Math.min(v.currentTime, g.d);
  if (on && !drag && v.currentTime >= g.d - .08) { go((cur + 1) % G.length, 0); s = 0; }
  const [l, w] = geo(cur), x = l + s / g.d * w; ph.style.transform = `translateX(${x}px)`;
  const all = G.slice(0, cur).reduce((a, q) => a + q.d, 0) + s, f = Math.floor(all * 30);
  tc.textContent = [Math.floor(f / 1800), Math.floor(f / 30) % 60, f % 30].map(n => String(n).padStart(2, '0')).join(':');
  if (!(f % 15)) { ph.setAttribute('aria-valuenow', Math.round(all / total * 100)); ph.setAttribute('aria-valuetext', `${g.n} ${s.toFixed(1)}초`); }
  requestAnimationFrame(tick);
}
track.addEventListener('pointerdown', e => { if (e.button) return; drag = true; track.setPointerCapture(e.pointerId); vids[cur].pause(); at(e.clientX - track.getBoundingClientRect().left); $('.hint').style.visibility = 'hidden'; });
track.addEventListener('pointermove', e => { if (drag) at(e.clientX - track.getBoundingClientRect().left); });
for (const n of ['pointerup', 'pointercancel']) track.addEventListener(n, () => { if (!drag) return; drag = false; if (on) vids[cur].play().catch(() => {}); });
ph.onkeydown = e => { const s = { ArrowRight: .5, ArrowLeft: -.5 }[e.key]; if (!s) return; e.preventDefault(); let t = vids[cur].currentTime + s, i = cur; if (t >= G[i].d) { i = (i + 1) % 4; t = 0; } else if (t < 0) { i = (i + 3) % 4; t = G[i].d - .6; } go(i, t); };
play.onclick = () => { on = !on; state(); on ? vids[cur].play() : vids[cur].pause(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) vids[cur].pause(); else if (on) vids[cur].play().catch(() => {}); });
let tt; $$('[data-soon]').forEach(b => b.onclick = () => { const t = $('#toast'); t.textContent = '첫 화면 시안이라 다음 화면은 아직 없습니다.'; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); });
new ResizeObserver(() => { if (cur < 0) return; aim = target(); box = { ...aim }; paint(); }).observe(room);
document.fonts.ready.then(() => box && paint());
state(); go(Math.max(0, G.findIndex(g => '#' + g.k === location.hash)), 0); paint(); requestAnimationFrame(tick);
