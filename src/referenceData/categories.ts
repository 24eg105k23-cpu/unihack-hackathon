/**
 * Industrial Taxonomy Classification Adapter
 *
 * Provides hierarchical classification mapping:
 * Department > Class > Fine > Classpath > Product Type
 */

export interface CategoryRule {
  keywords: string[];
  department: string;
  className: string;
  fine: string;
  classpath: string;
  productType: string;
  primaryAttributes: string[];
}

export const CATEGORY_RULES: CategoryRule[] = [
  {
    keywords: ['dishwasher', 'dish washer', 'dw', 'pdsh', 'fdph', 'fgid', 'ffcd', 'ffid', 'dishwash'],
    department: 'Appliances & Consumer Electronics',
    className: 'Kitchen Appliances',
    fine: 'Built-In Dishwashers',
    classpath: 'Appliances & Consumer Electronics > Kitchen Appliances > Built-In Dishwashers',
    productType: 'Dishwasher',
    primaryAttributes: [
      'Series',
      'Model',
      'Number of Wash Cycles',
      'Voltage Rating',
      'Amperage Rating',
      'Mounting Type',
      'Plug Type',
      'Width',
      'Depth',
      'Height',
      'Depth With Door Open',
      'Sound Level',
      'Material',
      'Color',
      'Additional Information',
    ],
  },
  {
    keywords: ['cplg', 'coupling', 'brs cplg', 'pipe coupling'],
    department: 'Plumbing & Industrial Supplies',
    className: 'Pipe Fittings & Flanges',
    fine: 'Threaded Couplings',
    classpath: 'Plumbing & Industrial Supplies > Pipe Fittings & Flanges > Threaded Couplings',
    productType: 'Pipe Coupling',
    primaryAttributes: ['Size', 'Material', 'Pressure Class', 'Connection Type', 'Thread Type'],
  },
  {
    keywords: ['valve', 'ball valve', 'gate valve', 'check valve'],
    department: 'Plumbing & Industrial Supplies',
    className: 'Valves & Actuators',
    fine: 'Ball Valves',
    classpath: 'Plumbing & Industrial Supplies > Valves & Actuators > Ball Valves',
    productType: 'Ball Valve',
    primaryAttributes: ['Body Material', 'Port Size', 'Connection Type', 'Pressure Rating (WOG)', 'Handle Type'],
  },
  {
    keywords: ['motor', 'tefc', 'hp motor', 'electric motor'],
    department: 'Electrical & Power Transmission',
    className: 'Electric Motors',
    fine: 'AC Motors',
    classpath: 'Electrical & Power Transmission > Electric Motors > AC Motors',
    productType: 'Electric Motor',
    primaryAttributes: ['Horsepower', 'RPM', 'Frame Size', 'Voltage', 'Phase', 'Enclosure Type'],
  },
  {
    keywords: ['scr', 'screw', 'cap scr', 'hex head cap', 'bolt'],
    department: 'Fasteners & Hardware',
    className: 'Threaded Fasteners',
    fine: 'Cap Screws & Bolts',
    classpath: 'Fasteners & Hardware > Threaded Fasteners > Cap Screws & Bolts',
    productType: 'Hex Head Cap Screw',
    primaryAttributes: ['Thread Size', 'Length', 'Material Grade', 'Finish', 'Drive Style'],
  },
];

export function classifyProduct(mpn: string, description: string): {
  department: string;
  class: string;
  fine: string;
  classpath: string;
  productType: string;
  confidence: number;
} {
  const combined = `${mpn} ${description}`.toLowerCase();

  for (const rule of CATEGORY_RULES) {
    for (const kw of rule.keywords) {
      if (combined.includes(kw)) {
        return {
          department: rule.department,
          class: rule.className,
          fine: rule.fine,
          classpath: rule.classpath,
          productType: rule.productType,
          confidence: 0.98,
        };
      }
    }
  }

  // Fallback if unspecified
  return {
    department: 'Industrial Supplies',
    class: 'General Hardware',
    fine: 'Commercial Components',
    classpath: 'Industrial Supplies > General Hardware > Commercial Components',
    productType: 'Industrial Component',
    confidence: 0.65,
  };
}
