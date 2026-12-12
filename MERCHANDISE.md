# Northern Flights Gaming merchandise

Edit `data/merch.json` to manage the promotional catalog. The store link currently points to the official Printify Pop-Up Store. Change `storeUrl` to `https://shop.nfdg.ca/` after that address serves the store. Individual product buttons keep their own `productUrl`. Set `storeUrl` to an empty string to show **Merch Coming Soon** and hide purchase buttons and product listings.

## Add or update a product

1. Publish the product in Printify first. Open its public product page and copy the HTTPS URL.
2. Save the official mockup in `assets/merch/`. A square JPEG or WebP around 760 pixels wide is a good default. Keep the file name lowercase and use hyphens. Add a meaningful `imageAlt` that describes what the mockup shows.
3. Copy an existing object in `data/merch.json` as a template. Give it a unique `id`, then update `name`, `game`, `category`, `description`, `image`, `imageAlt`, and `productUrl`. Image paths begin with `/assets/merch/`.
4. Set `published` to `true` to show the product. Set `featured` to `true` to include it in Featured Merchandise, or `new` to `true` to show the New badge. Lower `order` values appear first.
5. Run `npm run build` and `npm run check`, then preview with `npm run preview`. The generated GitHub Pages website is in `docs/`.

Set `published` to `false` to hide a product everywhere, including game pages. Remove the object to retire the listing entirely. An unused mockup can be removed from both `assets/merch/` and the generated `docs/assets/merch/` directory.

Use a game slug from `data/games.json` to make matching products appear on that game's page. The catalog also recognizes `calamity`, `contestant`, `carnage`, and `northern-flights-gaming` as collection slugs. Shared-brand products use `northern-flights-gaming`. Collections appear after their first product is published. Storefront purchases, inventory, variations and shipping stay with Printify.
