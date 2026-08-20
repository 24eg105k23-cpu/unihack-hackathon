/**
 * Controlled Vocabulary (LOV) Reference Adapter
 *
 * Provides allowed values and abbreviation translation dictionaries for standard industrial attributes.
 * Easily swappable for full Unicat_Lov.json, FAUCETS_LOV.json, Fittings_LOV.json.
 */

export interface LovAttributeDefinition {
  attributeName: string;
  allowedValues: string[];
  abbreviationMap: Record<string, string>;
  defaultUOM?: string;
  isNumeric?: boolean;
}

export const DISHWASHER_LOV: Record<string, LovAttributeDefinition> = {
  Material: {
    attributeName: 'Material',
    allowedValues: ['Stainless Steel', 'Plastic', 'Stainless Steel / Plastic', 'Porcelain', 'Cast Iron', 'Brass', 'Bronze', 'PVC', 'Aluminum'],
    abbreviationMap: {
      'ss': 'Stainless Steel',
      's/s': 'Stainless Steel',
      'sst': 'Stainless Steel',
      'stainless': 'Stainless Steel',
      'ss304': 'Stainless Steel 304',
      'ss316': 'Stainless Steel 316',
      'brs': 'Brass',
      'brz': 'Bronze',
      'pvc': 'PVC',
      'poly': 'Polypropylene',
      'al': 'Aluminum',
      'ci': 'Cast Iron',
      'di': 'Ductile Iron',
    },
  },
  Color: {
    attributeName: 'Color',
    allowedValues: ['Stainless Steel', 'Black Stainless Steel', 'White', 'Black', 'Silver', 'Custom Panel Ready', 'Smudge-Proof Stainless Steel'],
    abbreviationMap: {
      'ss': 'Stainless Steel',
      'blk': 'Black',
      'wht': 'White',
      'slv': 'Silver',
      'bss': 'Black Stainless Steel',
    },
  },
  'Mounting Type': {
    attributeName: 'Mounting Type',
    allowedValues: ['Leg Mounting', 'Built-In', 'Under-Counter', 'Flush Mount', 'Freestanding'],
    abbreviationMap: {
      'leg': 'Leg Mounting',
      'legs': 'Leg Mounting',
      'built in': 'Built-In',
      'builtin': 'Built-In',
      'under-counter': 'Under-Counter',
    },
  },
  'Plug Type': {
    attributeName: 'Plug Type',
    allowedValues: ['Direct Wire', 'Hardwired', '3-Prong Plug', 'NEMA 5-15P', 'Cord Included', 'Cord Sold Separately'],
    abbreviationMap: {
      'direct wire': 'Direct Wire',
      'hardwire': 'Hardwired',
      'hardwired': 'Hardwired',
      '3 prong': '3-Prong Plug',
      'nema 5-15p': 'NEMA 5-15P',
    },
  },
  'Number of Wash Cycles': {
    attributeName: 'Number of Wash Cycles',
    allowedValues: ['3-Wash Cycle', '4-Wash Cycle', '5-Wash Cycle', '6-Wash Cycle', '7-Wash Cycle', '8-Wash Cycle'],
    abbreviationMap: {
      '3 cycle': '3-Wash Cycle',
      '3-cycle': '3-Wash Cycle',
      '4 cycle': '4-Wash Cycle',
      '4-cycle': '4-Wash Cycle',
      '5 cycle': '5-Wash Cycle',
      '5-cycle': '5-Wash Cycle',
      '6 cycle': '6-Wash Cycle',
      '6-cycle': '6-Wash Cycle',
    },
  },
  'Voltage Rating': {
    attributeName: 'Voltage Rating',
    allowedValues: ['120 V', '240 V', '120/240 V', '208 V', '277 V', '480 V'],
    abbreviationMap: {
      '120v': '120 V',
      '120 volt': '120 V',
      '120vac': '120 V',
      '240v': '240 V',
      '115v': '115 V',
      '230v': '230 V',
    },
    defaultUOM: 'V',
  },
  'Amperage Rating': {
    attributeName: 'Amperage Rating',
    allowedValues: ['15 A', '20 A', '30 A', '50 A', '10 A'],
    abbreviationMap: {
      '15a': '15 A',
      '15 amp': '15 A',
      '15amp': '15 A',
      '20a': '20 A',
      '20 amp': '20 A',
    },
    defaultUOM: 'A',
  },
  'Sound Level': {
    attributeName: 'Sound Level',
    allowedValues: ['44 dBA', '47 dBA', '49 dBA', '51 dBA', '52 dBA', '54 dBA', '55 dBA', '60 dBA'],
    abbreviationMap: {
      '47dba': '47 dBA',
      '47 db': '47 dBA',
      '49dba': '49 dBA',
      '52dba': '52 dBA',
      '55dba': '55 dBA',
    },
    defaultUOM: 'dBA',
  },
  Series: {
    attributeName: 'Series',
    allowedValues: ['Professional Series', 'Gallery Series', '800 Series', '500 Series', '300 Series', 'Profile Series', 'Standard Series'],
    abbreviationMap: {
      'pro': 'Professional Series',
      'professional': 'Professional Series',
      'gallery': 'Gallery Series',
      'profile': 'Profile Series',
    },
  },
};

/**
 * Validates whether an extracted attribute value conforms to the controlled vocabulary
 */
export function validateAgainstLov(attributeName: string, value: string): { isValid: boolean; normalized?: string; inVocabulary: boolean } {
  const def = DISHWASHER_LOV[attributeName];
  if (!def) {
    return { isValid: true, inVocabulary: false };
  }

  const clean = value.trim();
  const lower = clean.toLowerCase();

  // Check exact allowed values
  const exact = def.allowedValues.find(v => v.toLowerCase() === lower);
  if (exact) {
    return { isValid: true, normalized: exact, inVocabulary: true };
  }

  // Check abbreviation map
  if (def.abbreviationMap[lower]) {
    return { isValid: true, normalized: def.abbreviationMap[lower], inVocabulary: true };
  }

  return { isValid: false, inVocabulary: false };
}
