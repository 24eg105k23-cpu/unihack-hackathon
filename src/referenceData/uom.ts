/**
 * Deterministic UOM & Fraction Normalization Adapter
 *
 * Designed as a pluggable abstraction layer so full Unilog Master UOM Standards
 * and Decimal/Fraction lookup tables can be loaded seamlessly.
 */

export interface UomRule {
  targetUnit: string;
  aliases: string[];
  description: string;
}

export const UOM_RULES: UomRule[] = [
  { targetUnit: 'in', aliases: ['inch', 'inches', 'IN', 'in.', 'in', '"', '”', '”'], description: 'Inches' },
  { targetUnit: 'ft', aliases: ['foot', 'feet', 'FT', 'ft.', 'ft', "'", '’'], description: 'Feet' },
  { targetUnit: 'V', aliases: ['volt', 'volts', 'VOLT', 'VOLTS', 'v', 'V', 'VAC', 'V AC', 'vac'], description: 'Volts' },
  { targetUnit: 'A', aliases: ['amp', 'amps', 'ampere', 'amperes', 'AMP', 'AMPS', 'a', 'A'], description: 'Amperes' },
  { targetUnit: 'dBA', aliases: ['dba', 'dBA', 'DBA', 'db', 'dB', 'decibel', 'decibels'], description: 'A-weighted Decibels' },
  { targetUnit: 'lb', aliases: ['pound', 'pounds', 'lbs', 'LBS', 'lb', 'LB', '#'], description: 'Pounds' },
  { targetUnit: 'psi', aliases: ['psi', 'PSI', 'lb/in2', 'psig', 'PSIG'], description: 'Pounds per square inch' },
  { targetUnit: 'HP', aliases: ['hp', 'HP', 'horsepower', 'Horsepower'], description: 'Horsepower' },
  { targetUnit: 'RPM', aliases: ['rpm', 'RPM', 'rev/min'], description: 'Revolutions per minute' },
  { targetUnit: 'Hz', aliases: ['hz', 'Hz', 'HZ', 'hertz', 'Hertz'], description: 'Hertz' },
  { targetUnit: 'W', aliases: ['watt', 'watts', 'W', 'w', 'kW', 'KW'], description: 'Watts' },
  { targetUnit: 'GPM', aliases: ['gpm', 'GPM', 'gal/min'], description: 'Gallons per minute' },
  { targetUnit: 'oz', aliases: ['oz', 'ounce', 'ounces', 'OZ'], description: 'Ounces' },
  { targetUnit: 'mm', aliases: ['mm', 'millimeter', 'millimeters', 'MM'], description: 'Millimeters' },
  { targetUnit: 'cm', aliases: ['cm', 'centimeter', 'centimeters', 'CM'], description: 'Centimeters' },
  { targetUnit: 'kg', aliases: ['kg', 'kilogram', 'kilograms', 'KG'], description: 'Kilograms' },
];

/**
 * Standard fraction conversion dictionary (decimal -> fraction string)
 */
export const FRACTION_MAP: Record<string, string> = {
  '0.125': '1/8',
  '0.25': '1/4',
  '0.375': '3/8',
  '0.5': '1/2',
  '0.625': '5/8',
  '0.75': '3/4',
  '0.875': '7/8',
  '0.0625': '1/16',
  '0.1875': '3/16',
  '0.3125': '5/16',
  '0.4375': '7/16',
  '0.5625': '9/16',
  '0.6875': '11/16',
  '0.8125': '13/16',
  '0.9375': '15/16',
  '0.333': '1/3',
  '0.667': '2/3',
};

/**
 * Normalize a decimal number to standard fraction if applicable.
 * Examples:
 * 0.5 -> 1/2
 * 0.25 -> 1/4
 * 50.25 -> 50-1/4
 * 24.5 -> 24-1/2
 */
export function normalizeFraction(value: number | string): string {
  const numStr = String(value).trim();
  const num = parseFloat(numStr);
  if (isNaN(num)) return numStr;

  const intPart = Math.floor(num);
  const decimalPart = +(num - intPart).toFixed(4);

  if (decimalPart === 0) {
    return `${intPart}`;
  }

  const decKey = decimalPart.toString();
  const fraction = FRACTION_MAP[decKey];

  if (fraction) {
    return intPart > 0 ? `${intPart}-${fraction}` : fraction;
  }

  // Fallback: check 3 decimal places
  const decKey3 = (+(num - intPart).toFixed(3)).toString();
  if (FRACTION_MAP[decKey3]) {
    const frac3 = FRACTION_MAP[decKey3];
    return intPart > 0 ? `${intPart}-${frac3}` : frac3;
  }

  return numStr;
}

/**
 * Normalizes units in raw text strings strictly ensuring standard abbreviations
 * and deterministic spacing: e.g. "24inches" -> "24 in", "120V" -> "120 V", "47dba" -> "47 dBA"
 */
export function normalizeUOM(rawText: string): string {
  if (!rawText) return '';
  let text = rawText.trim();

  // Handle special compound dimensional representations like 24" x 24" x 35"
  text = text.replace(/(\d+(?:\.\d+)?)\s*["”]\s*[xX]\s*(\d+(?:\.\d+)?)\s*["”]\s*[xX]\s*(\d+(?:\.\d+)?)\s*["”]/g, '$1 in x $2 in x $3 in');
  text = text.replace(/(\d+(?:\.\d+)?)\s*["”]\s*[xX]\s*(\d+(?:\.\d+)?)\s*["”]/g, '$1 in x $2 in');

  // Handle single quote / double quote
  text = text.replace(/(\d+(?:\.\d+)?)\s*["”]/g, '$1 in');
  text = text.replace(/(\d+(?:\.\d+)?)\s*['’]/g, '$1 ft');

  // Process against all UOM rules
  for (const rule of UOM_RULES) {
    for (const alias of rule.aliases) {
      if (alias === '"' || alias === "'" || alias === '”' || alias === '’') continue;
      // Match number (possibly with fraction or decimal) immediately followed by or spaced with unit alias
      const escapedAlias = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(\\b\\d+(?:[\\.\\/-]\\d+)?)\\s*${escapedAlias}\\b`, 'gi');
      text = text.replace(regex, `$1 ${rule.targetUnit}`);
    }
  }

  // Ensure single space between number and unit, no double spaces
  text = text.replace(/\s+/g, ' ');

  // Clean trailing punctuation or weird artefacts
  return text;
}

/**
 * Extract numeric and unit components cleanly
 */
export function parseDimensionWithUnit(raw: string, defaultUnit: string = 'in'): { value: string; unit: string; normalized: string } {
  if (!raw) return { value: '', unit: '', normalized: '' };
  
  const normalized = normalizeUOM(raw);
  const match = normalized.match(/^([\d\.\-\/]+)\s*([a-zA-Z#]+)?$/);
  
  if (match) {
    const val = match[1];
    const u = match[2] || defaultUnit;
    return {
      value: val,
      unit: u,
      normalized: `${val} ${u}`.trim(),
    };
  }

  return {
    value: normalized,
    unit: defaultUnit,
    normalized: normalized.includes(' ') ? normalized : `${normalized} ${defaultUnit}`.trim(),
  };
}
