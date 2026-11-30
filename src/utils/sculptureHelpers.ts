import { CategoryDefinition, ProductItem, UserProfile } from '../types/database';
import { getEffectiveProductCategorySlug, resolveBaseType } from './productCategories';

export const SCULPTURE_MAX_GLB_BYTES = 50 * 1024 * 1024;
export const GLB_INPUT_ACCEPT = '.glb,model/gltf-binary,application/octet-stream';

export function isValidGlbFilename(fileName?: string | null): boolean {
  if (!fileName || typeof fileName !== 'string') return false;
  return fileName.trim().toLowerCase().endsWith('.glb');
}

export function validateGlbHeaderBytes(bytes: Uint8Array): { valid: boolean; reasonFa?: string; reasonEn?: string } {
  if (!bytes || bytes.byteLength < 20) {
    return {
      valid: false,
      reasonFa: 'فایل GLB انتخابی معتبر نیست یا حجم آن ناقص است.',
      reasonEn: 'Selected GLB file is empty or incomplete.',
    };
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0, true);
  const version = view.getUint32(4, true);
  const declaredLength = view.getUint32(8, true);

  if (magic !== 0x46546c67 || version !== 2) {
    return {
      valid: false,
      reasonFa: 'ساختار فایل باینری با استاندارد glTF 2.0 (.glb) مطابقت ندارد.',
      reasonEn: 'Binary header does not match glTF 2.0 (.glb).',
    };
  }
  if (declaredLength < 20 || declaredLength > bytes.byteLength) {
    return {
      valid: false,
      reasonFa: 'فایل GLB انتخابی آسیب دیده یا بریده شده است (طول باینری نامعتبر).',
      reasonEn: 'GLB binary payload appears truncated or corrupted.',
    };
  }
  return { valid: true };
}

export interface SellerQuotaSummary {
  regularCount: number;
  regularLimit: number;
  remainingRegularSlots: number;
  sculptureCount: number;
  sculptureLimit: number;
  remainingSculptureSlots: number;
  sculptureArEnabled: boolean;
}

export function getSellerQuotaSummary(
  products: Pick<ProductItem, 'sellerId' | 'category' | 'categorySlug'>[],
  user: Pick<UserProfile, 'uid' | 'uploadLimit' | 'sculptureArEnabled' | 'sculptureArLimit'> | null | undefined,
  categories: CategoryDefinition[]
): SellerQuotaSummary {
  const sellerProducts = user?.uid ? products.filter((p) => p.sellerId === user.uid) : [];
  let regularCount = 0;
  let sculptureCount = 0;

  for (const prod of sellerProducts) {
    const base = resolveBaseType(getEffectiveProductCategorySlug(prod, categories), categories);
    if (base === 'sculpture') {
      sculptureCount += 1;
    } else {
      regularCount += 1;
    }
  }

  const regularLimit = Math.max(0, Number(user?.uploadLimit ?? 10));
  const sculptureArEnabled = Boolean(user?.sculptureArEnabled);
  const sculptureLimit = sculptureArEnabled ? Math.max(0, Number(user?.sculptureArLimit ?? 0)) : 0;

  return {
    regularCount,
    regularLimit,
    remainingRegularSlots: Math.max(0, regularLimit - regularCount),
    sculptureCount,
    sculptureLimit,
    remainingSculptureSlots: Math.max(0, sculptureLimit - sculptureCount),
    sculptureArEnabled,
  };
}
