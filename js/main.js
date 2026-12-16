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
