const catalog = document.querySelector('#browse-merch');
const controls = catalog?.querySelector('[data-merch-filters]');

if (controls) {
  const buttons = [...controls.querySelectorAll('[data-game-filter]')];
  const cards = [...catalog.querySelectorAll('[data-merch-game]')];
  const status = controls.querySelector('[data-merch-count]');

  function selectGame(game) {
    let count = 0;
    for (const card of cards) {
      card.hidden = Boolean(game) && card.dataset.merchGame !== game;
      count += Number(!card.hidden);
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.gameFilter === game));
    }
    status.textContent = count + (count === 1 ? ' product' : ' products');
  }

  controls.hidden = false;
  selectGame('');
  for (const button of buttons) {
    button.addEventListener('click', () => selectGame(button.dataset.gameFilter));
  }
  for (const link of document.querySelectorAll('[data-collection-link]')) {
    link.addEventListener('click', () => selectGame(link.dataset.collectionLink));
  }
}
