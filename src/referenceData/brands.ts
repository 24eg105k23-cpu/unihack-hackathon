/**
 * Brand Normalization Adapter
 *
 * Resolves brand aliases from multiple legacy feeds (E1_Brand, Unilog_Brand, DIB_Brand, Part_Manuf)
 * into canonical trademarked names.
 */

import { isPlaceholderValue, MANUFACTURERS_DB } from './manufacturers';

export interface BrandEntry {
  canonicalBrand: string;
  parentManufacturer: string;
  aliases: string[];
  confidence: number;
}

export const BRANDS_DB: BrandEntry[] = [
  {
    canonicalBrand: 'FRIGIDAIRE®',
    parentManufacturer: 'FRIGIDAIRE®',
    aliases: ['frigidaire', 'frigidaire gallery', 'frigidaire professional', 'frig', 'fri'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'ELECTROLUX®',
    parentManufacturer: 'ELECTROLUX®',
    aliases: ['electrolux', 'electrolux icon', 'elux'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'BOSCH®',
    parentManufacturer: 'BOSCH®',
    aliases: ['bosch', 'bosch 300 series', 'bosch 500 series', 'bosch 800 series', 'bosch benchmark'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'GE APPLIANCES®',
    parentManufacturer: 'GE APPLIANCES®',
    aliases: ['ge', 'ge appliances', 'ge profile', 'cafe', 'monogram'],
    confidence: 0.98,
  },
  {
    canonicalBrand: 'WHIRLPOOL®',
    parentManufacturer: 'WHIRLPOOL®',
    aliases: ['whirlpool', 'whirlpool gold'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'KITCHENAID®',
    parentManufacturer: 'KITCHENAID®',
    aliases: ['kitchenaid', 'kitchen aid'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'MAYTAG®',
    parentManufacturer: 'MAYTAG®',
    aliases: ['maytag'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'SQUARE D®',
    parentManufacturer: 'SQUARE D®',
    aliases: ['square d', 'square-d', 'schneider electric'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'MILWAUKEE®',
    parentManufacturer: 'MILWAUKEE®',
    aliases: ['milwaukee', 'milwaukee tool', 'm12', 'm18', 'fuel'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'DEWALT®',
    parentManufacturer: 'DEWALT®',
    aliases: ['dewalt', 'de walt', '20v max', 'flexvolt'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'NIBCO®',
    parentManufacturer: 'NIBCO®',
    aliases: ['nibco', 'chemtrol'],
    confidence: 0.99,
  },
  {
    canonicalBrand: 'APOLLO®',
    parentManufacturer: 'APOLLO®',
    aliases: ['apollo', 'apollo valves', 'conbraco'],
    confidence: 0.98,
  },
];

/**
 * Resolves candidate brand across multiple legacy input columns
 */
export function resolveBrand(candidates: {
  unilogBrand?: string;
  e1Brand?: string;
  dibBrand?: string;
  partManuf?: string;
  partDesc?: string;
}): {
  raw: string;
  normalized: string;
  confidence: number;
  source: string;
} {
  const sources = [
    { name: 'Unilog_Brand', val: candidates.unilogBrand },
    { name: 'DIB_Brand', val: candidates.dibBrand },
    { name: 'E1_Brand', val: candidates.e1Brand },
    { name: 'Part_Manuf', val: candidates.partManuf },
  ];

  // Try finding a non-placeholder candidate first
  for (const src of sources) {
    const rawVal = (src.val || '').trim();
    if (!rawVal || isPlaceholderValue(rawVal)) continue;

    const lower = rawVal.toLowerCase();

    for (const b of BRANDS_DB) {
      if (b.canonicalBrand.toLowerCase() === lower) {
        return {
          raw: rawVal,
          normalized: b.canonicalBrand,
          confidence: b.confidence,
          source: src.name,
        };
      }
      for (const alias of b.aliases) {
        if (lower === alias || lower.includes(alias)) {
          return {
            raw: rawVal,
            normalized: b.canonicalBrand,
            confidence: b.confidence,
            source: src.name,
          };
        }
      }
    }
  }

  // If description explicitly starts with or contains known brand
  if (candidates.partDesc) {
    const descLower = candidates.partDesc.toLowerCase();
    for (const b of BRANDS_DB) {
      for (const alias of b.aliases) {
        if (descLower.includes(alias)) {
          return {
            raw: alias,
            normalized: b.canonicalBrand,
            confidence: 0.90,
            source: 'Part_Desc Inference',
          };
        }
      }
    }
  }

  // If valid raw string exists in any field, clean it
  for (const src of sources) {
    const rawVal = (src.val || '').trim();
    if (rawVal && !isPlaceholderValue(rawVal)) {
      const clean = rawVal.toUpperCase().replace(/[^\w\s-]/g, '').trim();
      if (clean) {
        return {
          raw: rawVal,
          normalized: clean,
          confidence: 0.65,
          source: src.name,
        };
      }
    }
  }

  return {
    raw: '-- Unbranded --',
    normalized: 'Needs Review',
    confidence: 0.0,
    source: 'None',
  };
}
