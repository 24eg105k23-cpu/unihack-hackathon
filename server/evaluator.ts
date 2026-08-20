import { EnrichedProduct, GroundTruthRecord, OverallEvaluationMetrics, ProductEvaluationResult, FieldComparison } from '../src/types';
import { GROUND_TRUTH_DATASET } from '../src/data/groundTruth';

/**
 * Calculates string similarity using Levenshtein / Token Overlap
 */
function calculateTextSimilarity(a: string = '', b: string = ''): number {
  const s1 = a.trim().toLowerCase();
  const s2 = b.trim().toLowerCase();
  if (!s1 && !s2) return 1.0;
  if (!s1 || !s2) return 0.0;
  if (s1 === s2) return 1.0;

  const words1 = new Set(s1.split(/\s+/));
  const words2 = new Set(s2.split(/\s+/));
  let intersection = 0;
  for (const w of words1) {
    if (words2.has(w)) intersection++;
  }
  const union = new Set([...words1, ...words2]).size;
  return union > 0 ? intersection / union : 0.0;
}

/**
 * Runs exact evaluation of enriched products against Ground Truth dataset
 */
export function evaluateEnrichedProducts(
  products: EnrichedProduct[],
  groundTruthList: GroundTruthRecord[] = GROUND_TRUTH_DATASET
): OverallEvaluationMetrics {
  const gtMap = new Map<string, GroundTruthRecord>();
  for (const gt of groundTruthList) {
    gtMap.set(gt.Mfg_Part_Num.trim().toUpperCase(), gt);
  }

  let totalMatched = 0;
  let totalMfgMatches = 0;
  let totalBrandMatches = 0;
  let totalClassMatches = 0;
  let totalAttrCount = 0;
  let totalAttrMatches = 0;
  let totalDescSimilaritySum = 0;
  let totalDescCount = 0;
  let totalValidationPassed = 0;

  const results: ProductEvaluationResult[] = [];

  for (const prod of products) {
    const mpn = (prod.raw.Mfg_Part_Num || '').trim().toUpperCase();
    const gt = gtMap.get(mpn);

    if (!gt) {
      // No ground truth for this MPN
      continue;
    }

    totalMatched++;
    const fieldComparisons: FieldComparison[] = [];
    let productScoreSum = 0;
    let productFieldCount = 0;

    // 1. Manufacturer
    const aiMfg = prod.canonicalManufacturer.normalized;
    const expMfg = gt.Canonical_Manufacturer || gt.Part_Manuf || '';
    const mfgMatch = aiMfg.toLowerCase().includes(expMfg.toLowerCase()) || expMfg.toLowerCase().includes(aiMfg.toLowerCase());
    if (mfgMatch) totalMfgMatches++;
    fieldComparisons.push({
      field: 'Manufacturer',
      aiOutput: aiMfg,
      expected: expMfg,
      match: mfgMatch,
      similarity: mfgMatch ? 1.0 : calculateTextSimilarity(aiMfg, expMfg),
    });
    productScoreSum += mfgMatch ? 1 : 0;
    productFieldCount++;

    // 2. Brand
    const aiBrand = prod.canonicalBrand.normalized;
    const expBrand = gt.Canonical_Brand || '';
    const brandMatch = aiBrand.toLowerCase().includes(expBrand.toLowerCase()) || expBrand.toLowerCase().includes(aiBrand.toLowerCase());
    if (brandMatch) totalBrandMatches++;
    fieldComparisons.push({
      field: 'Brand',
      aiOutput: aiBrand,
      expected: expBrand,
      match: brandMatch,
      similarity: brandMatch ? 1.0 : calculateTextSimilarity(aiBrand, expBrand),
    });
    productScoreSum += brandMatch ? 1 : 0;
    productFieldCount++;

    // 3. Classification / Product Type
    const aiType = prod.classification.productType;
    const expType = gt.Product_Type || '';
    const classMatch = aiType.toLowerCase() === expType.toLowerCase();
    if (classMatch) totalClassMatches++;
    fieldComparisons.push({
      field: 'Product Type',
      aiOutput: aiType,
      expected: expType,
      match: classMatch,
      similarity: classMatch ? 1.0 : 0.0,
    });
    productScoreSum += classMatch ? 1 : 0;
    productFieldCount++;

    // 4. Important Attributes
    const targetAttrs: (keyof GroundTruthRecord)[] = [
      'Series',
      'Model',
      'Number_of_Wash_Cycles',
      'Voltage_Rating',
      'Amperage_Rating',
      'Mounting_Type',
      'Plug_Type',
      'Width',
      'Depth',
      'Height',
      'Depth_With_Door_Open',
      'Sound_Level',
      'Material',
      'Color',
    ];

    for (const attrKey of targetAttrs) {
      const expVal = gt[attrKey];
      if (!expVal) continue; // ground truth doesn't define it

      const normAttrKey = String(attrKey).replace(/_/g, ' ');
      const aiAttr = prod.attributes[normAttrKey] || prod.attributes[String(attrKey)];
      const aiVal = aiAttr ? aiAttr.normalizedValue : '';

      const match = aiVal.toLowerCase() === expVal.toLowerCase() ||
        aiVal.toLowerCase().replace(/\s+/g, '') === expVal.toLowerCase().replace(/\s+/g, '');

      totalAttrCount++;
      if (match) totalAttrMatches++;

      fieldComparisons.push({
        field: normAttrKey,
        aiOutput: aiVal || 'Missing',
        expected: expVal,
        match,
        similarity: match ? 1.0 : calculateTextSimilarity(aiVal, expVal),
      });

      productScoreSum += match ? 1 : 0;
      productFieldCount++;
    }

    // 5. Product Title
    if (gt.Product_Title) {
      const titleSim = calculateTextSimilarity(prod.descriptions.productTitle, gt.Product_Title);
      totalDescSimilaritySum += titleSim;
      totalDescCount++;
      fieldComparisons.push({
        field: 'Product Title',
        aiOutput: prod.descriptions.productTitle,
        expected: gt.Product_Title,
        match: titleSim >= 0.80,
        similarity: titleSim,
      });
      productScoreSum += titleSim;
      productFieldCount++;
    }

    // 6. Validation Compliance
    if (prod.validation.status === 'PASS') {
      totalValidationPassed++;
    }

    const accuracyScore = productFieldCount > 0 ? Math.round((productScoreSum / productFieldCount) * 100) : 0;

    results.push({
      mfgPartNum: mpn,
      matched: true,
      fieldComparisons,
      accuracyScore,
    });
  }

  const manufacturerAccuracy = totalMatched > 0 ? Math.round((totalMfgMatches / totalMatched) * 100) : 0;
  const brandAccuracy = totalMatched > 0 ? Math.round((totalBrandMatches / totalMatched) * 100) : 0;
  const classificationAccuracy = totalMatched > 0 ? Math.round((totalClassMatches / totalMatched) * 100) : 0;
  const attributeAccuracy = totalAttrCount > 0 ? Math.round((totalAttrMatches / totalAttrCount) * 100) : 0;
  const descriptionSimilarity = totalDescCount > 0 ? Math.round((totalDescSimilaritySum / totalDescCount) * 100) : 0;
  const validationCompliance = totalMatched > 0 ? Math.round((totalValidationPassed / totalMatched) * 100) : 0;

  const overallAccuracy = Math.round(
    (manufacturerAccuracy + brandAccuracy + classificationAccuracy + attributeAccuracy + descriptionSimilarity + validationCompliance) / 6
  );

  return {
    totalMatched,
    totalGroundTruth: groundTruthList.length,
    manufacturerAccuracy,
    brandAccuracy,
    classificationAccuracy,
    attributeAccuracy,
    descriptionSimilarity,
    validationCompliance,
    overallAccuracy,
    results,
  };
}
