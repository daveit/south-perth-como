/// <reference path="../pb_data/types.d.ts" />
// Schema for the South Perth & Como business directory (PocketBase v0.23+).
// Public can read published listings. Only superusers can create/edit (the /admin page logs in as one).

migrate((app) => {
	const timestamps = () => [
		{ name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
		{ name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
	];
	const suburb = () => ({ name: 'suburb', type: 'select', maxSelect: 1, values: ['South Perth', 'Como'] });

	const precincts = new Collection({
		type: 'base',
		name: 'precincts',
		listRule: '',
		viewRule: '',
		createRule: null,
		updateRule: null,
		deleteRule: null,
		fields: [
			{ name: 'name', type: 'text', required: true, max: 100 },
			{ name: 'slug', type: 'text', required: true, max: 100, pattern: '^[a-z0-9-]+$' },
			suburb(),
			{ name: 'lat', type: 'number' },
			{ name: 'lng', type: 'number' },
			{ name: 'zoom', type: 'number', onlyInt: true },
			{ name: 'sort', type: 'number', onlyInt: true },
			...timestamps()
		],
		indexes: ['CREATE UNIQUE INDEX idx_precincts_slug ON precincts (slug)']
	});
	app.save(precincts);

	const categories = new Collection({
		type: 'base',
		name: 'categories',
		listRule: '',
		viewRule: '',
		createRule: null,
		updateRule: null,
		deleteRule: null,
		fields: [
			{ name: 'name', type: 'text', required: true, max: 100 },
			{ name: 'slug', type: 'text', required: true, max: 100, pattern: '^[a-z0-9-]+$' },
			{ name: 'icon', type: 'text', max: 16 },
			{ name: 'sort', type: 'number', onlyInt: true },
			...timestamps()
		],
		indexes: ['CREATE UNIQUE INDEX idx_categories_slug ON categories (slug)']
	});
	app.save(categories);

	const businesses = new Collection({
		type: 'base',
		name: 'businesses',
		listRule: 'published = true',
		viewRule: 'published = true',
		createRule: null,
		updateRule: null,
		deleteRule: null,
		fields: [
			{ name: 'name', type: 'text', required: true, max: 200 },
			{ name: 'slug', type: 'text', required: true, max: 200, pattern: '^[a-z0-9-]+$' },
			{ name: 'description', type: 'text', max: 5000 },
			{ name: 'precinct', type: 'relation', collectionId: precincts.id, maxSelect: 1, cascadeDelete: false },
			{ name: 'categories', type: 'relation', collectionId: categories.id, maxSelect: 10, cascadeDelete: false },
			{ name: 'address', type: 'text', max: 300 },
			suburb(),
			{ name: 'postcode', type: 'text', max: 10 },
			{ name: 'phone', type: 'text', max: 50 },
			{ name: 'email', type: 'email' },
			{ name: 'website', type: 'url' },
			{ name: 'facebook', type: 'url' },
			{ name: 'instagram', type: 'url' },
			{ name: 'hours', type: 'json', maxSize: 20000 },
			{ name: 'lat', type: 'number' },
			{ name: 'lng', type: 'number' },
			{
				name: 'photo',
				type: 'file',
				maxSelect: 1,
				maxSize: 10485760,
				mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic'],
				thumbs: ['400x300', '800x600', '1600x1200']
			},
			{ name: 'is_sample', type: 'bool' },
			{ name: 'published', type: 'bool' },
			{ name: 'source', type: 'text', max: 200 },
			{ name: 'google_place_id', type: 'text', max: 200 },
			...timestamps()
		],
		indexes: ['CREATE UNIQUE INDEX idx_businesses_slug ON businesses (slug)']
	});
	app.save(businesses);
}, (app) => {
	for (const name of ['businesses', 'categories', 'precincts']) {
		try {
			app.delete(app.findCollectionByNameOrId(name));
		} catch (_) {}
	}
});
