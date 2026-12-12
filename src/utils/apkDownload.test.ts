import test from 'node:test';
import assert from 'node:assert/strict';
import { computeDownloadProgress, validateApkManifest } from './apkDownload';

test('validateApkManifest accepts valid chunked APK manifest', () => {
  const valid = validateApkManifest({
    filename: 'UNSTABLE_Android.apk',
    size: 48808677,
    chunkSize: 4194304,
    totalChunks: 12,
    sha256: '340fec69607c5a549270c7341335db38fef7172f8d61ad0c95dc54202ec6620b',
  });
  assert.equal(valid.filename, 'UNSTABLE_Android.apk');
  assert.equal(valid.totalChunks, 12);
  assert.equal(valid.size, 48808677);
});

test('validateApkManifest rejects wrong-schema manifest with sizeBytes instead of size/totalChunks', () => {
  assert.throws(() => {
    validateApkManifest({
      fileName: 'UNSTABLE_debug.apk',
      sizeBytes: 48808677,
      sha256: '6d34e41c4cda1af51c4812f204a22af9b8a65aafd24ad3a1917a2d476819b5dd',
    });
  }, /valid byte size/i);
});

test('computeDownloadProgress clamps cleanly between 0 and 99 while downloading', () => {
  assert.equal(computeDownloadProgress(0, 48808677), 0);
  assert.equal(computeDownloadProgress(24404338, 48808677), 50);
  assert.equal(computeDownloadProgress(48808677, 48808677), 99);
});
