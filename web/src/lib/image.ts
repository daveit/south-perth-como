/** Shrinks a phone photo before upload (phones produce 4-12 MB images). Returns a JPEG File. */
export async function resizeImage(file: File, maxSide = 1600, quality = 0.82): Promise<File> {
	if (!file.type.startsWith('image/')) return file;
	try {
		const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
		const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
		const w = Math.round(bitmap.width * scale);
		const h = Math.round(bitmap.height * scale);
		const canvas = document.createElement('canvas');
		canvas.width = w;
		canvas.height = h;
		canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h);
		bitmap.close();
		const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
		if (!blob) return file;
		const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
		return new File([blob], name, { type: 'image/jpeg' });
	} catch {
		return file; // e.g. HEIC on a browser that can't decode it; upload as-is
	}
}
