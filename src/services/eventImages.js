import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';

const MAX_WEB_IMAGE_LENGTH = 2_000_000;

async function compressWebImage(uri) {
  const image = new window.Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error('Gambar tidak dapat dibaca. Pilih gambar lain.'));
    image.src = uri;
  });
  const maxSide = 1400;
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Gambar tidak dapat diproses di browser ini.');
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.72);
}

export async function persistPickedEventImage(asset) {
  if (Platform.OS === 'web') {
    const dataUri = await compressWebImage(asset.uri);
    if (dataUri.length > MAX_WEB_IMAGE_LENGTH) {
      throw new Error('Gambar terlalu besar untuk penyimpanan web. Pilih gambar yang lebih kecil.');
    }
    return dataUri;
  }

  const directory = new Directory(Paths.document, 'event-images');
  directory.create({ idempotent: true, intermediates: true });
  const extensions = { 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif', 'image/gif': 'gif' };
  const extension = extensions[asset.mimeType] || 'jpg';
  const target = new File(directory, `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`);
  await new File(asset.uri).copy(target);
  return target.uri;
}

export function discardPickedEventImage(uri) {
  if (Platform.OS === 'web' || !uri) return;
  const directory = new Directory(Paths.document, 'event-images');
  const prefix = `${directory.uri.replace(/\/$/, '')}/`;
  if (uri.startsWith(prefix)) {
    const file = new File(uri);
    if (file.exists) file.delete();
  }
}
