import fs from 'node:fs';
import path from 'node:path';

const gameCollections = [
  { slug: 'discmon', name: 'DiscMon' },
  { slug: 'caboom', name: 'Caboom of Chaos' },
  { slug: 'calamity', name: 'Calamity of Chaos' },
  { slug: 'contestant', name: 'Contestant of Chaos' },
  { slug: 'carnage', name: 'Carnage of Chaos' },
  { slug: 'northern-flights-gaming', name: 'Northern Flights Gaming', image: 'nfdg-logo.png' },
];

const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function secureUrl(value, label) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error(label + ' must be a public HTTPS URL');
  }
  return url.href;
}

export function createMerch(config, games, root) {
  const storeUrl = config.storeUrl?.trim() ? secureUrl(config.storeUrl, 'storeUrl') : '';
  const gamesBySlug = new Map(games.map(game => [game.slug, game]));
  const collections = new Map(gameCollections.map(collection =>
    [collection.slug, { ...collection, image: collection.image ?? gamesBySlug.get(collection.slug)?.image }]));
  for (const game of games) {
    if (!collections.has(game.slug)) collections.set(game.slug, game);
  }

  const ids = new Set();
  const products = storeUrl ? config.products.filter(product => product.published === true).map(product => {
    const { id, name, game, category, description, image, imageAlt, productUrl, order } = product;
    if (!id || ids.has(id)) throw new Error('Published merchandise requires a unique product ID: ' + id);
    ids.add(id);
    if (!collections.has(game)) throw new Error('Unknown merchandise game for ' + id + ': ' + game);
    if (![name, category, description, imageAlt].every(value => typeof value === 'string' && value.trim())
      || !Number.isFinite(order)) throw new Error('Incomplete published merchandise entry: ' + id);
    if (!/^\/assets\/merch\/(?:[\w-]+\/)*[\w.-]+\.(?:jpe?g|png|webp|avif)$/i.test(image)
      || !fs.existsSync(path.join(root, image.slice(1)))) throw new Error('Missing or invalid mockup for ' + id + ': ' + image);
    return { ...product, productUrl: secureUrl(productUrl, 'productUrl for ' + id) };
  }).sort((first, second) => first.order - second.order) : [];

  const featured = products.filter(product => product.featured === true);
  const activeCollections = [...collections.values()].filter(collection =>
    products.some(product => product.game === collection.slug));

  const productImage = (product, loading = 'lazy') => '<img src="' + escape(product.image)
    + '" alt="' + escape(product.imageAlt) + '" width="760" height="760" loading="' + loading + '" decoding="async">';
  const external = (url, label, className = 'button') => '<a class="' + className + '" href="' + escape(url)
    + '" target="_blank" rel="noopener noreferrer">' + label
    + '<span class="shop-sr-only"> (opens in a new tab)</span></a>';

  function productCards(items) {
    return '<div class="shop-grid">' + items.map(product => {
      const collection = collections.get(product.game);
      const badge = product.new === true ? 'New' : product.featured === true ? 'Featured' : '';
      return '<article class="shop-card" data-merch-game="' + escape(product.game) + '">'
        + '<div class="shop-card-art">' + productImage(product) + (badge ? '<span class="badge">' + badge + '</span>' : '') + '</div>'
        + '<div class="shop-card-copy"><p class="shop-meta">' + escape(collection.name) + '<span aria-hidden="true"> · </span>'
        + escape(product.category) + '</p><h3>' + escape(product.name) + '</h3><p>' + escape(product.description) + '</p>'
        + external(product.productUrl, 'View Product<span class="shop-sr-only">: ' + escape(product.name) + '</span>', 'button secondary')
        + '</div></article>';
    }).join('') + '</div>';
  }

  function showcase(eager = false) {
    const picks = [...featured, ...products.filter(product => !featured.includes(product))].slice(0, 2);
    return picks.length
      ? '<div class="shop-showcase' + (picks.length === 1 ? ' shop-showcase-single' : '') + '">'
        + picks.map((product, index) => productImage(product, eager && index === 0 ? 'eager' : 'lazy')).join('') + '</div>'
      : '<div class="shop-showcase shop-showcase-brand"><img src="/assets/images/nfdg-logo.png" alt="Northern Flights logo" width="256" height="256" loading="lazy" decoding="async"></div>';
  }

  function collectionCards() {
    return activeCollections.map(collection => {
      const image = collection.image
        ? '<img src="/assets/images/' + escape(collection.image) + '" loading="lazy" decoding="async" alt="">'
        : '';
      return '<a class="shop-collection" href="#browse-merch" data-collection-link="' + escape(collection.slug) + '">'
        + image + '<span>' + escape(collection.name) + '</span></a>';
    }).join('');
  }

  function pageBody() {
    const intro = '<section class="shop-hero"><div class="wrap shop-hero-inner"><div class="shop-intro">'
      + '<p class="eyebrow">Official Merch</p><h1>Bring the <span>Chaos</span> Home!</h1>'
      + '<p class="lead">Rep your favourite Northern Flights Gaming characters with official apparel, accessories, and collectibles.</p>'
      + (storeUrl
        ? external(storeUrl, 'Shop All Merch') + '<p class="shop-external-note">Opens the Printify store in a new tab.</p>'
        : '<div class="shop-coming-soon"><strong>Merch Coming Soon</strong><p>Check back for the official store launch.</p></div>')
      + '</div>' + showcase(true) + '</div></section>';
    const picks = featured.length ? '<section class="section" aria-labelledby="featured-merch"><div class="wrap">'
      + '<div class="section-head"><h2 id="featured-merch">Featured Merchandise</h2></div>' + productCards(featured)
      + '</div></section>' : '';
    const categories = activeCollections.length ? '<section class="section" aria-labelledby="shop-by-game"><div class="wrap">'
      + '<div class="section-head"><h2 id="shop-by-game">Shop by Game</h2></div>'
      + '<div class="shop-collections">' + collectionCards() + '</div></div></section>' : '';
    const catalog = products.length ? '<section class="section" id="browse-merch" aria-labelledby="browse-merch-title"><div class="wrap">'
      + '<div class="section-head"><h2 id="browse-merch-title">All Merchandise</h2></div>'
      + '<div class="shop-filters" data-merch-filters hidden><div class="shop-filter-buttons" role="group" aria-label="Filter merchandise by game">'
      + '<button type="button" data-game-filter="" aria-pressed="true">All games</button>'
      + activeCollections.map(collection => '<button type="button" data-game-filter="' + escape(collection.slug)
        + '" aria-pressed="false">' + escape(collection.name) + '</button>').join('')
      + '</div><p class="shop-meta" role="status" data-merch-count></p></div>'
      + productCards(products) + '</div></section>' : '';
    const information = '<section class="section" aria-labelledby="shop-information"><div class="wrap">'
      + '<div class="merch-panel shop-info"><h2 id="shop-information">About the Merch</h2>'
      + '<p>This is official Northern Flights Gaming merchandise. Products are made to order. Orders are processed and fulfilled through Printify. Available shipping options and costs are shown at checkout.</p>'
      + '</div></div></section>';
    const script = products.length ? '<script defer src="/assets/merch-filter.js"></script>' : '';
    return intro + picks + categories + catalog + information + script;
  }

  return {
    pageBody,
    homepagePromotion() {
      return '<section class="section" aria-labelledby="wear-the-chaos"><div class="wrap merch-panel shop-home-promo">'
        + '<div class="merch-copy"><h2 id="wear-the-chaos">WEAR THE CHAOS</h2>'
        + '<p>Your favourite characters are breaking out of the game. Discover official Northern Flights Gaming merchandise.</p>'
        + '<a class="button" href="/merch/">Explore Merch</a></div>' + showcase() + '</div></section>';
    },
    forGame(slug) {
      const items = products.filter(product => product.game === slug);
      return items.length ? '<section class="section" aria-labelledby="game-merch"><div class="wrap">'
        + '<div class="section-head"><h2 id="game-merch">Official Merchandise</h2><a href="/merch/">Browse all merch</a></div>'
        + productCards(items) + '</div></section>' : '';
    },
  };
}
