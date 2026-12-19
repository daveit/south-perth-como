// Generates web/src/lib/sample-data.json and the PocketBase seed migration from one source.
// Business names/positions come from OpenStreetMap (ODbL) around Angelo Street, Nov 2026.
// They are flagged is_sample: true until Dave verifies them on the street.
import { writeFileSync } from 'node:fs';

const precincts = [
	{ id: 'angelostreet000', name: 'Angelo Street', slug: 'angelo-street', suburb: 'South Perth', lat: -31.98085, lng: 115.86330, zoom: 18, sort: 1 },
	{ id: 'mendsstreet0000', name: 'Mends Street', slug: 'mends-street', suburb: 'South Perth', lat: -31.9742, lng: 115.8525, zoom: 17, sort: 2 },
	{ id: 'prestonstreet00', name: 'Preston Street', slug: 'preston-street', suburb: 'Como', lat: -31.99430, lng: 115.86546, zoom: 17, sort: 3 },
	{ id: 'canninghwycomo0', name: 'Canning Highway', slug: 'canning-highway', suburb: 'Como', lat: -31.9890, lng: 115.8706, zoom: 16, sort: 4 },
	{ id: 'coodestreet0000', name: 'Coode Street', slug: 'coode-street', suburb: 'South Perth', lat: -31.9873, lng: 115.8624, zoom: 17, sort: 5 }
];

const categories = [
	['Cafés', 'cafes', '☕'],
	['Restaurants', 'restaurants', '🍽️'],
	['Takeaway', 'takeaway', '🥙'],
	['Supermarkets', 'supermarkets', '🛒'],
	['Fresh Produce', 'fresh-produce', '🥦'],
	['Butchers', 'butchers', '🥩'],
	['Bakeries', 'bakeries', '🥐'],
	['Pharmacies', 'pharmacies', '💊'],
	['Health & Medical', 'health-medical', '🩺'],
	['Hairdressers & Barbers', 'hairdressers', '💇'],
	['Beauty & Nails', 'beauty', '💅'],
	['Fitness', 'fitness', '🏋️'],
	['Florists', 'florists', '💐'],
	['Optometrists', 'optometrists', '👓'],
	['Retail & Gifts', 'retail', '🛍️'],
	['Liquor', 'liquor', '🍷'],
	['Real Estate', 'real-estate', '🏠'],
	['Services', 'services', '🧰']
].map(([name, slug, icon], i) => ({ id: ('cat' + slug.replace(/-/g, '')).padEnd(15, '0').slice(0, 15), name, slug, icon, sort: i + 1 }));
const cat = (slug) => categories.find((c) => c.slug === slug).id;

const wk = (o, c) => [[o, c]];
const B = [
	// name, categories, lat, lng, number, hours, website, description
	['Coles South Perth', ['supermarkets'], -31.9811059, 115.8623349, '53', { mon: wk('08:00', '21:00'), tue: wk('08:00', '21:00'), wed: wk('08:00', '21:00'), thu: wk('08:00', '21:00'), fri: wk('08:00', '21:00'), sat: wk('08:00', '17:00'), sun: wk('11:00', '17:00') }, '', 'Full-line supermarket at the western end of the Angelo Street shops.'],
	['Angelo St. Market', ['fresh-produce'], -31.9811221, 115.8640539, '', null, '', 'Fruit, vegetables and grocery staples.'],
	['Secret Garden Cafe', ['cafes'], -31.9805285, 115.8622532, '', { mon: wk('07:30', '16:30'), tue: wk('07:30', '16:30'), wed: wk('07:30', '16:30'), thu: wk('07:30', '16:30'), fri: wk('07:30', '16:30'), sat: wk('07:30', '17:00'), sun: wk('07:30', '17:00') }, '', 'Café with breakfast and lunch.'],
	['Dirty Habit', ['cafes'], -31.9805517, 115.8625164, '68', null, '', 'Coffee and café food.'],
	['Viaje Coffee', ['cafes'], -31.9805517, 115.8623436, '', null, '', 'Early-opening coffee spot.'],
	['Halo Espresso', ['cafes'], -31.9807685, 115.8635229, '82', null, '', 'Espresso bar.'],
	['Gusto Food', ['cafes'], -31.9808002, 115.8636935, '86', null, 'https://gusto-food.business.site/', 'Café and food.'],
	['Globe Coffee House', ['cafes', 'restaurants'], -31.980609, 115.8630737, '76', { mon: wk('07:00', '20:30'), tue: wk('07:00', '20:30'), wed: wk('07:00', '20:30'), thu: wk('07:00', '20:30'), fri: wk('07:00', '21:00'), sat: wk('07:00', '21:00'), sun: wk('07:00', '14:00') }, '', 'Coffee house open from breakfast through dinner.'],
	["Arik's Kebabs", ['takeaway', 'restaurants'], -31.9811593, 115.8643874, '', null, '', 'Kebabs and takeaway.'],
	['Angelo Street Pharmacy', ['pharmacies'], -31.9806176, 115.8627691, '72', { mon: wk('08:30', '18:00'), tue: wk('08:30', '18:00'), wed: wk('08:30', '18:00'), thu: wk('08:30', '18:00'), fri: wk('08:30', '18:00'), sat: wk('08:30', '17:00'), sun: wk('11:00', '17:00') }, '', 'Community pharmacy.'],
	['Perth Hairstyle Barber', ['hairdressers'], -31.9813066, 115.8642512, '', null, '', 'Barber.'],
	['Barbie Nails Spa', ['beauty'], -31.980568, 115.8626993, '70', { mon: [], tue: wk('09:00', '18:00'), wed: wk('09:00', '18:00'), thu: wk('09:00', '18:00'), fri: wk('09:00', '18:00'), sat: wk('09:00', '18:00'), sun: wk('11:00', '17:00') }, '', 'Nails and beauty.'],
	['Club Pilates', ['fitness'], -31.980779, 115.8635787, '82', null, '', 'Reformer Pilates studio.'],
	['Lilypilly Florist', ['florists'], -31.9808078, 115.8637316, '88', null, 'https://www.lilypillyflowers.com/', 'Florist.'],
	['OPSM South Perth', ['optometrists'], -31.9808236, 115.8638153, '90', null, 'https://www.opsm.com.au/stores/wa/south-perth/opsm-south-perth/2354', 'Optometrist and eyewear.']
];

const slug = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const businesses = B.map(([name, cats, lat, lng, num, hours, website, description], i) => ({
	id: ('sample' + String(i + 1).padStart(3, '0') + slug(name).replace(/-/g, '')).slice(0, 15).padEnd(15, '0'),
	name,
	slug: slug(name),
	description,
	precinct: 'angelostreet000',
	categories: cats.map(cat),
	address: num ? `${num} Angelo Street` : 'Angelo Street',
	suburb: 'South Perth',
	postcode: '6151',
	phone: '',
	email: '',
	website,
	facebook: '',
	instagram: '',
	hours,
	lat,
	lng,
	is_sample: true,
	published: true,
	source: 'OpenStreetMap (unverified sample)'
}));

const data = { precincts, categories, businesses };
writeFileSync(new URL('../web/src/lib/sample-data.json', import.meta.url), JSON.stringify(data, null, '\t') + '\n');

const mig = `/// <reference path="../pb_data/types.d.ts" />
// Seeds precincts, categories and SAMPLE Angelo Street businesses.
// Generated by tools/seed-data.mjs. Sample businesses have is_sample = true.
// Names and positions come from OpenStreetMap (ODbL) and are unverified.
const DATA = ${JSON.stringify(data)};

migrate((app) => {
	const put = (collectionName, row, fields) => {
		const col = app.findCollectionByNameOrId(collectionName);
		const rec = new Record(col);
		rec.set('id', row.id);
		for (const f of fields) rec.set(f, row[f]);
		app.save(rec);
	};
	for (const p of DATA.precincts) put('precincts', p, ['name', 'slug', 'suburb', 'lat', 'lng', 'zoom', 'sort']);
	for (const c of DATA.categories) put('categories', c, ['name', 'slug', 'icon', 'sort']);
	for (const b of DATA.businesses)
		put('businesses', b, ['name', 'slug', 'description', 'precinct', 'categories', 'address', 'suburb', 'postcode', 'phone', 'email', 'website', 'facebook', 'instagram', 'hours', 'lat', 'lng', 'is_sample', 'published', 'source']);
}, (app) => {
	const del = (name, rows) => {
		for (const r of rows) {
			try { app.delete(app.findRecordById(name, r.id)); } catch (_) {}
		}
	};
	del('businesses', DATA.businesses);
	del('categories', DATA.categories);
	del('precincts', DATA.precincts);
});
`;
writeFileSync(new URL('../pocketbase/pb_migrations/1764320100_seed_angelo_street.js', import.meta.url), mig);
console.log(`${precincts.length} precincts, ${categories.length} categories, ${businesses.length} businesses`);
console.log(businesses.map((b) => b.id).join(' '), categories.map((c) => c.id).join(' '));
