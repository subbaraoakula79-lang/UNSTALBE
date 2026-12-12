export interface ApkManifest {
  filename: string;
  size: number;
  chunkSize: number;
  totalChunks: number;
  sha256: string;
}

export function validateApkManifest(raw: unknown): ApkManifest {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid APK manifest format');
  }
  const obj = raw as Record<string, unknown>;
  const filename =
    typeof obj.filename === 'string' && obj.filename.trim().length > 0
      ? obj.filename.trim()
      : 'UNSTABLE_Android.apk';
  const size = typeof obj.size === 'number' ? obj.size : Number.NaN;
  const chunkSize = typeof obj.chunkSize === 'number' ? obj.chunkSize : Number.NaN;
  const totalChunks = typeof obj.totalChunks === 'number' ? obj.totalChunks : Number.NaN;
  const sha256 = typeof obj.sha256 === 'string' ? obj.sha256.trim().toLowerCase() : '';

  if (!Number.isFinite(size) || size <= 0) {
    throw new Error('APK manifest is missing a valid byte size');
  }
  if (!Number.isFinite(totalChunks) || totalChunks <= 0 || !Number.isInteger(totalChunks)) {
    throw new Error('APK manifest is missing a valid chunk count');
  }
  if (!Number.isFinite(chunkSize) || chunkSize <= 0) {
    throw new Error('APK manifest is missing a valid chunk size');
  }
  if (!/^[0-9a-f]{64}$/.test(sha256)) {
    throw new Error('APK manifest is missing a valid SHA-256 digest');
  }

  return {
    filename,
    size,
    chunkSize,
    totalChunks,
    sha256,
  };
}

export function computeDownloadProgress(receivedBytes: number, totalBytes: number): number {
  if (!Number.isFinite(receivedBytes) || !Number.isFinite(totalBytes) || totalBytes <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(99, Math.round((receivedBytes / totalBytes) * 100)));
}
