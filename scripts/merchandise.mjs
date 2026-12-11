const title = 'Official Cribbage of Chaos wooden crib board';
const price = '$100 CAD';
const artwork = 'cribbage-of-chaos-poster.png';
const poster = (loading, alt) => `<img src="/assets/images/${artwork}" width="1122" height="1402" loading="${loading}" decoding="async" alt="${alt}">`;
const details = `<p class="merch-price">${price}</p>
  <ul class="merch-details"><li>Made in Canada</li><li>Featured in Cribbage of Chaos</li></ul>`;

export function christmasPromotion() {
  return `<section class="section" aria-labelledby="christmas-promotion">
    <div class="wrap merch-panel merch-promotion">
      <div class="merch-copy">
        <h2 id="christmas-promotion">Bring the Chaos Home This Christmas!</h2>
        <p>Give a Cribbage of Chaos fan the wooden crib board featured in the game.</p>
        ${details}
        <a class="button" href="/store/">Visit the Store</a>
      </div>
      <a class="merch-poster" href="/store/" aria-label="View the official Cribbage of Chaos wooden crib board in the store">
        ${poster('lazy', 'Cribbage of Chaos poster showing the engraved wooden crib board')}
      </a>
    </div>
  </section>`;
}

export function registerStore(page, contact) {
  const description = 'Explore the official Cribbage of Chaos wooden crib board. Made in Canada, featured in the game, and priced at $100 CAD. Order inquiries are welcome.';
  page('/store/', 'Merchandise Store', description, `
    <div class="wrap page-heading"><h1>Merchandise Store</h1></div>
    <section class="wrap merch-panel merch-product" aria-labelledby="crib-board">
      <div class="merch-copy">
        <h2 id="crib-board">${title}</h2>
        <p>Play a round at home on the official wooden board featured in Cribbage of Chaos.</p>
        ${details}
        <a class="button" href="${contact}">Ask About Ordering</a>
        <p class="merch-inquiry">Use the contact form to ask about availability and delivery. Include “Cribbage of Chaos wooden crib board” in your message.</p>
        <p><a href="/cribbage/">Explore the game</a></p>
      </div>
      <div class="merch-poster">
        ${poster('eager', 'Cribbage of Chaos advertisement showing the engraved wooden crib board from several angles')}
      </div>
    </section>`, {share: artwork});
}
