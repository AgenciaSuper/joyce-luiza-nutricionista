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

// Carrossel: centro nítido, laterais desfocadas, troca automática
const carrossel = document.querySelector('.carrossel');
const cards = [...carrossel.querySelectorAll('.cards li')];
const controles = carrossel.querySelector('.carrossel__controles');
const pausar = controles.querySelector('[data-acao="pausar"]');
const total = cards.length;
const INTERVALO = 4500;
let atual = 0;
let parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
let visivel = false;
let mouseEmCima = false;
let relogio;

const pontos = cards.map((_, i) => {
  const ponto = document.createElement('button');
  ponto.type = 'button';
  ponto.setAttribute('aria-label', `Ver card ${i + 1} de ${total}`);
  ponto.addEventListener('click', () => vaiPara(i));
  return ponto;
});
controles.querySelector('.carrossel__pontos').append(...pontos);
controles.hidden = false;

function posiciona(passo) {
  cards.forEach((card, i) => {
    const antes = Number(card.dataset.d);
    let d = (i - atual + total) % total;
    if (d > total / 2) d -= total;
    if (d === total / 2 && passo > 0) d = -d;
    // Quem dá a volta reaparece do outro lado sem cruzar a tela
    if (card.dataset.d !== undefined && Math.abs(d - antes) > total / 2) {
      card.style.transition = 'none';
      card.style.setProperty('--d', antes + Math.sign(d - antes) * total);
      card.offsetWidth;
      card.style.transition = '';
    }
    card.dataset.d = d;
    card.style.setProperty('--d', d);
    card.setAttribute('aria-hidden', d !== 0);
    pontos[i].toggleAttribute('aria-current', d === 0);
  });
}

function agenda() {
  clearTimeout(relogio);
  const focado = carrossel.querySelector(':focus-visible');
  if (parado || !visivel || mouseEmCima || focado || document.hidden) return;
  relogio = setTimeout(() => vaiPara(atual + 1), INTERVALO);
}

function vaiPara(i) {
  const passo = i - atual;
  atual = (i + total) % total;
  posiciona(passo);
  agenda();
}

function atualizaPausa() {
  carrossel.classList.toggle('parado', parado);
  pausar.setAttribute('aria-label', parado ? 'Retomar troca automática' : 'Pausar troca automática');
  carrossel.querySelector('.cards').setAttribute('aria-live', parado ? 'polite' : 'off');
  agenda();
}

controles.querySelector('[data-acao="voltar"]').addEventListener('click', () => vaiPara(atual - 1));
controles.querySelector('[data-acao="avancar"]').addEventListener('click', () => vaiPara(atual + 1));
pausar.addEventListener('click', () => { parado = !parado; atualizaPausa(); });

carrossel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { mouseEmCima = true; agenda(); } });
carrossel.addEventListener('pointerleave', () => { mouseEmCima = false; agenda(); });
carrossel.addEventListener('focusin', agenda);
carrossel.addEventListener('focusout', () => setTimeout(agenda));
document.addEventListener('visibilitychange', agenda);
new IntersectionObserver(([i]) => { visivel = i.isIntersecting; agenda(); }, { threshold: 0.4 }).observe(carrossel);

// Arrastar ou tocar num card lateral
let inicioX = null;
carrossel.querySelector('.cards').addEventListener('pointerdown', (e) => { inicioX = e.clientX; });
addEventListener('pointercancel', () => { inicioX = null; });
addEventListener('pointerup', (e) => {
  if (inicioX === null) return;
  const distancia = e.clientX - inicioX;
  inicioX = null;
  if (Math.abs(distancia) > 40) vaiPara(atual - Math.sign(distancia));
  else if (Math.abs(distancia) < 8) {
    const d = Number(e.target.closest('.cards li')?.dataset.d ?? 0);
    if (d) vaiPara(atual + d);
  }
});

posiciona(0);
atualizaPausa();
