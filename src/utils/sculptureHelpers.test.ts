import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CATEGORIES } from './productCategories';
import {
  getSellerQuotaSummary,
  isValidGlbFilename,
  validateGlbHeaderBytes,
} from './sculptureHelpers';

function buildGlbHeader(totalBytes: number, declaredLength = totalBytes, magic = 0x46546c67, version = 2): Uint8Array {
  const buf = new Uint8Array(totalBytes);
  const view = new DataView(buf.buffer);
  view.setUint32(0, magic, true);
  view.setUint32(4, version, true);
  view.setUint32(8, declaredLength, true);
  return buf;
}

test('isValidGlbFilename accepts case-insensitive .glb filenames and rejects others', () => {
  assert.equal(isValidGlbFilename('bronze-statue.glb'), true);
  assert.equal(isValidGlbFilename('STATUE.GLB'), true);
  assert.equal(isValidGlbFilename('model.gltf'), false);
  assert.equal(isValidGlbFilename('photo.jpg'), false);
  assert.equal(isValidGlbFilename(''), false);
});

test('validateGlbHeaderBytes validates glTF 2.0 magic, version, and declared byte length', () => {
  assert.equal(validateGlbHeaderBytes(buildGlbHeader(64)).valid, true);
  assert.equal(validateGlbHeaderBytes(new Uint8Array(12)).valid, false);
  assert.equal(validateGlbHeaderBytes(buildGlbHeader(64, 64, 0x12345678, 2)).valid, false);
  assert.equal(validateGlbHeaderBytes(buildGlbHeader(64, 64, 0x46546c67, 1)).valid, false);
  // Truncated declared length > actual byteLength must fail
  assert.equal(validateGlbHeaderBytes(buildGlbHeader(64, 128)).valid, false);
});

test('getSellerQuotaSummary separates regular 2D artworks from AR sculpture quota', () => {
  const user = {
    uid: 'seller-1',
    uploadLimit: 2,
    sculptureArEnabled: true,
    sculptureArLimit: 3,
  };
  const products = [
    { sellerId: 'seller-1', category: 'rug', categorySlug: 'rug' },
    { sellerId: 'seller-1', category: 'table-rug', categorySlug: 'table-rug' },
    { sellerId: 'seller-1', category: 'sculpture', categorySlug: 'sculpture' },
    { sellerId: 'seller-2', category: 'sculpture', categorySlug: 'sculpture' },
  ];

  const summary = getSellerQuotaSummary(products, user, DEFAULT_CATEGORIES);
  assert.equal(summary.regularCount, 2);
  assert.equal(summary.regularLimit, 2);
  assert.equal(summary.remainingRegularSlots, 0);
  // Sculptures have their own independent quota (1 used of 3 -> 2 remaining)
  assert.equal(summary.sculptureCount, 1);
  assert.equal(summary.sculptureLimit, 3);
  assert.equal(summary.remainingSculptureSlots, 2);
  assert.equal(summary.sculptureArEnabled, true);
});
