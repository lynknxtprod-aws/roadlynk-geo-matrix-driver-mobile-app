import api, { BASE_URL } from './api';
import { findPhotoUrl } from './photoUrl';

/** A photo taken with the camera, as expo-image-picker returns it. */
export type LocalPhoto = { uri: string; mimeType?: string | null; fileName?: string | null };

/** Thrown when the upload succeeds but the response has no photo link. */
export class PhotoUrlMissingError extends Error {}

/**
 * POST /api/uploads/photos (multipart, field `photos`) with the driver's token.
 * Returns the uploaded photo's URL, to send as `imageUrl` with the unloading.
 */
export async function uploadUnloadPhoto(photo: LocalPhoto): Promise<string> {
  const type = photo.mimeType ?? 'image/jpeg';
  const name = photo.fileName ?? `unloading-${Date.now()}.${type.split('/')[1] ?? 'jpg'}`;
  const form = new FormData();
  // React Native sends { uri, name, type } as the file's contents.
  form.append('photos', { uri: photo.uri, name, type } as unknown as Blob);

  const { data } = await api.post<unknown>('/api/uploads/photos', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  const url = findPhotoUrl(data, BASE_URL);
  if (!url) {
    if (__DEV__) console.warn('[photo upload] no URL in the response', data);
    throw new PhotoUrlMissingError('The upload response has no photo URL');
  }
  return url;
}
