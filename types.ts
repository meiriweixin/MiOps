
export enum ModelStatus {
  HEALTHY = 'Healthy',
  DEGRADED = 'Degraded',
  CRITICAL = 'Critical',
  TRAINING = 'Training'
}

export interface FeatureImportanceData {
  [key: string]: number;
}

export interface ModelData {
  MODEL_NAME: string;
  INSERT_DATE: string;
  PRECISION: number;
  ACCURACY: number;
  RECALL: number;
  F1: number;
  LIFT: number;
  TOP_1000: number;
  TOP_3000: number;
  TOP_5000: number;
  TOP_10000: number;
  TOP_50000: number;
  FEATURE_IMPORTANCE: FeatureImportanceData;
  SCORE_YEAR_MONTH: string;
  NOTEBOOK_URL: string;
  status: ModelStatus;
  version: string;
}

export interface MetricPoint {
  timestamp: string;
  value: number;
  expected?: number;
}

export interface FeatureStoreItem {
  id: string;
  name: string;
  definition: string;
  type: 'Numerical' | 'Categorical' | 'Date';
  valueIfNull: string;
  lastUpdated: string;
  tags?: string[];
  isCustom?: boolean;
  submittedBy?: string;
}

export interface FeatureAIResponse {
  featureName: string;
  featureDefinition: string;
  dataType: 'Numerical' | 'Categorical' | 'Date';
  valueIfNull: string;
}
