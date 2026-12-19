import type { DayKey, Hours } from './types';

export const DAYS: { key: DayKey; label: string; short: string }[] = [
	{ key: 'mon', label: 'Monday', short: 'Mon' },
	{ key: 'tue', label: 'Tuesday', short: 'Tue' },
	{ key: 'wed', label: 'Wednesday', short: 'Wed' },
	{ key: 'thu', label: 'Thursday', short: 'Thu' },
	{ key: 'fri', label: 'Friday', short: 'Fri' },
	{ key: 'sat', label: 'Saturday', short: 'Sat' },
	{ key: 'sun', label: 'Sunday', short: 'Sun' }
];

const TZ = 'Australia/Perth';

/** Current day key and minutes-since-midnight in Perth time. */
export function perthNow(date = new Date()): { day: DayKey; minutes: number } {
	const parts = new Intl.DateTimeFormat('en-AU', {
		timeZone: TZ,
		weekday: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).formatToParts(date);
	const wd = (parts.find((p) => p.type === 'weekday')?.value ?? 'Mon').slice(0, 3).toLowerCase();
	const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
	const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
	return { day: wd as DayKey, minutes: h * 60 + m };
}

const toMin = (t: string) => {
	const [h, m] = t.split(':').map(Number);
	return h * 60 + (m || 0);
};

export function hasHours(hours?: Hours | null): hours is Hours {
	return !!hours && Object.keys(hours).length > 0;
}

/** null = unknown (no hours recorded) */
export function isOpenNow(hours?: Hours | null, date = new Date()): boolean | null {
	if (!hasHours(hours)) return null;
	const { day, minutes } = perthNow(date);
	const idx = DAYS.findIndex((d) => d.key === day);
	const prev = DAYS[(idx + 6) % 7].key;
	for (const [o, c] of hours[day] ?? []) {
		const open = toMin(o);
		let close = toMin(c);
		if (close <= open) close += 24 * 60; // past midnight
		if (minutes >= open && minutes < close) return true;
	}
	// spill-over from yesterday's late shift
	for (const [o, c] of hours[prev] ?? []) {
		const open = toMin(o);
		const close = toMin(c);
		if (close <= open && minutes < close) return true;
	}
	return false;
}

const fmt = (t: string) => {
	const [h, m] = t.split(':').map(Number);
	const suffix = h >= 12 && h < 24 ? 'pm' : 'am';
	const h12 = h % 12 === 0 ? 12 : h % 12;
	return m ? `${h12}:${String(m).padStart(2, '0')}${suffix}` : `${h12}${suffix}`;
};

export function formatDay(ranges?: [string, string][]): string {
	if (!ranges || ranges.length === 0) return 'Closed';
	return ranges.map(([o, c]) => `${fmt(o)} – ${fmt(c)}`).join(', ');
}

export function todayLabel(hours?: Hours | null): string {
	if (!hasHours(hours)) return '';
	const { day } = perthNow();
	return formatDay(hours[day]);
}
