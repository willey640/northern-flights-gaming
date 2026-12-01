for (const card of document.querySelectorAll('[data-trading-card]')) {
  const faces = card.querySelector('.trading-faces');
  const front = card.querySelector('[data-face="front"]');
  const back = card.querySelector('[data-face="back"]');
  const button = card.querySelector('.trading-flip');
  const name = card.dataset.tradingCard;

  function showFace(showBack) {
    faces.classList.toggle('is-flipped', showBack);
    front.setAttribute('aria-hidden', String(showBack));
    back.setAttribute('aria-hidden', String(!showBack));
    const label = showBack ? 'Show front' : 'Show back';
    button.textContent = label;
    button.setAttribute('aria-label', `${label} of ${name}’s card`);
  }

  showFace(false);
  faces.classList.add('is-interactive');
  button.hidden = false;
  button.addEventListener('click', () => showFace(!faces.classList.contains('is-flipped')));
  faces.addEventListener('click', () => button.click());
}
