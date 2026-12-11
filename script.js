// Os adesivos do topo podem ser arrastados com o mouse; um toque solta corações.
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

function coracoes(x, y) {
  if (calmo) return;
  for (let i = 0; i < 8; i++) {
    const c = document.createElement('span');
    c.className = 'coracao';
    c.textContent = ['💖', '💛', '💜', '⭐'][i % 4];
    c.style.left = x - 12 + 'px';
    c.style.top = y - 12 + 'px';
    document.body.append(c);
    const a = (i / 8) * Math.PI * 2, d = 70 + Math.random() * 50;
    c.animate(
      [{ transform: 'scale(.4)' }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 30}px) scale(1.1)`, opacity: 0 }],
      { duration: 800, easing: 'cubic-bezier(.2,.8,.4,1)' }
    ).onfinish = () => c.remove();
  }
}

document.querySelectorAll('.adesivos img').forEach((img) => {
  let px = 0, py = 0, inicio = null, moveu = false;
  img.addEventListener('pointerdown', (e) => {
    moveu = false;
    if (e.pointerType !== 'mouse' || e.button) return;
    inicio = { x: e.clientX - px, y: e.clientY - py };
    img.setPointerCapture(e.pointerId);
    img.classList.add('pego');
  });
  img.addEventListener('pointermove', (e) => {
    if (!inicio) return;
    const nx = e.clientX - inicio.x, ny = e.clientY - inicio.y;
    if (Math.hypot(nx - px, ny - py) > 3) moveu = true;
    px = nx; py = ny;
    img.style.translate = `${px}px ${py}px`;
  });
  const solta = () => { inicio = null; img.classList.remove('pego'); };
  img.addEventListener('pointerup', solta);
  img.addEventListener('pointercancel', solta);
  img.addEventListener('click', (e) => { if (!moveu) coracoes(e.clientX, e.clientY); });
});
