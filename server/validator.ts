import { ValidationResult, EnrichedProduct } from '../src/types';
import { isPlaceholderValue } from '../src/referenceData/manufacturers';
import { validateAgainstLov } from '../src/referenceData/lov';

/**
 * Deterministic Validation Engine
 * Executes comprehensive business rules, UOM verification, character limits,
 * vocabulary compliance, and evidence traceability checks.
 */
export function validateProduct(product: Partial<EnrichedProduct>): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const checks = {
    requiredFields: true,
    dataConsistency: true,
    uom: true,
    format: true,
    evidence: true,
    vocabulary: true,
  };

  // 1. Required Fields Check
  if (!product.raw?.Mfg_Part_Num || product.raw.Mfg_Part_Num.trim() === '') {
    errors.push('Required field missing: Mfg_Part_Num');
    checks.requiredFields = false;
  }

  if (!product.classification?.productType || product.classification.productType === 'Unknown') {
    errors.push('Required field missing: Classification Product Type');
    checks.requiredFields = false;
  }

  // 2. Data Consistency Check
  if (
    !product.canonicalManufacturer?.normalized ||
    product.canonicalManufacturer.normalized === 'Needs Review' ||
    isPlaceholderValue(product.canonicalManufacturer.raw)
  ) {
    warnings.push('Manufacturer unresolved or contains placeholder string');
    checks.dataConsistency = false;
  }

  if (
    !product.canonicalBrand?.normalized ||
    product.canonicalBrand.normalized === 'Needs Review' ||
    isPlaceholderValue(product.canonicalBrand.raw)
  ) {
    warnings.push('Brand unresolved or contains placeholder string');
    checks.dataConsistency = false;
  }

  // 3. UOM & Spacing Check
  const attrs = product.attributes || {};
  for (const [attrName, attr] of Object.entries(attrs)) {
    if (attr && attr.normalizedValue) {
      // Check for illegal unspaced UOM (e.g. "24in", "120V" is normalized to "120 V")
      if (/\d+(?:in|ft|v|a|lbs|dba)\b/i.test(attr.normalizedValue)) {
        errors.push(`UOM formatting error in attribute ${attrName}: "${attr.normalizedValue}" missing required space`);
        checks.uom = false;
      }
    }
  }

  // 4. Formatting Limits
  if (product.descriptions) {
    if (product.descriptions.invoiceDescription && product.descriptions.invoiceDescription.length > 50) {
      warnings.push(`Invoice description exceeds target limit (${product.descriptions.invoiceDescription.length} > 50 chars)`);
      checks.format = false;
    }
    if (!product.descriptions.productTitle || product.descriptions.productTitle.trim() === '') {
      errors.push('Product Title is empty');
      checks.format = false;
    }
  }

  // 5. Evidence Traceability
  for (const [attrName, attr] of Object.entries(attrs)) {
    if (attr && attr.status === 'verified' && (!attr.evidence || attr.evidence.trim() === '')) {
      warnings.push(`Attribute "${attrName}" is marked verified but lacks explicit evidence`);
      checks.evidence = false;
    }
  }

  // 6. Vocabulary Compliance Check
  for (const [attrName, attr] of Object.entries(attrs)) {
    if (attr && attr.normalizedValue) {
      const lovCheck = validateAgainstLov(attrName, attr.normalizedValue);
      if (lovCheck.inVocabulary && !lovCheck.isValid) {
        warnings.push(`Attribute "${attrName}" value "${attr.normalizedValue}" is not in controlled vocabulary`);
        checks.vocabulary = false;
      }
    }
  }

  const status: 'PASS' | 'FAIL' = errors.length === 0 ? 'PASS' : 'FAIL';

  return {
    status,
    errors,
    warnings,
    checks,
  };
}
