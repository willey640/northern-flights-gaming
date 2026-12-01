for (const card of document.querySelectorAll('[data-trading-card]')) {
  const front = card.querySelector('[data-face="front"]');
  const back = card.querySelector('[data-face="back"]');
  const button = card.querySelector('.trading-flip');
  const name = card.dataset.tradingCard;

  function showFace(showBack) {
    front.hidden = showBack;
    back.hidden = !showBack;
    const label = showBack ? 'Show front' : 'Show back';
    button.textContent = label;
    button.setAttribute('aria-label', `${label} of ${name}’s card`);
  }

  showFace(false);
  button.hidden = false;
  button.addEventListener('click', () => showFace(back.hidden));
}
