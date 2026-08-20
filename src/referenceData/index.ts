/**
 * Reference Data Abstraction Layer
 *
 * Central export for all master data resolvers:
 * - Manufacturer Resolver
 * - Brand Resolver
 * - Category / Classification Resolver
 * - LOV / Controlled Vocabulary Resolver
 * - UOM & Fraction Resolver
 */

export * from './manufacturers';
export * from './brands';
export * from './categories';
export * from './lov';
export * from './uom';

import { MANUFACTURERS_DB } from './manufacturers';
import { BRANDS_DB } from './brands';
import { CATEGORY_RULES } from './categories';
import { DISHWASHER_LOV } from './lov';
import { UOM_RULES, FRACTION_MAP } from './uom';
import { ReferenceDataSchema } from '../types';

export function getReferenceDataStats(): ReferenceDataSchema {
  return {
    manufacturersCount: MANUFACTURERS_DB.length,
    brandsCount: BRANDS_DB.length,
    categoriesCount: CATEGORY_RULES.length,
    lovAttributesCount: Object.keys(DISHWASHER_LOV).length,
    uomRulesCount: UOM_RULES.length,
    fractionRulesCount: Object.keys(FRACTION_MAP).length,
  };
}
