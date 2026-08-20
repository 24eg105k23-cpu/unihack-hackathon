/**
 * Manufacturer Normalization Adapter
 *
 * Reference-data abstraction layer for industrial manufacturers.
 * Extensible for loading UniCat_Manufacturer_and_Brand_List or manufacturers.json.
 */

export interface ManufacturerEntry {
  canonicalName: string;
  aliases: string[];
  confidence: number;
}

export const PLACEHOLDER_STRINGS = [
  '-- unbranded --',
  '-- no unilog brand --',
  '-- no dib brand --',
  '-- no brand --',
  'unbranded',
  'none',
  'n/a',
  'na',
  'null',
  'unknown',
  '[none]',
  'no manufacturer',
  'generic',
  '-',
  '--',
];

export const MANUFACTURERS_DB: ManufacturerEntry[] = [
  {
    canonicalName: 'FRIGIDAIRE®',
    aliases: ['frigidaire', 'frigidaire gallery', 'frigidaire professional', 'electrolux home products / frigidaire', 'frig'],
    confidence: 0.99,
  },
  {
    canonicalName: 'ELECTROLUX®',
    aliases: ['electrolux', 'electrolux major appliances', 'elux'],
    confidence: 0.99,
  },
  {
    canonicalName: 'BOSCH®',
    aliases: ['bosch', 'bosch home appliances', 'bsh home appliances'],
    confidence: 0.99,
  },
  {
    canonicalName: 'GE APPLIANCES®',
    aliases: ['ge', 'ge appliances', 'general electric', 'ge profile', 'ge cafe', 'cafe'],
    confidence: 0.98,
  },
  {
    canonicalName: 'WHIRLPOOL®',
    aliases: ['whirlpool', 'whirlpool corporation', 'whrl'],
    confidence: 0.99,
  },
  {
    canonicalName: 'KITCHENAID®',
    aliases: ['kitchenaid', 'kitchen aid'],
    confidence: 0.99,
  },
  {
    canonicalName: 'MAYTAG®',
    aliases: ['maytag', 'maytag corporation'],
    confidence: 0.99,
  },
  {
    canonicalName: 'SQUARE D®',
    aliases: ['square d', 'square-d', 'schneider electric - square d', 'schneider electric'],
    confidence: 0.99,
  },
  {
    canonicalName: 'MILWAUKEE®',
    aliases: ['milwaukee', 'milwaukee electric tool', 'milwaukee tool'],
    confidence: 0.99,
  },
  {
    canonicalName: 'DEWALT®',
    aliases: ['dewalt', 'de walt', 'dewalt industrial tool'],
    confidence: 0.99,
  },
  {
    canonicalName: 'NIBCO®',
    aliases: ['nibco', 'nibco inc', 'nibco valve'],
    confidence: 0.99,
  },
  {
    canonicalName: 'APOLLO®',
    aliases: ['apollo', 'apollo valves', 'conbraco', 'conbraco / apollo'],
    confidence: 0.98,
  },
  {
    canonicalName: 'EATON®',
    aliases: ['eaton', 'eaton cutler-hammer', 'cutler-hammer', 'eaton corporation'],
    confidence: 0.98,
  },
  {
    canonicalName: 'BALDOR®',
    aliases: ['baldor', 'baldor electric', 'baldor reliance', 'abb baldor'],
    confidence: 0.98,
  },
];

export function isPlaceholderValue(raw: string | undefined | null): boolean {
  if (!raw) return true;
  const clean = raw.trim().toLowerCase();
  return PLACEHOLDER_STRINGS.includes(clean);
}

export function resolveManufacturer(rawInput: string | undefined | null): {
  raw: string;
  normalized: string;
  confidence: number;
  isPlaceholder: boolean;
} {
  const raw = (rawInput || '').trim();
  if (isPlaceholderValue(raw)) {
    return {
      raw,
      normalized: 'Needs Review',
      confidence: 0.0,
      isPlaceholder: true,
    };
  }

  const lower = raw.toLowerCase();

  for (const entry of MANUFACTURERS_DB) {
    if (entry.canonicalName.toLowerCase() === lower) {
      return {
        raw,
        normalized: entry.canonicalName,
        confidence: entry.confidence,
        isPlaceholder: false,
      };
    }
    for (const alias of entry.aliases) {
      if (lower === alias || lower.includes(alias)) {
        return {
          raw,
          normalized: entry.canonicalName,
          confidence: entry.confidence,
          isPlaceholder: false,
        };
      }
    }
  }

  // If standard name but not in dictionary, format cleanly without inventing
  const cleaned = raw.toUpperCase().replace(/[^\w\s-]/g, '').trim();
  return {
    raw,
    normalized: cleaned ? `${cleaned}` : 'Needs Review',
    confidence: cleaned ? 0.70 : 0.0,
    isPlaceholder: false,
  };
}
