// Every picture on the profile is drawn here. Plain SVG and CSS, no libraries.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let seed = 7;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r = (a, b) => +(a + R() * (b - a)).toFixed(1);
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const at = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${c}</g>`;
const txt = (x, y, s, size = 20, fill = '#fff', extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;
const mid = 'text-anchor="middle"';
const RED = '#d62f3f', GREEN = '#2f9e63', GOLD = '#ffcf5c', ICE = '#bfe6ee', SNOW = '#f7fbfb';
const COL = [RED, GOLD, '#4cc38a', '#6cc5e8', '#ff8a5c'];

const BASE = `text{font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-weight:700}
.fb{transform-box:fill-box}
.f{animation:fall linear infinite}@keyframes fall{from{transform:translate(0,var(--a))}to{transform:translate(var(--d),var(--b))}}
.tw{animation:tw 3s ease-in-out infinite}@keyframes tw{50%{opacity:.25}}
.leg{transform-box:fill-box;transform-origin:50% 0;animation:leg .32s ease-in-out infinite alternate}.leg.b{animation-delay:-.32s}
@keyframes leg{from{transform:rotate(-32deg)}to{transform:rotate(32deg)}}
.bob{animation:bob .64s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-5px)}}
.nose{animation:nose 1s ease-in-out infinite}@keyframes nose{50%{opacity:.35}}
.pf{transform-box:fill-box;transform-origin:50% 50%;animation:pf 4s linear infinite}@keyframes pf{from{transform:translate(0,0) scale(.4);opacity:.75}to{transform:translate(26px,-58px) scale(1.9);opacity:0}}
.win{animation:win 5s steps(1) infinite}@keyframes win{0%,100%{opacity:1}42%{opacity:.55}46%{opacity:1}71%{opacity:.7}74%{opacity:1}}`;

const snow = (n, H = 300, W = 840) => times(n, i => {
  const y = r(0, H), l = i % 3, s = [1.4, 2.3, 3.6][l];
  return `<circle class="f" cx="${r(-20, W)}" cy="${y}" r="${s}" fill="#fff" opacity="${[.5, .75, .95][l]}" style="--a:${(-y - 10).toFixed(0)}px;--b:${(H - y + 10).toFixed(0)}px;--d:${r(-15, 45)}px;animation-duration:${[15, 10, 7][l] + r(0, 3)}s;animation-delay:-${r(0, 18)}s"/>`;
});
const stars = (n, H = 160) => times(n, () => `<circle class="tw" cx="${r(5, 835)}" cy="${r(5, H)}" r="${r(.7, 1.9)}" fill="#fff" style="animation-delay:-${r(0, 3)}s"/>`);
const sky = (a, b, H = 300) => `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="840" height="${H}" fill="url(#sky)"/>`;
const NIGHT = (H = 300) => sky('#0d2740', '#2c6675', H);
const ground = (y, H = 300, c = SNOW) => `<path d="M0 ${y + 12} Q180 ${y - 16} 400 ${y + 6} T840 ${y} V${H} H0Z" fill="${c}"/>`;

const pine = (c = '#1f7a52', d = '#155b3d') => `<rect x="-5" y="-12" width="10" height="13" fill="#6b4028"/>` +
  [[0, 34, 42], [26, 28, 38], [48, 21, 36]].map(([y, w, h]) =>
    `<path d="M0 ${-10 - y - h} Q${w * .35} ${-10 - y - h * .4} ${w} ${-10 - y} Q0 ${-2 - y} ${-w} ${-10 - y} Q${-w * .35} ${-10 - y - h * .4} 0 ${-10 - y - h}Z" fill="${c}"/><path d="M0 ${-10 - y - h} Q${w * .35} ${-10 - y - h * .4} ${w} ${-10 - y} Q${w * .5} ${-5 - y} 4 ${-6 - y}Z" fill="${d}"/><path d="M0 ${-10 - y - h} Q${w * .2} ${-10 - y - h * .6} ${w * .42} ${-10 - y - h * .42} Q0 ${-10 - y - h * .3} ${-w * .42} ${-10 - y - h * .42} Q${-w * .2} ${-10 - y - h * .6} 0 ${-10 - y - h}Z" fill="#fff"/>`).join('');
const gift = (c = RED, b = GOLD) => `<rect x="-19" y="-30" width="38" height="30" rx="2" fill="${c}"/><rect x="5" y="-30" width="14" height="30" fill="#000" opacity=".15"/><rect x="-4" y="-30" width="8" height="30" fill="${b}"/><rect x="-22" y="-38" width="44" height="10" rx="2" fill="${c}"/><rect x="-4" y="-38" width="8" height="10" fill="${b}"/><path d="M0 -38 C-20 -58 -24 -36 0 -38 C20 -58 24 -36 0 -38Z" fill="none" stroke="${b}" stroke-width="4"/>`;
const deer = (c = '#9a5f38', d = '#7a4829') => `<g class="bob">
<g stroke="${d}" stroke-width="6" stroke-linecap="round"><path class="leg" d="M-15 -32V-2"/><path class="leg b" d="M21 -32V-2"/></g>
<path d="M27 -72C24 -84 31 -90 27 -101M27 -84L17 -92M28 -91L37 -99M35 -73C36 -84 43 -88 43 -98M37 -84L48 -89" fill="none" stroke="#e2c08d" stroke-width="3.4" stroke-linecap="round"/>
<ellipse cx="-29" cy="-46" rx="6" ry="4" fill="#fff"/><ellipse cx="2" cy="-40" rx="29" ry="14" fill="${c}"/><path d="M12 -44L25 -72L38 -64L28 -34Z" fill="${c}"/><path d="M-20 -31Q4 -22 25 -33Q4 -29 -20 -31Z" fill="${d}"/>
<ellipse cx="22" cy="-72" rx="8" ry="4" fill="${d}" transform="rotate(20 22 -72)"/><ellipse cx="38" cy="-66" rx="15" ry="9" fill="${c}" transform="rotate(14 38 -66)"/><circle cx="37" cy="-69" r="2.2" fill="#1b1210"/>
<path d="M17 -52L33 -45" stroke="${RED}" stroke-width="6"/><circle cx="29" cy="-43" r="3.5" fill="${GOLD}"/>
<circle class="nose" cx="53" cy="-62" r="10" fill="#ff3b3b" opacity=".35"/><circle cx="53" cy="-62" r="5" fill="#ff3b3b"/>
<g stroke="${c}" stroke-width="6" stroke-linecap="round"><path class="leg b" d="M-19 -32V-1"/><path class="leg" d="M17 -32V-1"/></g></g>`;
const santa = `<path d="M-16 0Q-18 -32 0 -34Q18 -32 16 0Z" fill="${RED}"/><rect x="-16" y="-9" width="32" height="6" fill="#2b1a17"/><rect x="-4" y="-10" width="8" height="8" fill="${GOLD}"/><circle cy="-42" r="11" fill="#f3c09c"/><path d="M-11 -42Q-12 -22 1 -20Q14 -22 11 -42Q0 -34 -11 -42Z" fill="#fff"/><circle cx="4" cy="-45" r="1.6"/><circle cx="-4" cy="-45" r="1.6"/><path d="M-12 -48Q-6 -70 -22 -64Q-8 -76 12 -48Z" fill="${RED}"/><rect x="-13" y="-52" width="26" height="6" rx="3" fill="#fff"/><circle cx="-22" cy="-63" r="4.5" fill="#fff"/>`;
const sleigh = `<path d="M-52 -2H38Q58 -2 56 -20M-30 -2V-14M24 -2V-14" fill="none" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/><path d="M-44 -46C-54 -78 -4 -84 -8 -40Z" fill="#8a5a35"/>${at(-34, -58, gift(GREEN, '#fff'), .5)}${at(-16, -64, gift('#6cc5e8', RED), .45)}${at(14, -22, santa, .95)}<path d="M-52 -48Q-58 -12 -28 -11H30Q50 -14 52 -42Q36 -26 12 -28Q-20 -28 -32 -50Q-44 -62 -52 -48Z" fill="#b51f30"/><path d="M-52 -48Q-44 -62 -32 -50Q-20 -28 12 -28Q36 -26 52 -42" fill="none" stroke="${GOLD}" stroke-width="4"/>`;
const team = n => `${at(0, 0, sleigh)}<path d="M46 -36Q100 -30 ${40 + n * 88} -42" fill="none" stroke="${GOLD}" stroke-width="2"/>${times(n, i => at(120 + i * 88, 0, deer()))}`;
const smoke = (x, y, c = '#fff') => times(3, i => `<circle class="pf" cx="${x}" cy="${y}" r="7" fill="${c}" opacity=".5" style="animation-delay:-${i * 1.33}s"/>`);
const house = (w, h, wall, side, seedless = 0) => `<rect x="${w * .18}" y="${-h - w * .42}" width="13" height="30" fill="${side}"/>${smoke(w * .18 + 6, -h - w * .44)}<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${w * .2}" y="${-h}" width="${w * .3}" height="${h}" fill="${side}" opacity=".55"/><path d="M${-w / 2 - 10} ${-h + 4}L0 ${-h - w * .45}L${w / 2 + 10} ${-h + 4}Q${w * .38} ${-h + 12} ${w * .28} ${-h + 3}Q${w * .1} ${-h + 14} ${-w * .06} ${-h + 3}Q${-w * .25} ${-h + 14} ${-w * .36} ${-h + 4}Q${-w * .45} ${-h + 11} ${-w / 2 - 10} ${-h + 4}Z" fill="#fff"/><g class="win" style="animation-delay:-${seedless}s"><rect x="${-w * .36}" y="${-h * .72}" width="${w * .24}" height="${h * .34}" fill="${GOLD}"/><rect x="${w * .14}" y="${-h * .72}" width="${w * .24}" height="${h * .34}" fill="${GOLD}"/></g><path d="M${-w * .24} ${-h * .72}v${h * .34}M${w * .26} ${-h * .72}v${h * .34}" stroke="${side}" stroke-width="2.5"/><path d="M-8 0V${-h * .36}Q0 ${-h * .5} 8 ${-h * .36}V0Z" fill="#5b2a22"/>`;
const bulb = (c, delay, cls = 'glow') => `<rect x="-5" y="-2" width="10" height="9" rx="2" fill="#27463f"/><path d="M-7 7Q-15 22 0 35Q15 22 7 7Z" fill="${c}" opacity=".38"/><g class="${cls}" style="animation-delay:${delay}s"><circle cy="20" r="27" fill="${c}" opacity=".16"/><circle cy="20" r="18" fill="${c}" opacity=".22"/><path d="M-7 7Q-15 22 0 35Q15 22 7 7Z" fill="${c}"/><path d="M-4 12Q-8 20 -4 26" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
const GLOW = `.glow{animation:gl 2.4s ease-in-out infinite}@keyframes gl{0%,100%{opacity:1}50%{opacity:.08}}`;
const elf = (arm = '') => `<path d="M-15 0Q-17 -36 0 -38Q17 -36 15 0Z" fill="${GREEN}"/><rect x="-15" y="-12" width="30" height="6" fill="#5b2a22"/>${arm}<path d="M-14 -48L-26 -54L-13 -42M14 -48L26 -54L13 -42" fill="#f3c09c"/><circle cy="-49" r="14" fill="#f3c09c"/><circle cx="-5" cy="-49" r="2"/><circle cx="5" cy="-49" r="2"/><path d="M-5 -43Q0 -38 5 -43" fill="none" stroke="#7a3020" stroke-width="2"/><path d="M-15 -55Q-4 -92 20 -82Q10 -76 15 -55Z" fill="${RED}"/><rect x="-16" y="-59" width="32" height="7" rx="3" fill="#fff"/><circle cx="21" cy="-82" r="5" fill="${GOLD}"/>`;
const star = (s = 1, c = GOLD) => `<path transform="scale(${s})" d="M0 -18L5 -6L18 -5L8 4L11 17L0 10L-11 17L-8 4L-18 -5L-5 -6Z" fill="${c}"/>`;
// element that appears at p% of a cycle, stays until 94%, then resets
const reveal = (id, p, dur, from = 'translateY(-24px)') => `.${id}{transform-box:fill-box;transform-origin:50% 50%;animation:${id} ${dur}s ease-out infinite}@keyframes ${id}{0%,${p}%{opacity:0;transform:${from}}${p + 4}%,94%{opacity:1;transform:none}99%,100%{opacity:0;transform:none}}`;

const doc = (H, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 ${H}" width="840" height="${H}"><style>${BASE}${css}</style><clipPath id="r"><rect width="840" height="${H}" rx="14"/></clipPath><g clip-path="url(#r)">${body}</g></svg>\n`;
const carrot = `<path d="M-1 -4L-4 -8M0 -4L0 -9M1 -4L4 -8" stroke="#5fd08e" stroke-width="2"/><path d="M-4.5 -4H4.5L0 7Z" fill="#ff8a3c"/>`;
const lanes = [[0, 1, 2], [3, 4], [5, 6]], T = 18;
const fw = (x, y, s, c, d) => at(x, y, `<g class="fw" style="animation-delay:${d}s">${times(16, i => `<path d="M0 -${i % 2 ? 26 : 34}V-${i % 2 ? 48 : 66}" stroke="${i % 2 ? '#fff' : c}" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 22.5})"/><circle cy="-${i % 2 ? 56 : 76}" r="3.5" fill="${c}" transform="rotate(${i * 22.5})"/>`)}</g>`, s);
const sock = (c, n, d) => `<g class="sk" style="animation-delay:-${d}s"><path d="M0 -22V6" stroke="#e9d9b8" stroke-width="3"/>${n.map((t, k) => `<g class="${n.length > 1 ? 'c' + k : ''}"><rect x="-39" y="-16" width="78" height="46" rx="6" fill="#fff" transform="rotate(-5)"/>${txt(0, 11, t, t.length > 8 ? 14 : t.length > 6 ? 16 : 20, '#12384a', mid + ' transform="rotate(-5)"')}</g>`).join('')}<path d="M-24 22H24V82Q24 92 42 98Q62 106 54 122Q48 132 24 129L-6 124Q-24 120 -24 98Z" fill="${c}"/><path d="M8 22H24V82Q24 92 42 98Q62 106 54 122Q48 132 36 130Q46 112 22 104Q8 98 8 82Z" fill="#000" opacity=".14"/><path d="M-24 56H24M-24 72H24" stroke="#fff" stroke-width="5" stroke-dasharray="6 5"/><rect x="-29" y="20" width="58" height="20" rx="9" fill="#fff"/></g>`;
const env = (c, n) => `<rect x="-62" y="-36" width="124" height="72" rx="5" fill="#fff"/><path d="M-62 -34L0 8L62 -34" fill="none" stroke="#d6c7b0" stroke-width="4"/><circle cy="4" r="12" fill="${c}"/>${txt(0, 31, n, 18, '#4a2e1f', mid)}`;
const draw = module.exports = {};

draw['village'] = d => { seed = 7; 
  return doc(400, `.au{animation:au 9s ease-in-out infinite alternate}@keyframes au{from{transform:translateX(-40px);opacity:.35}to{transform:translateX(50px);opacity:.8}}.fly{transform:translate(480px,-6px);animation:fly 22s linear infinite}@keyframes fly{from{transform:translate(-200px,90px)}50%{transform:translate(440px,0)}to{transform:translate(920px,10px)}}`,
  NIGHT(400) + `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7ff0c2" stop-opacity="0"/><stop offset=".6" stop-color="#6fe3b8" stop-opacity=".6"/><stop offset="1" stop-color="#6fe3b8" stop-opacity="0"/></linearGradient></defs>` + stars(60, 200) +
  `<path class="au" d="M-80 60Q120 -30 330 60T760 40T960 70V190Q760 130 560 180T160 170T-80 190Z" fill="url(#g1)"/><path class="au" style="animation-delay:-5s" d="M-80 110Q200 20 420 100T960 90V210Q700 160 480 210T-80 230Z" fill="url(#g1)"/>
  <circle cx="690" cy="86" r="56" fill="#fff6dc" opacity=".14"/><circle cx="690" cy="86" r="40" fill="#fff3d0"/><circle cx="678" cy="78" r="7" fill="#ecdcb0"/><circle cx="702" cy="98" r="5" fill="#ecdcb0"/>
  <g class="fly">${at(0, 120, team(3), .5)}</g>` +
  `<path d="M0 290Q120 200 260 270T520 250T840 270V400H0Z" fill="#4b8794"/><path d="M0 320Q200 250 420 310T840 290V400H0Z" fill="#8fc0c8"/>` +
  [[40, 322, .7], [95, 316, .9], [330, 310, .65], [585, 312, .75], [800, 312, .9]].map(([x, y, s]) => at(x, y, pine(), s)).join('') +
  at(170, 345, house(92, 62, '#c4513f', '#8e3429', 1)) + at(285, 352, house(74, 50, '#d9a05b', '#a66f38', 3)) +
  at(420, 350, `<path d="M-13 -96L0 -150L13 -96Z" fill="#fff"/><rect x="-13" y="-98" width="26" height="60" fill="#dfe9e6"/><circle cy="-80" r="8" fill="${GOLD}"/><path d="M0 -150v-16M-6 -159h12" stroke="${GOLD}" stroke-width="3"/>`) + at(420, 350, house(100, 52, '#e8efec', '#a9bfbf', 2)) +
  at(550, 354, house(80, 56, '#3f8a72', '#2a6251', 4)) + at(690, 350, house(104, 60, '#b84a58', '#81303c', 0)) +
  ground(352, 400) + at(490, 372, pine(), 1.05) + at(490, 268, star(.8)) + at(60, 385, pine(), 1.1) + at(780, 384, pine(), 1.05) + snow(75, 400) +
  txt(36, 58, `Hi, I’m ${esc(d.name)}`, 40) + txt(38, 88, esc(d.tagline), 20, ICE));
};

draw['lights'] = d => { seed = 7; 
  return doc(150, GLOW + `.bad{animation:bad 3.1s steps(1) infinite}@keyframes bad{0%{opacity:1}8%{opacity:0}12%{opacity:1}15%{opacity:0}40%{opacity:.9}43%{opacity:0}47%{opacity:1}80%{opacity:.1}}`,
  `<rect width="840" height="150" fill="#0f2f3d"/>` + stars(24, 145) +
  times(3, i => `<path d="M${i * 280} 18Q${i * 280 + 140} 92 ${i * 280 + 280} 18" fill="none" stroke="#3f7a63" stroke-width="5"/>`) +
  times(18, i => { const t = ((i % 6) + .5) / 6, x = Math.floor(i / 6) * 280 + t * 280, y = 18 + 148 * t * (1 - t); return at(x, y, bulb(COL[i % 5], -(i * .2).toFixed(1), i === 10 ? 'bad' : 'glow')); }) +
  times(4, i => at(i * 280, 18, `<path d="M0 0C-30 -22 -34 18 0 0C30 -22 34 18 0 0M0 0L-12 28M0 0L12 28" fill="${RED}" stroke="${RED}" stroke-width="5"/><circle r="6" fill="#a81f2e"/>`)));
};

draw['stockings'] = d => { seed = 7; 
  return doc(320, `.sk{transform-origin:0 -22px;animation:sk 2.6s ease-in-out infinite alternate}@keyframes sk{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}.fl{transform-box:fill-box;transform-origin:50% 100%;animation:fl .7s ease-in-out infinite alternate}@keyframes fl{from{transform:scale(1,.82) skewX(-4deg)}to{transform:scale(.92,1.14) skewX(5deg)}}.lit{animation:tw 1.3s ease-in-out infinite}.c0{animation:c0 10s ease-in-out infinite}.c1{opacity:0;animation:c0 10s ease-in-out -5s infinite}@keyframes c0{0%,44%{opacity:1}50%,94%{opacity:0}100%{opacity:1}}`,
  `<rect width="840" height="320" fill="#7b3a35"/>` + times(9, j => times(13, i => `<rect x="${i * 70 - (j % 2) * 35}" y="${j * 36}" width="66" height="32" rx="2" fill="${['#8c4640', '#84403a', '#944c44'][(i * 7 + j * 3) % 3]}"/>`)) +
  `<circle class="lit" cx="420" cy="230" r="190" fill="#ffae4a" opacity=".16"/><path d="M300 320V150Q420 92 540 150V320Z" fill="#d9d0c4"/><path d="M322 320V166Q420 118 518 166V320Z" fill="#24120f"/>` +
  at(420, 312, `<path d="M-60 0L50 -20M-50 -20L60 0" stroke="#6b4028" stroke-width="16" stroke-linecap="round"/><path class="fl" d="M-46 -10Q-62 -60 -26 -84Q-24 -60 -8 -120Q30 -88 26 -56Q40 -66 38 -84Q66 -44 44 -10Z" fill="#ff7a2f"/><path class="fl" style="animation-delay:-.4s" d="M-26 -10Q-36 -44 -10 -70Q18 -50 16 -34Q28 -40 26 -10Z" fill="${GOLD}"/><path class="fl" style="animation-delay:-.2s" d="M-10 -10Q-14 -28 2 -42Q14 -26 10 -10Z" fill="#fff4c9"/>`) +
  `<rect x="0" y="58" width="840" height="26" fill="#5e3420"/><rect x="0" y="50" width="840" height="14" rx="3" fill="#8a5231"/><path d="M0 50Q30 40 60 50T120 50T180 50T240 50T300 50T360 50T420 50T480 50T540 50T600 50T660 50T720 50T780 50T840 50V58H0Z" fill="#fff"/>` +
  at(420, 52, gift(GREEN, RED), .9) + at(340, 52, `<rect x="-6" y="-30" width="12" height="30" fill="#fff"/><path class="fl" d="M-5 -32Q0 -52 5 -32Z" fill="${GOLD}"/>`) + at(500, 52, `<rect x="-6" y="-24" width="12" height="24" fill="#fff"/><path class="fl" d="M-5 -26Q0 -46 5 -26Z" fill="${GOLD}"/>`) +
  Array.from({ length: Math.min(6, d.skills.length) }, (_, i) => [[d.skills[i], d.skills[i + 6]].filter(Boolean).map(esc), [RED, GREEN, '#2b7fa3', '#2b7fa3', RED, GREEN][i], [46, 134, 222, 586, 674, 762][i]]).map(([n, c, x], i) => at(x, 106, sock(c, n, i * .7))).join(''));
};

draw['snow-globe'] = d => { seed = 7; 
  return doc(320, `.shk{transform-origin:220px 290px;animation:shk 4s ease-in-out infinite}@keyframes shk{0%,16%,100%{transform:none}2%,6%,10%{transform:rotate(-7deg)}4%,8%,12%{transform:rotate(7deg)}}.sws{transform-origin:220px 140px;animation:sws 4s ease-out infinite}@keyframes sws{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
.ln{opacity:0;animation:ln 12s infinite}@keyframes ln{0%,3%{opacity:0;transform:translateY(14px)}7%,31%{opacity:1;transform:none}33.3%,100%{opacity:0;transform:none}}`,
  sky('#7c1a2c', '#4d0f1d', 320) + times(34, () => at(r(0, 840), r(0, 320), `<path d="M-6 0H6M0 -6V6M-4 -4L4 4M4 -4L-4 4" stroke="#fff" opacity=".13" stroke-width="1.6"/>`)) +
  `<g class="shk"><circle cx="220" cy="140" r="118" fill="#174a5c"/><clipPath id="gl"><circle cx="220" cy="140" r="112"/></clipPath><g clip-path="url(#gl)"><rect x="100" y="20" width="240" height="240" fill="#2c7185"/><path d="M90 200Q220 160 350 200V270H90Z" fill="#fff"/>${at(196, 206, house(78, 50, '#c4513f', '#8e3429', 1))}${at(284, 212, pine(), .95)}${at(138, 214, pine(), .6)}<g class="sws">${times(48, () => `<circle cx="${r(112, 328)}" cy="${r(32, 248)}" r="${r(1.6, 3.8)}" fill="#fff"/>`)}</g></g><path d="M136 96Q152 52 196 42" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".6"/><path d="M134 244H306L322 296H118Z" fill="#8a5231"/><path d="M250 244H306L322 296H262Z" fill="#5e3420"/><rect x="126" y="236" width="188" height="16" rx="8" fill="${GOLD}"/>${txt(220, 282, 'ABOUT ME', 19, '#fff', mid)}</g>` +
  d.facts.slice(0, 3).map(f => f.map(esc)).map((l, i) => `<g class="ln" style="animation-delay:${i * 4 - 12}s;opacity:${i ? 0 : 1}">${txt(400, 148, l[0], 34)}${txt(400, 190, l[1], 34)}</g>`).join('') + txt(400, 96, 'Shake for a new fact', 20, GOLD));
};

draw['reindeer-run'] = d => { seed = 7; 
  return doc(270, `.run{transform:translate(420px,137px);animation:run ${T}s linear infinite}@keyframes run{0%{transform:translate(-90px,137px)}33.3%{transform:translate(970px,137px)}33.31%{transform:translate(930px,167px) scaleX(-1)}66.6%{transform:translate(-130px,167px) scaleX(-1)}66.61%{transform:translate(-90px,197px)}100%{transform:translate(970px,197px)}}
.c{animation:c ${T}s linear infinite}@keyframes c{0%{opacity:0}66%{opacity:0}72%,99.9%{opacity:1}100%{opacity:0}}`,
  sky('#0d2740', '#1c4c5c', 270) + stars(30, 80) + txt(24, 46, 'Reindeer Run', 28) + txt(816, 46, `${d.total} contributions on the menu`, 20, GOLD, 'text-anchor="end"') +
  d.weeks.map((wk, w) => wk.map((v, day) => { const x = 23 + w * 15, y = 92 + day * 15, k = lanes.findIndex(l => l.includes(day));
    const f = k === 1 ? (930 - (x + 30)) / 1060 : (x + 60) / 1060, te = (k + f) * T / 3;
    if (v < 0) return '';
    return `<rect x="${x}" y="${y}" width="12" height="12" rx="2.5" fill="#fff" opacity=".1"/>` + (v > 0 ? `<g class="c" style="animation-delay:${(te - T).toFixed(2)}s">${v === 4 ? at(x + 6, y + 7, carrot) : `<rect x="${x}" y="${y}" width="12" height="12" rx="2.5" fill="${['', '#2a7a5a', '#3fae78', '#7fe0a6'][v]}"/>`}</g>` : ''); }).join('')).join('') +
  ground(212, 270) + at(790, 240, pine(), .6) + at(40, 244, pine(), .55) + `<g class="run">${at(-72, 0, sleigh, .44)}<path d="M-50 -16L-12 -20" stroke="${GOLD}" stroke-width="1.6"/>${at(0, 0, deer(), .56)}</g>` + snow(22, 270));
};

draw['midnight'] = d => { seed = 7; 
  return doc(340, `.fw{animation:fw 2.5s ease-out infinite}@keyframes fw{0%{transform:scale(0);opacity:1}55%{opacity:1}100%{transform:scale(1.25);opacity:0}}.show{animation:show 12s infinite}@keyframes show{0%,27%{opacity:0}29%,96%{opacity:1}100%{opacity:0}}
.yr{transform-origin:420px 170px;animation:yr 12s ease-out infinite}@keyframes yr{0%,27%{opacity:0;transform:scale(.2)}32%{opacity:1;transform:scale(1.15)}36%,96%{opacity:1;transform:none}100%{opacity:0}}
.n{opacity:0;transform-origin:420px 150px;animation:n 12s ease-out infinite}@keyframes n{0%{opacity:0;transform:scale(1.6)}2%{opacity:1;transform:none}7%{opacity:1}9%,100%{opacity:0;transform:scale(.6)}}`,
  sky('#101a3d', '#6b2f5c', 340) + stars(60, 220) + `<g class="show">${[[120, 100, 1.1, GOLD, 0], [260, 66, .8, '#6cc5e8', -.8], [590, 70, .9, '#ff7f8c', -1.5], [730, 110, 1.15, '#7fe0a6', -.4], [420, 58, .7, GOLD, -2], [60, 200, .6, '#ff7f8c', -1.2], [790, 220, .6, '#6cc5e8', -1.9]].map(a => fw(...a)).join('')}</g>` +
  [3, 2, 1].map((n, i) => `<g class="n" style="animation-delay:${i * 1.08 - 12}s"><circle cx="420" cy="150" r="82" fill="none" stroke="${GOLD}" stroke-width="7"/>${txt(420, 190, n, 112, '#fff', mid)}</g>`).join('') +
  `<g class="yr">${txt(420, 196, d.newYear, 138, '#fff', mid + ' letter-spacing="6"')}${txt(420, 232, `Happy New Year from ${esc(d.name)}`, 28, GOLD, mid)}</g><path d="M0 290Q200 240 420 284T840 270V340H0Z" fill="#8d6f9e"/>` + at(110, 312, house(80, 44, '#5d2b4a', '#3d1b33', 1)) + at(220, 314, house(66, 38, '#40315f', '#2a2044', 2)) + at(610, 312, house(76, 42, '#40315f', '#2a2044', 3)) + at(730, 312, house(88, 46, '#5d2b4a', '#3d1b33', 0)) + ground(308, 340, '#e9e4f2') + at(300, 326, pine(), .7) + at(525, 326, pine(), .75));
};

draw['santa-mail'] = d => { seed = 7; 
  return doc(330, `.en{animation:en ${d.letters.length * 2.6}s linear infinite}@keyframes en{0%{transform:translate(-120px,120px) rotate(-14deg);opacity:1}30%{transform:translate(190px,118px) rotate(6deg)}62%{transform:translate(440px,104px) rotate(-6deg) scale(.9)}76%{transform:translate(598px,176px) scale(.35);opacity:1}78%,100%{transform:translate(610px,178px) scale(.1);opacity:0}}.fg{transform-origin:718px 184px;animation:fg 3s ease-in-out infinite}@keyframes fg{0%,20%,50%,100%{transform:none}28%,42%{transform:rotate(-80deg)}}`,
  NIGHT(330) + stars(50) + `<path d="M0 260Q220 190 450 250T840 230V330H0Z" fill="#5f9aa5"/>` + at(80, 290, pine(), 1.2) + at(490, 280, pine(), .9) + at(790, 296, pine(), 1.2) + ground(278, 330) +
  `<rect x="652" y="220" width="20" height="90" fill="#6b4028"/><path d="M600 226V170Q600 136 634 136H714Q748 136 748 170V226Z" fill="${RED}"/><path d="M600 226V170Q600 136 634 136Q668 136 668 170V226Z" fill="#a81f2e"/><path d="M611 218V172Q611 147 634 147Q657 147 657 172V218Z" fill="#3a0a14"/><path d="M604 146Q640 116 740 142Q720 152 690 140Q650 134 604 146Z" fill="#fff"/><g class="fg"><path d="M718 184H752" stroke="${GOLD}" stroke-width="7"/><rect x="744" y="172" width="22" height="22" fill="${GOLD}"/></g>${txt(708, 212, 'SANTA', 19, '#fff', mid)}` +
  d.letters.map((l, i) => { const n = d.letters.length, c = COL[i % 5]; return `<g class="en" style="animation-delay:-${(i * 2.6 + 1).toFixed(1)}s">${at(0, 0, env(c, esc(l.label)), .84)}</g>`; }).join('') + txt(36, 52, `${d.links.length - (d.extraLinks || []).length} projects, straight to Santa`, 34) + snow(34, 330));
};

draw['aurora-graph'] = d => { seed = 7; const wk = d.weeks.map(w => w.reduce((a, b) => a + Math.max(0, b), 0));
  return doc(330, `.cu{transform-box:fill-box;transform-origin:50% 100%;animation:cu 5s ease-in-out infinite}@keyframes cu{50%{transform:scaleY(.8) translateX(6px);opacity:.5}}`,
  sky('#0a1a33', '#15506a', 330) + stars(70, 220) + `<defs><linearGradient id="a1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b07cf0" stop-opacity="0"/><stop offset=".45" stop-color="#7aa8f0" stop-opacity=".55"/><stop offset="1" stop-color="#6ff0b4"/></linearGradient></defs>` +
  wk.map((v, i) => { const h = 30 + (v / Math.max(1, ...wk)) * 180, x = 12 + i * 15.5, b = 226 + Math.sin(i / 4) * 16; return `<rect class="cu" x="${x}" y="${(b - h).toFixed(0)}" width="20" height="${h.toFixed(0)}" rx="8" fill="url(#a1)" opacity=".85" style="animation-delay:-${(i * .19).toFixed(2)}s"/>`; }).join('') +
  `<path d="M0 262Q100 196 210 246T430 232T640 244T840 214V330H0Z" fill="#0d3547"/><path d="M0 296Q220 246 460 286T840 268V330H0Z" fill="#dceef0"/>` + at(90, 296, pine('#17614a', '#104634'), .9) + at(150, 300, pine('#17614a', '#104634'), .65) + at(760, 292, pine('#17614a', '#104634'), 1) +
  at(560, 290, deer().replace(/class="(leg b|leg|bob)"/g, ''), .72) + d.months.map(([m, w]) => txt(16 + w * 15.5, 320, m, 18, '#3d6473')).join('') + txt(28, 42, 'My year in northern lights', 28));
};

// Tree that visitors decorate. The newest six baubles are shown; free spots say "you?".
const SPOTS = [[238, 146], [200, 212], [282, 202], [172, 280], [240, 268], [308, 272], [262, 172], [214, 178]];
const BAUBLE = { red: RED, gold: GOLD, blue: '#6cc5e8', green: '#4cc38a', orange: '#ff8a5c' };
const short = (s, n) => esc(s.length > n ? s.slice(0, n - 1) + '…' : s);
draw['guest-tree'] = d => { seed = 7;
  const g = d.ornaments.slice(-6), n = d.ornaments.length;
  return doc(340, SPOTS.slice(0, 6).map((_, i) => reveal('g' + i, 5 + i * 9, 14, 'translate(200px,-60px) scale(.3)')).join('') + `.cl{transform-box:fill-box;transform-origin:50% 50%;animation:cl 1.68s ease-in-out infinite}@keyframes cl{50%{transform:scale(.95)}}`,
    NIGHT(340) + stars(40) + ground(290, 340) + at(240, 322, pine(), 2.65) + at(240, 66, star(1.3)) +
    SPOTS.slice(0, 6).map(([x, y], i) => { const o = g[i], c = o ? BAUBLE[o.pick] : '#fff', t = o ? '@' + short(o.user, 9) : 'you?', w = 18 + t.length * 8.4;
      return `<g class="g${i}" ${o ? '' : 'opacity=".72"'}><circle cx="${x}" cy="${y}" r="14" fill="${c}" ${o ? '' : 'fill-opacity=".35" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"'}/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#fff" opacity=".7"/><rect x="${x - 4}" y="${y - 19}" width="8" height="7" fill="#e8d7a5"/><rect x="${x - w / 2}" y="${y + 13}" width="${w}" height="21" rx="5" fill="#fff"/>${txt(x, y + 29, t, 15, '#12384a', mid)}</g>`; }).join('') +
    `<rect x="450" y="44" width="350" height="230" rx="12" fill="#fff"/>` + txt(625, 98, 'Leave an ornament', 31, '#12384a', mid) + txt(625, 134, n === 1 ? '1 bauble so far' : n + ' baubles so far', 22, '#3c5661', mid) + txt(625, 164, 'The newest six are on show', 19, '#3c5661', mid) +
    `<g class="cl"><rect x="474" y="194" width="302" height="54" rx="9" fill="#1f8a55"/>${txt(625, 229, 'Decorate my tree', 25, '#fff', mid)}</g>` + snow(30, 340));
};

// Wish lanterns. Visitors light one; at New Year each lantern bursts into a firework.
const WISH = { ship: 'Ship it!', bugs: 'Zero bugs', sleep: 'More sleep', job: 'Dream job', luck: 'Good luck', cocoa: 'More cocoa' };
draw.WISH = WISH; draw.BAUBLE = BAUBLE;
draw['wish-lanterns'] = d => { seed = 11;
  const l = d.lanterns.slice(-6), n = l.length, T = 18, party = d.party;
  const lamp = o => `<circle cy="-32" r="66" fill="#ffb54a" opacity=".16"/><circle cy="-32" r="48" fill="#ffb54a" opacity=".2"/><path d="M-32 0Q-46 -44 -30 -74Q0 -90 30 -74Q46 -44 32 0Z" fill="#ff9a4d"/><path d="M-18 0Q-26 -44 -16 -78Q0 -84 16 -78Q26 -44 18 0Z" fill="#ffc56b"/><ellipse cy="0" rx="32" ry="6" fill="#b5482c"/><path class="fl" d="M-6 0Q-8 -10 0 -20Q8 -10 6 0Z" fill="#fff6d0"/>${txt(0, -40, short(o[1], 12), 15, '#6b2414', mid)}<rect x="${-(o[0].length * 4.6 + 9)}" y="13" width="${o[0].length * 9.2 + 18}" height="24" rx="12" fill="#1a1338" opacity=".85"/>${txt(0, 31, o[0], 16, '#fff', mid)}`;
  const xs = [150, 420, 690, 285, 555, 60];
  const show = l.map(o => ['@' + short(o.user, 14), WISH[o.pick]]);
  while (show.length < 3) show.push(['you?', 'Your wish']);
  const boom = show.map((o, i) => { const c = [GOLD, '#ff7f8c', '#7fe0a6', '#6cc5e8'][i % 4]; return `<g class="bm" style="animation-delay:${(-i * T / show.length + T * .0).toFixed(1)}s">${at(xs[i], 122, `${times(18, j => `<path d="M0 -34V-${j % 2 ? 62 : 86}" stroke="${j % 2 ? '#fff' : c}" stroke-width="4" stroke-linecap="round" transform="rotate(${j * 20})"/>`)}${txt(0, 7, o[0], 20, '#fff', mid)}`)}</g>`; }).join('');
  return doc(340, `.up{${party ? 'opacity:0;' : ''}animation:up ${T}s linear infinite}@keyframes up{0%{transform:translateY(330px);opacity:0}5%{opacity:1}${party ? '62%{opacity:1;transform:translateY(0) scale(1)}64%,100%{opacity:0;transform:translateY(0)}' : '88%{opacity:1}100%{transform:translateY(-190px);opacity:0}'}}
.wob{animation:wob 3.6s ease-in-out infinite alternate}@keyframes wob{from{transform:translateX(-14px) rotate(-3deg)}to{transform:translateX(14px) rotate(3deg)}}
.fl{animation:tw .8s ease-in-out infinite}.bm{transform-box:fill-box;transform-origin:50% 50%;animation:bm ${T}s ease-out infinite}@keyframes bm{0%,63%{opacity:0;transform:scale(.1)}69%{opacity:1;transform:none}78%{opacity:1}86%,100%{opacity:0;transform:scale(1.15)}}
.rp{animation:tw 4s ease-in-out infinite}`,
    sky('#120f2e', '#5a2d5f', 340) + stars(80, 230) + `<path d="M0 262Q150 200 300 244T600 236T840 246V340H0Z" fill="#33204f"/><rect y="276" width="840" height="64" fill="#231a45"/>` +
    times(16, i => `<rect class="rp" x="${r(0, 800)}" y="${r(284, 332)}" width="${r(30, 90)}" height="3" rx="1.5" fill="#ffb54a" opacity=".45" style="animation-delay:-${r(0, 4)}s"/>`) +
    at(70, 280, pine('#1c3f4d', '#142f3d'), .8) + at(770, 280, pine('#1c3f4d', '#142f3d'), 1) + at(716, 280, pine('#1c3f4d', '#142f3d'), .6) +
    show.map((o, i) => `<g transform="translate(${xs[i]} 150)"><g class="up" style="animation-delay:${(-i * T / show.length).toFixed(1)}s"><g class="wob" style="animation-delay:-${i * .9}s">${lamp(o)}</g></g></g>`).join('') + (party ? boom : '') +
    `<rect x="0" y="292" width="840" height="48" fill="#120f2e" opacity=".72"/>` + txt(24, 323, party ? 'Every wish became a firework' : `${d.lanterns.length} ${d.lanterns.length === 1 ? 'wish' : 'wishes'} in the sky`, 21) + txt(816, 323, party ? 'Happy New Year' : 'At midnight they become fireworks', 19, GOLD, 'text-anchor="end"'));
};

// New Year timer. December: Rudolph powers the countdown. Rest of the year: a year progress sleigh.
const wrap = (list, y, size, fill) => list.map((q, i) => `<g class="q" style="animation-delay:${i * 5 - list.length * 5}s;opacity:${i ? 0 : 1}">${txt(420, y, q, size, fill, mid)}</g>`).join('');
const quips = n => `.q{animation:q ${n * 5}s infinite}@keyframes q{0%,${(2 / n).toFixed(1)}%{opacity:0}${(8 / n).toFixed(1)}%,${(92 / n).toFixed(1)}%{opacity:1}${(100 / n).toFixed(1)}%,100%{opacity:0}}`;
draw.timer = d => { seed = 7;
  if (d.countdown === null) {
    const p = d.yearDay / d.yearDays, x = 60 + p * 720;
    return doc(260, `.pu{animation:pu 3s ease-in-out infinite}@keyframes pu{50%{transform:translateX(9px)}}` + quips(3),
      NIGHT(260) + stars(50, 120) + txt(420, 58, `Day ${d.yearDay} of ${d.year}`, 42, '#fff', mid) + wrap(['Santa is on leave. Rudolph is not.', 'New year, same semicolons.', `${d.yearDays - d.yearDay} days until we do this again.`], 92, 21, GOLD) + ground(196, 260) +
      `<rect x="60" y="206" width="720" height="18" rx="9" fill="#a9c9d0"/><rect x="60" y="206" width="${Math.max(18, p * 720).toFixed(0)}" height="18" rx="9" fill="${RED}"/>` + `<g class="pu">${at(Math.min(690, Math.max(95, x - 30)).toFixed(0), 204, sleigh + `<path d="M46 -36L96 -42" stroke="${GOLD}" stroke-width="2"/>` + at(120, 0, deer()), .62)}</g>` + snow(30, 260));
  }
  const [D, H] = [Math.floor(d.countdown / 24), d.countdown % 24], two = n => String(n).padStart(2, '0');
  const cell = (x, v, l, inner) => `<rect x="${x}" y="84" width="124" height="112" rx="12" fill="#1a0b10"/><rect x="${x}" y="84" width="124" height="56" rx="12" fill="#2d141b"/>${inner || txt(x + 62, 168, v, 82, '#fff4d6', mid)}<path d="M${x} 140h124" stroke="#1a0b10" stroke-width="3"/>${txt(x + 62, 222, l, 19, GOLD, mid)}`;
  const reel = `<clipPath id="sec"><rect x="514" y="86" width="124" height="108"/></clipPath><g clip-path="url(#sec)"><g class="reel">${times(61, i => txt(576, 168 + i * 112, two((60 - i) % 60), 82, '#fff4d6', mid))}</g></g>`;
  const spokes = times(6, i => `<path d="M0 -76V76" stroke="#8a5231" stroke-width="4" transform="rotate(${i * 30})"/>`);
  return doc(320, `.reel{animation:reel 60s steps(60) infinite}@keyframes reel{to{transform:translateY(-6720px)}}.wh{animation:wh 2.2s linear infinite}@keyframes wh{to{transform:rotate(-360deg)}}
.hm{transform-origin:12px -28px;animation:hm .5s ease-in infinite alternate}@keyframes hm{from{transform:rotate(-55deg)}to{transform:rotate(22deg)}}.old{transform-origin:0 0;animation:old 2.4s ease-in-out infinite}@keyframes old{0%,70%,100%{transform:rotate(-3deg)}75%,85%{transform:rotate(5deg)}80%,90%{transform:rotate(-9deg)}}
.brd{transform-origin:420px 0;animation:brd 4s ease-in-out infinite alternate}@keyframes brd{from{transform:rotate(-.6deg)}to{transform:rotate(.6deg)}}.zap{animation:tw .5s steps(2) infinite}` + GLOW + quips(5),
    sky('#17503f', '#0c2f27', 320) + stars(30, 60) + ground(276, 320) +
    `<g class="brd"><path d="M250 0V40M590 0V40" stroke="#6b4028" stroke-width="7"/><rect x="186" y="34" width="468" height="204" rx="18" fill="${RED}"/><rect x="194" y="42" width="452" height="188" rx="13" fill="#8e1d2b"/>${txt(420, 72, `Until ${d.newYear}, less than`, 23, '#fff', mid)}${cell(206, two(D), D === 1 ? 'day' : 'days')}${cell(360, two(H), H === 1 ? 'hour' : 'hours')}${cell(514, '', 'seconds, ish', reel)}</g>` +
    times(9, i => at(196 + i * 56, 226, bulb(COL[i % 5], -(i * .27).toFixed(1)), .42)) +
    `<path class="zap" d="M168 158L184 150L178 164L194 156" fill="none" stroke="${GOLD}" stroke-width="4"/>` +
    at(92, 206, `<path d="M-44 76L0 0L44 76Z" fill="#6b4028"/><g class="wh">${spokes}</g><circle r="78" fill="none" stroke="#b0713f" stroke-width="9"/>` + at(-4, 72, deer(), .98) + `<circle r="6" fill="${GOLD}"/>`) +
    at(752, 288, `<rect x="-40" y="-56" width="80" height="56" rx="5" fill="#8a5a35"/><path d="M-40 -38H40M-40 -18H40" stroke="#6b4028" stroke-width="4"/>`) +
    at(738, 232, elf(`<g class="hm" transform="scale(-1 1)"></g><g transform="scale(-1 1)"><g class="hm"><path d="M12 -28L44 -38" stroke="${GREEN}" stroke-width="9" stroke-linecap="round"/><path d="M44 -20V-62" stroke="#6b4028" stroke-width="5"/><rect x="34" y="-72" width="26" height="15" rx="3" fill="#cdd8da"/></g></g>`), 1.05) +
    at(752, 262, `<g class="old">${`<rect x="-37" y="-15" width="74" height="30" rx="4" fill="#fbeecb"/>`}${txt(0, 8, d.newYear - 1, 23, '#8e1d2b', mid)}</g>`) +
    wrap([`${d.newYear - 1} is already packing its bags.`, 'Clock powered by one very tired reindeer.', 'Seconds are approximate. So is the elf.', 'Refreshing will not make it come faster.', 'Rudolph has asked for a union.'], 304, 20, '#12384a') + snow(24, 270));
};
