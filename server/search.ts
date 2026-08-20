import { EnrichedProduct } from '../src/types';

export interface StructuredQuery {
  rawQuery: string;
  brand?: string;
  category?: string;
  material?: string;
  voltage?: string;
  cycles?: string;
  confidenceFilter?: 'high' | 'medium' | 'review';
  status?: string;
  generalTerms: string[];
}

/**
 * Parses natural language search queries into structured filtering criteria
 */
export function parseNaturalLanguageQuery(query: string): StructuredQuery {
  const clean = query.trim().toLowerCase();
  const sq: StructuredQuery = {
    rawQuery: query,
    generalTerms: [],
  };

  if (!clean) return sq;

  // Brand detection
  if (clean.includes('frigidaire')) sq.brand = 'FRIGIDAIRE®';
  else if (clean.includes('bosch')) sq.brand = 'BOSCH®';
  else if (clean.includes('whirlpool')) sq.brand = 'WHIRLPOOL®';
  else if (clean.includes('ge') || clean.includes('general electric')) sq.brand = 'GE APPLIANCES®';
  else if (clean.includes('kitchenaid')) sq.brand = 'KITCHENAID®';
  else if (clean.includes('maytag')) sq.brand = 'MAYTAG®';
  else if (clean.includes('milwaukee')) sq.brand = 'MILWAUKEE®';
  else if (clean.includes('square d')) sq.brand = 'SQUARE D®';

  // Category detection
  if (clean.includes('dishwasher') || clean.includes('dishwashers')) sq.category = 'Dishwasher';
  else if (clean.includes('valve') || clean.includes('valves')) sq.category = 'Ball Valve';
  else if (clean.includes('coupling') || clean.includes('cplg')) sq.category = 'Pipe Coupling';
  else if (clean.includes('motor') || clean.includes('motors')) sq.category = 'Electric Motor';

  // Material detection
  if (clean.includes('stainless steel') || clean.includes('stainless') || clean.includes('ss')) {
    sq.material = 'Stainless Steel';
  } else if (clean.includes('brass') || clean.includes('brs')) {
    sq.material = 'Brass';
  } else if (clean.includes('bronze') || clean.includes('brz')) {
    sq.material = 'Bronze';
  }

  // Voltage
  if (clean.includes('120 v') || clean.includes('120v') || clean.includes('120 volt')) {
    sq.voltage = '120 V';
  } else if (clean.includes('240 v') || clean.includes('240v')) {
    sq.voltage = '240 V';
  }

  // Wash Cycles
  const cycleMatch = clean.match(/(\d+)\s*(?:wash\s*)?cycles?/i);
  if (cycleMatch) {
    sq.cycles = `${cycleMatch[1]}-Wash Cycle`;
  }

  // Confidence & Review status
  if (clean.includes('review') || clean.includes('needs review') || clean.includes('low confidence')) {
    sq.confidenceFilter = 'review';
  } else if (clean.includes('high confidence')) {
    sq.confidenceFilter = 'high';
  }

  // Extract remaining non-filler words as general search terms
  const tokens = clean
    .replace(/\b(?:show|find|search|get|with|all|the|products?|items?|catalog)\b/gi, ' ')
    .trim()
    .split(/\s+/)
    .filter(t => t.length > 1);

  sq.generalTerms = tokens;

  return sq;
}

/**
 * Filters and ranks enriched products using structured query
 */
export function filterProductsByQuery(products: EnrichedProduct[], query: string): EnrichedProduct[] {
  if (!query || query.trim() === '') return products;

  const sq = parseNaturalLanguageQuery(query);

  return products.filter(p => {
    // Brand filter
    if (sq.brand && !p.canonicalBrand.normalized.toLowerCase().includes(sq.brand.toLowerCase().replace(/[®™]/g, ''))) {
      return false;
    }

    // Category / Product type filter
    if (sq.category && !p.classification.productType.toLowerCase().includes(sq.category.toLowerCase())) {
      return false;
    }

    // Material filter
    if (sq.material) {
      const mat = p.attributes['Material']?.normalizedValue || '';
      if (!mat.toLowerCase().includes(sq.material.toLowerCase())) {
        return false;
      }
    }

    // Voltage filter
    if (sq.voltage) {
      const volt = p.attributes['Voltage Rating']?.normalizedValue || '';
      if (!volt.toLowerCase().includes(sq.voltage.toLowerCase())) {
        return false;
      }
    }

    // Cycles filter
    if (sq.cycles) {
      const cyc = p.attributes['Number of Wash Cycles']?.normalizedValue || '';
      if (!cyc.toLowerCase().includes(sq.cycles.toLowerCase())) {
        return false;
      }
    }

    // Confidence filter
    if (sq.confidenceFilter && p.confidence.level !== sq.confidenceFilter) {
      return false;
    }

    // General terms fallback: at least one token must match MPN, description or title
    if (sq.generalTerms.length > 0) {
      const searchableText = `${p.raw.Mfg_Part_Num} ${p.raw.Part_Desc} ${p.descriptions.productTitle} ${p.descriptions.shortDescription}`.toLowerCase();
      const matchesAll = sq.generalTerms.some(term => searchableText.includes(term));
      if (!matchesAll) return false;
    }

    return true;
  });
}
