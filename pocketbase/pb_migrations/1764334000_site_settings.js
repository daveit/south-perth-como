/// <reference path="../pb_data/types.d.ts" />
// One-row "settings" collection for site-wide switches (coming soon / maintenance mode).
// Anyone can read it; only superusers can change it (from /admin).

migrate((app) => {
	const settings = new Collection({
		type: 'base',
		name: 'settings',
		listRule: '',
		viewRule: '',
		createRule: null,
		updateRule: null,
		deleteRule: null,
		fields: [
			{ name: 'mode', type: 'select', required: true, maxSelect: 1, values: ['live', 'coming_soon', 'maintenance'] },
			{ name: 'headline', type: 'text', max: 200 },
			{ name: 'message', type: 'text', max: 2000 },
			{ name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
		]
	});
	app.save(settings);

	const rec = new Record(settings);
	rec.set('id', 'sitesettings000');
	// Start hidden so a fresh live server doesn't show half-configured content. Switch to "live" in /admin.
	rec.set('mode', 'coming_soon');
	// Headline/message left blank so each mode uses its own default wording (see HoldingPage.svelte).
	app.save(rec);
}, (app) => {
	try {
		app.delete(app.findCollectionByNameOrId('settings'));
	} catch (_) {}
});
