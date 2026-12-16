// Menu sanduíche
const botao = document.querySelector('.sanduiche');
const menu = document.getElementById('menu');

function alternaMenu(abrir) {
  menu.classList.toggle('aberto', abrir);
  botao.setAttribute('aria-expanded', abrir);
  botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
}
botao.addEventListener('click', () => alternaMenu(!menu.classList.contains('aberto')));
menu.addEventListener('click', (e) => e.target.closest('a') && alternaMenu(false));
document.addEventListener('click', (e) => e.target.closest('.topo') || alternaMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('aberto')) {
    alternaMenu(false);
    botao.focus();
  }
});

// Entrada suave dos blocos
const entrada = new IntersectionObserver((itens) => {
  itens.filter((i) => i.isIntersecting).forEach((i, n) => {
    i.target.style.setProperty('--atraso', `${n * 0.07}s`);
    i.target.classList.add('entrou');
    entrada.unobserve(i.target);
  });
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-entra]').forEach((el) => entrada.observe(el));

// Item ativo do menu conforme a seção no meio da tela
const links = [...menu.querySelectorAll('a')];
const secao = new IntersectionObserver((itens) => {
  itens.filter((i) => i.isIntersecting).forEach((i) => {
    const ativo = links.find((a) => a.hash === `#${i.target.id}`);
    links.forEach((a) => (a === ativo ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  });
}, { rootMargin: '-50% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => secao.observe(s));

// Carrossel: 3 cards nítidos (1 no celular), pontas desfocadas.
// Passa sozinho, para com o mouse em cima e acompanha o arrasto.
const carrossel = document.querySelector('.carrossel');
const trilho = carrossel.querySelector('.cards');
const cards = [...trilho.children];
const total = cards.length;
const INTERVALO = 2500;
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const telaLarga = matchMedia('(min-width: 900px)');
let atual = 0;
let visivel = false;
let mouseEmCima = false;
let toque = null;
let relogio;

const pontos = cards.map((_, i) => {
  const ponto = document.createElement('button');
  ponto.type = 'button';
  ponto.setAttribute('aria-label', `Ver card ${i + 1} de ${total}`);
  ponto.addEventListener('click', () => vaiPara(i));
  return ponto;
});
carrossel.querySelector('.carrossel__pontos').append(...pontos);

function poe(card, d) {
  card.dataset.d = d;
  card.style.setProperty('--d', d);
}

function posiciona(passo) {
  const nitidos = telaLarga.matches ? 1 : 0;
  cards.forEach((card, i) => {
    const antes = Number(card.dataset.d);
    let d = (i - atual + total) % total;
    if (d > total / 2) d -= total;
    if (d === total / 2 && passo > 0) d = -d;
    // Quem dá a volta reaparece do outro lado sem cruzar a tela
    if (card.dataset.d !== undefined && Math.abs(d - antes) > total / 2) {
      card.style.transition = 'none';
      poe(card, antes + Math.sign(d - antes) * total);
      card.offsetWidth;
      card.style.transition = '';
    }
    poe(card, d);
    card.setAttribute('aria-hidden', Math.abs(d) > nitidos);
    pontos[i].toggleAttribute('aria-current', d === 0);
  });
}

function agenda() {
  clearTimeout(relogio);
  if (semMovimento || !visivel || mouseEmCima || toque || document.hidden || carrossel.querySelector(':focus-visible')) return;
  relogio = setTimeout(() => vaiPara(atual + 1), INTERVALO);
}

function vaiPara(i) {
  const passo = i - atual;
  atual = (i + total) % total;
  posiciona(passo);
  agenda();
}

carrossel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { mouseEmCima = true; agenda(); } });
carrossel.addEventListener('pointerleave', () => { mouseEmCima = false; agenda(); });
carrossel.addEventListener('focusin', agenda);
carrossel.addEventListener('focusout', () => setTimeout(agenda));
document.addEventListener('visibilitychange', agenda);
telaLarga.addEventListener('change', () => posiciona(0));
new IntersectionObserver(([i]) => { visivel = i.isIntersecting; agenda(); }, { threshold: 0.4 }).observe(carrossel);

// Arrasto com mouse ou dedo
trilho.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  toque = { x: e.clientX, id: e.pointerId, largura: cards[0].offsetWidth * 1.08, arrasto: 0, alvo: e.target.closest('li') };
  agenda();
});
addEventListener('pointermove', (e) => {
  if (toque?.id !== e.pointerId) return;
  const px = e.clientX - toque.x;
  if (Math.abs(px) < 6 && !toque.arrasto) return;
  toque.arrasto = Math.max(-1.2, Math.min(1.2, px / toque.largura));
  trilho.classList.add('arrastando');
  // O card escondido entra pelo lado para onde se puxa
  const oculto = cards.find((c) => Math.abs(c.dataset.d) === total / 2);
  if (oculto) poe(oculto, toque.arrasto > 0 ? -total / 2 : total / 2);
  trilho.style.setProperty('--arrasto', toque.arrasto);
});
function solta(e) {
  if (toque?.id !== e.pointerId) return;
  const { arrasto, alvo } = toque;
  toque = null;
  trilho.classList.remove('arrastando');
  trilho.style.setProperty('--arrasto', 0);
  if (e.type === 'pointerup' && Math.abs(arrasto) > 0.12) vaiPara(atual - Math.sign(arrasto));
  else if (e.type === 'pointerup' && !arrasto && alvo) vaiPara(atual + Number(alvo.dataset.d));
  else agenda();
}
addEventListener('pointerup', solta);
addEventListener('pointercancel', solta);

posiciona(0);
