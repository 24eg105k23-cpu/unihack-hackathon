/**
 * Product Intelligence AI - Global Types & Schemas
 */

export interface RawProduct {
  Mfg_Part_Num: string;
  Part_Desc: string;
  Part_Manuf: string;
  E1_Brand?: string;
  Unilog_Brand?: string;
  DIB_Brand?: string;
  [key: string]: string | undefined;
}

export type AttributeStatus = 'verified' | 'inferred' | 'missing' | 'needs_review';

export interface EnrichedAttribute {
  name: string;
  rawValue: string;
  normalizedValue: string;
  confidence: number; // 0 to 1
  evidence: string;
  source: string; // 'Input CSV' | 'Raw Description' | 'AI inference from product description' | 'LOV Match'
  status: AttributeStatus;
}

export interface ProductClassification {
  department: string;
  class: string;
  fine: string;
  classpath: string;
  productType: string;
  confidence: number;
}

export interface GeneratedDescriptions {
  invoiceDescription: string; // Short technical description for invoice (e.g. max 40-50 chars)
  mobileDescription: string;  // Concise mobile-friendly description (60-80 chars target)
  productTitle: string;       // Brand + Series + MPN + Product Type + Important Attributes
  shortDescription: string;   // Clean concise product-page summary
  longDescription: string;    // Rich, detailed commerce description based strictly on verified/inferred facts
}

export interface ValidationResult {
  status: 'PASS' | 'FAIL';
  errors: string[];
  warnings: string[];
  checks: {
    requiredFields: boolean;
    dataConsistency: boolean;
    uom: boolean;
    format: boolean;
    evidence: boolean;
    vocabulary: boolean;
  };
}

export interface PipelineStepLog {
  step: number;
  name: string;
  durationMs: number;
  status: 'success' | 'warning' | 'error';
  summary: string;
  details?: Record<string, unknown>;
}

export type ConfidenceLevel = 'high' | 'medium' | 'review';

export interface ConfidenceScore {
  overall: number; // 0 - 100
  level: ConfidenceLevel;
  fieldScores: Record<string, number>;
}

export type ProductProcessingStatus = 'pending' | 'processing' | 'enriched' | 'needs_review' | 'accepted' | 'failed';

export interface EnrichedProduct {
  id: string;
  raw: RawProduct;
  canonicalManufacturer: {
    raw: string;
    normalized: string;
    confidence: number;
  };
  canonicalBrand: {
    raw: string;
    normalized: string;
    confidence: number;
  };
  classification: ProductClassification;
  attributes: Record<string, EnrichedAttribute>;
  descriptions: GeneratedDescriptions;
  validation: ValidationResult;
  confidence: ConfidenceScore;
  pipelineLogs: PipelineStepLog[];
  status: ProductProcessingStatus;
  reviewNotes?: string;
  isHumanReviewed?: boolean;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroundTruthRecord {
  Mfg_Part_Num: string;
  Part_Manuf?: string;
  Canonical_Manufacturer?: string;
  Canonical_Brand?: string;
  Department?: string;
  Class?: string;
  Fine?: string;
  Classpath?: string;
  Product_Type?: string;
  Series?: string;
  Model?: string;
  Number_of_Wash_Cycles?: string;
  Voltage_Rating?: string;
  Amperage_Rating?: string;
  Mounting_Type?: string;
  Plug_Type?: string;
  Width?: string;
  Depth?: string;
  Height?: string;
  Depth_With_Door_Open?: string;
  Sound_Level?: string;
  Material?: string;
  Color?: string;
  Product_Title?: string;
  Invoice_Description?: string;
  Mobile_Description?: string;
  Short_Description?: string;
  Long_Description?: string;
  [key: string]: string | undefined;
}

export interface FieldComparison {
  field: string;
  aiOutput: string;
  expected: string;
  match: boolean;
  similarity: number; // 0 to 1
  comment?: string;
}

export interface ProductEvaluationResult {
  mfgPartNum: string;
  matched: boolean;
  fieldComparisons: FieldComparison[];
  accuracyScore: number; // 0 to 100
}

export interface OverallEvaluationMetrics {
  totalMatched: number;
  totalGroundTruth: number;
  manufacturerAccuracy: number; // percentage
  brandAccuracy: number;        // percentage
  classificationAccuracy: number; // percentage
  attributeAccuracy: number;    // percentage
  descriptionSimilarity: number; // percentage
  validationCompliance: number; // percentage
  overallAccuracy: number;      // percentage
  results: ProductEvaluationResult[];
}

export interface DashboardMetrics {
  productsLoaded: number;
  productsProcessed: number;
  highConfidence: number;
  needsReview: number;
  validationPassRate: number;
  averageConfidence: number;
  pendingCount: number;
  failedCount: number;
}

export interface ReferenceDataSchema {
  manufacturersCount: number;
  brandsCount: number;
  categoriesCount: number;
  lovAttributesCount: number;
  uomRulesCount: number;
  fractionRulesCount: number;
}
