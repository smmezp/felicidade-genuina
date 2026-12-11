const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sorteia = (a) => a[Math.floor(Math.random() * a.length)];
document.documentElement.classList.add('js');

/* ---------- título em três camadas, letra por letra ---------- */
{
  const CORES = [
    Array(10).fill(['#ff9df0', '#f02fc4']),
    [['#ffb43b', '#ff7a12'], ['#ffec4a', '#ffbf0f'], ['#8df13c', '#2fbf1c'], ['#4df0f5', '#12aee8'], ['#6db4ff', '#2c66f5'], ['#b28cff', '#7a35f0'], ['#f07dff', '#c126e8']],
  ];
  const h1 = $('#titulo');
  h1.textContent = '';
  let n = 0;
  ['FELICIDADE', 'GENUINA'].forEach((palavra, p) => {
    const linha = document.createElement('span');
    linha.className = 'letras';
    linha.setAttribute('aria-hidden', 'true');
    for (const c of ['l1', 'l2', 'l3']) {
      const camada = document.createElement('span');
      camada.className = c;
      camada.innerHTML = [...palavra].map((l, i) => `<span style="--n:${n + i};--a:${CORES[p][i][0]};--b:${CORES[p][i][1]}"><b>${l}</b></span>`).join('');
      linha.append(camada);
    }
    n += palavra.length;
    h1.append(linha);
  });
  const r = $('#resenha');
  let k = 0;
  r.innerHTML = r.textContent.split(' ').map((w) => `<span aria-hidden="true" style="animation:none">${[...w].map((l) => `<span style="--n:${k++}">${l}</span>`).join('')}</span>`).join(' ');
}

/* ---------- emojis animados ---------- */
const dados = {};
function emoji(el) {
  const nome = el.dataset.emoji;
  dados[nome] ??= fetch(`emoji/${nome}.json`).then((r) => r.text());
  dados[nome].then((t) => {
    const a = lottie.loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: !calmo, animationData: JSON.parse(t) });
    if (calmo) a.goToAndStop(a.getDuration(true) / 3, true);
    el.anim = a;
    if (el.closest('.fora')) a.pause();
  }).catch(() => {});
}
$$('[data-emoji]').forEach(emoji);

/* ---------- só anima o que está na tela ---------- */
const naTela = new Set();
const olho = new IntersectionObserver((es) => es.forEach(({ target, isIntersecting }) => {
  target.classList.toggle('fora', !isIntersecting);
  naTela[isIntersecting ? 'add' : 'delete'](target);
  if (!calmo) target.querySelectorAll('[data-emoji]').forEach((e) => e.anim?.[isIntersecting ? 'play' : 'pause']());
}));
$$('.cena').forEach((c) => olho.observe(c));
new IntersectionObserver((es, o) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('visto'); o.disconnect(); }
}), { threshold: 0.18 }).observe($('#conta'));

/* ---------- céu: estrelas, corações de pixel e estrelas cadentes ---------- */
const hero = $('.hero');
{
  const cv = $('#ceu'), g = cv.getContext('2d');
  const PIX = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  let W, H, estrelas, coracoes, cadente = null, brilhos = [];
  const novo = (y) => ({ x: Math.random() * W, y: y ?? H + 30, s: 2 + Math.random() * 3.5, v: 0.35 + Math.random() * 0.7, f: Math.random() * 6, c: sorteia(['#ff5fc8', '#ffd21f', '#7fe8ff', '#ff8df0']) });
  const mede = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    estrelas = Array.from({ length: Math.min(110, W / 9) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.85, r: 2 + Math.random() * 7, f: Math.random() * 6, v: 0.8 + Math.random() * 2, c: sorteia(['#fff', '#fff', '#ffe98a', '#ffb8f2']) }));
    coracoes = Array.from({ length: Math.min(20, W / 55) }, () => novo(Math.random() * H));
  };
  const ponta = (x, y, r, c, a) => {
    g.globalAlpha = a; g.fillStyle = c;
    g.beginPath(); g.moveTo(x, y - r);
    g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r);
    g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r);
    g.fill();
  };
  const desenha = (ms) => {
    const t = ms / 1000;
    g.clearRect(0, 0, W, H);
    for (const e of estrelas) {
      const k = 0.5 + 0.5 * Math.sin(t * e.v + e.f);
      ponta(e.x, e.y, e.r * (0.45 + k * 0.75), e.c, 0.25 + k * 0.75);
    }
    coracoes.forEach((c, i) => {
      c.y -= c.v;
      if (c.y < -40) coracoes[i] = novo();
      const x = Math.round(c.x + Math.sin(t + c.f) * 18), y = Math.round(c.y), s = Math.round(c.s);
      g.globalAlpha = 0.85; g.fillStyle = c.c;
      PIX.forEach((l, j) => [...l].forEach((p, k) => p === 'X' && g.fillRect(x + k * s, y + j * s, s, s)));
      g.fillStyle = '#fff'; g.fillRect(x + s, y + s, s, s);
    });
    if (!cadente && Math.random() < 0.008) cadente = { x: Math.random() * W * 0.8, y: Math.random() * H * 0.3, l: 1 };
    if (cadente) {
      const c = cadente, f = g.createLinearGradient(c.x, c.y, c.x - 170, c.y - 75);
      f.addColorStop(0, '#fff'); f.addColorStop(1, '#fff0');
      g.globalAlpha = c.l; g.strokeStyle = f; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x - 170, c.y - 75); g.stroke();
      c.x += 15; c.y += 6.6; c.l -= 0.018;
      if (c.l <= 0) cadente = null;
    }
    brilhos = brilhos.filter((b) => (b.l -= 0.025) > 0);
    for (const b of brilhos) { b.y += 0.7; ponta(b.x, b.y, 11 * b.l + 2, b.c, b.l); }
    g.globalAlpha = 1;
  };
  mede();
  addEventListener('resize', () => {
    if (hero.clientWidth === W && Math.abs(hero.clientHeight - H) < 120) return;
    mede();
    if (calmo) desenha(0);
  });
  if (calmo) desenha(0);
  else {
    const roda = (ms) => { if (naTela.has(hero)) desenha(ms); requestAnimationFrame(roda); };
    requestAnimationFrame(roda);
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      hero.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
      hero.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
      const r = hero.getBoundingClientRect();
      if (brilhos.length < 60) brilhos.push({ x: e.clientX - r.left + Math.random() * 16 - 8, y: e.clientY - r.top, l: 1, c: sorteia(['#fff', '#ffe02e', '#ff8df0', '#7fe8ff']) });
    });
  }
}

/* ---------- gatinho de pixel ---------- */
{
  const mapa = [
    '...............Y.Y.Y..',
    '...............YYYYY..',
    '.............KK.....KK',
    'KK...........KWKKKKKWK',
    'KWK..........KWWWWWWWK',
    '.KWK.KKKKKKKKKWWWWWWWK',
    '..KKKPPPPPPPPKWWEWWEWK',
    '...KPPPFPPPFPKWWEWWEWK',
    '...KPPPPPPPPPKWRWKKWRK',
    '...KPFPPPFPPPKWWWWWWWK',
    '...KPPPPPPPPPPKKKKKKK.',
    '...KKKKKKKKKKKKKKK....',
    '...KWK.KWK..KWK.KWK...',
    '...KKK.KKK..KKK.KKK...',
  ];
  const cor = { K: '#250759', W: '#fff', P: '#ff8fdc', F: '#e83ba8', Y: '#ffd21f', E: '#250759', R: '#ffb0d8' };
  const pixels = mapa.map((l, y) => [...l].map((c, x) => (cor[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${cor[c]}"/>` : '')).join('')).join('');
  $('#gatinho').innerHTML = `<svg viewBox="0 0 22 14" shape-rendering="crispEdges">${pixels}</svg>`;
  $('.voo').addEventListener('animationiteration', (e) => {
    if (e.animationName === 'cruza') e.currentTarget.style.setProperty('--alto', 6 + Math.random() * 60 + '%');
  });
}

/* ---------- explosões ---------- */
function solta(x, y, coisas, classe = 'solto', qtd = 12) {
  if (calmo) return;
  for (let i = 0; i < qtd; i++) {
    const s = document.createElement('span');
    s.className = classe;
    s.setAttribute('aria-hidden', 'true');
    s.textContent = sorteia(coisas);
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    if (classe === 'solto') s.style.fontSize = `${18 + Math.random() * 22}px`;
    document.body.append(s);
    const a = Math.random() * 6.28, d = 70 + Math.random() * 130;
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d - 60;
    s.animate([
      { transform: 'translate(-50%,-50%) scale(.2)' },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1) rotate(${dx / 8}deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx * 1.15}px),calc(-50% + ${dy + 130}px)) rotate(${dx / 4}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => s.remove();
  }
}
$$('.bicho').forEach((b) => b.addEventListener('click', (e) => solta(e.clientX, e.clientY, ['💖', '⭐', '💜', '✨', '💛'])));
$$('.botao').forEach((b) => b.addEventListener('pointerenter', () => {
  const r = b.getBoundingClientRect();
  solta(r.left + r.width / 2, r.top + r.height / 2, ['💖', '⭐', '🎉', '✨', '💛'], 'solto', 16);
}));

/* ---------- chat ---------- */
{
  const GENTE = { Sapo: ['sapo', '#1d7f2a'], Raposa: ['raposa', '#b84300'], Gato: ['gato', '#c4147c'], Unicórnio: ['unicornio', '#6a16e8'] };
  const PAPO = [
    ['Sapo', 'alguém on?'],
    ['Raposa', 'eu tô, mas finge que não me viu'],
    ['Gato', 'KKKKKKKKKK'],
    ['Sapo', 'entra na call aí'],
    ['Unicórnio', '5 min'],
    ['Raposa', 'os 5 min do unicórnio são 2 horas'],
    ['Gato', 'cheguei, o que eu perdi?'],
    ['Sapo', 'tudo kkkkk'],
    ['Unicórnio', 'bora jogar alguma coisa'],
    ['Gato', 'bora, mas hoje eu não carrego ninguém'],
    ['Raposa', 'você nunca carregou'],
    ['Sapo', 'KKKKKKKK acabou com ele'],
  ];
  const lista = $('#conversa'), dig = $('#digitando'), sec = $('#conta');
  let i = 0;
  const poe = () => {
    const [quem, texto] = PAPO[i++ % PAPO.length], [rosto, cor] = GENTE[quem];
    const m = document.createElement('div');
    m.className = 'msg';
    m.style.setProperty('--c', cor);
    m.innerHTML = `<i data-emoji="${rosto}"></i><div><b>${quem}</b><p>${texto}</p></div>`;
    lista.append(m);
    emoji(m.firstChild);
    while (lista.children.length > 7) {
      lista.firstChild.firstChild.anim?.destroy();
      lista.firstChild.remove();
    }
  };
  poe(); poe(); poe(); poe();
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    if (calmo) return;
    for (;;) {
      await espera(700);
      if (!naTela.has(sec) || document.hidden) continue;
      const [quem, texto] = PAPO[i % PAPO.length];
      dig.lastChild.textContent = `${quem} está digitando`;
      dig.classList.add('on');
      await espera(900 + texto.length * 28);
      dig.classList.remove('on');
      poe();
    }
  })();
}

/* ---------- call ---------- */
{
  const vagas = $$('#vagas button'), rel = $('#relogio');
  const dois = (n) => String(n).padStart(2, '0');
  let s = 4 * 3600 + 12 * 60 + 9;
  setInterval(() => {
    s++;
    rel.textContent = `${Math.floor(s / 3600)}:${dois(Math.floor(s / 60) % 60)}:${dois(s % 60)}`;
  }, 1000);
  if (!calmo) setInterval(() => {
    vagas.forEach((v) => v.classList.remove('fala'));
    sorteia(vagas).classList.add('fala');
    if (Math.random() < 0.35) sorteia(vagas).classList.add('fala');
  }, 1100);
  vagas.forEach((v) => {
    const nome = v.dataset.nome;
    v.setAttribute('aria-label', `Fazer ${nome === 'Raposa' ? 'a' : 'o'} ${nome} rir`);
    v.addEventListener('click', () => {
      const r = v.getBoundingClientRect();
      v.classList.add('fala');
      solta(r.left + r.width / 2, r.top + r.height / 2, ['KKKKK', 'kkkk', 'KKKKKKKK', 'AHAHA', 'para kkkk'], 'kkk', 7);
    });
  });
}

/* ---------- faixas ---------- */
for (const [faixa, frases] of [
  ['.rosa', ['KKKKKKKKKK', 'entra na call', 'só mais uma partida', 'quem chamou o sapo?', 'cheguei']],
  ['.roxa', ['só 5 minutinhos', 'alguém on?', 'amanhã eu durmo', 'conta aquela de novo', 'kkkkkkkkkkk']],
]) {
  $(`.faixa${faixa} div`).innerHTML = frases.map((x) => `${x} ★ `).join('').repeat(4);
}

/* ---------- quantos estão online (API pública do Discord) ---------- */
fetch('https://discord.com/api/v10/invites/YRynXHSCH?with_counts=true')
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((d) => {
    const n = d.approximate_presence_count;
    if (!n) return;
    const o = $('#online');
    o.textContent = `${n} ${n === 1 ? 'pessoa' : 'pessoas'} online agora`;
    o.hidden = false;
  })
  .catch(() => {});
