/** Thrown while there is nowhere to upload photos to. */
export class PhotoUploadNotConfiguredError extends Error {}

/**
 * Uploads an unloading photo and returns its public URL.
 *
 * TODO: the server has no upload endpoint yet, so the photo is NOT uploaded. For testing,
 * EXPO_PUBLIC_UNLOAD_PHOTO_TEST_URL is returned instead; without it, submitting fails.
 * Replace the body with the real upload once storage is decided, and remove that variable.
 */
export async function uploadUnloadPhoto(_localUri: string): Promise<string> {
  const testUrl = process.env.EXPO_PUBLIC_UNLOAD_PHOTO_TEST_URL;
  if (!testUrl) throw new PhotoUploadNotConfiguredError('Photo upload is not set up');
  return testUrl;
}
