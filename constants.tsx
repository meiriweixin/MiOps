
import { ModelData, ModelStatus, MetricPoint, FeatureStoreItem } from './types';

export const RAW_MODEL_DATA: ModelData[] = [
  {
    MODEL_NAME: 'SIMO_CHURN',
    INSERT_DATE: '2026-05-02',
    PRECISION: 0.81,
    ACCURACY: 0.89,
    RECALL: 0.77,
    F1: 0.79,
    LIFT: 2.3,
    TOP_1000: 220,
    TOP_3000: 570,
    TOP_5000: 890,
    TOP_10000: 1700,
    TOP_50000: 7800,
    FEATURE_IMPORTANCE: { "tenure": 0.32, "usage": 0.27, "plan_type": 0.18, "age": 0.13, "region": 0.10 },
    SCORE_YEAR_MONTH: '202605',
    NOTEBOOK_URL: 'https://notebooks.m1.com/simo_churn',
    status: ModelStatus.HEALTHY,
    version: 'v2.4.1'
  },
  {
    MODEL_NAME: 'SIMO_CHURN',
    INSERT_DATE: '2026-04-02',
    PRECISION: 0.79,
    ACCURACY: 0.88,
    RECALL: 0.75,
    F1: 0.77,
    LIFT: 2.2,
    TOP_1000: 210,
    TOP_3000: 550,
    TOP_5000: 860,
    TOP_10000: 1650,
    TOP_50000: 7600,
    FEATURE_IMPORTANCE: { "tenure": 0.31, "usage": 0.26, "plan_type": 0.19, "age": 0.14, "region": 0.10 },
    SCORE_YEAR_MONTH: '202604',
    NOTEBOOK_URL: 'https://notebooks.m1.com/simo_churn',
    status: ModelStatus.HEALTHY,
    version: 'v2.4.0'
  },
  {
    MODEL_NAME: 'PWD_CHURN',
    INSERT_DATE: '2026-05-02',
    PRECISION: 0.78,
    ACCURACY: 0.87,
    RECALL: 0.74,
    F1: 0.76,
    LIFT: 2.1,
    TOP_1000: 200,
    TOP_3000: 530,
    TOP_5000: 850,
    TOP_10000: 1600,
    TOP_50000: 7500,
    FEATURE_IMPORTANCE: { "tenure": 0.29, "device": 0.25, "contract": 0.21, "age": 0.15, "region": 0.10 },
    SCORE_YEAR_MONTH: '202605',
    NOTEBOOK_URL: 'https://notebooks.m1.com/pwd_churn',
    status: ModelStatus.DEGRADED,
    version: 'v1.1.0'
  },
  {
    MODEL_NAME: 'PWD_CHURN',
    INSERT_DATE: '2026-04-02',
    PRECISION: 0.76,
    ACCURACY: 0.86,
    RECALL: 0.72,
    F1: 0.74,
    LIFT: 2.0,
    TOP_1000: 190,
    TOP_3000: 510,
    TOP_5000: 820,
    TOP_10000: 1550,
    TOP_50000: 7300,
    FEATURE_IMPORTANCE: { "tenure": 0.28, "device": 0.26, "contract": 0.20, "age": 0.16, "region": 0.10 },
    SCORE_YEAR_MONTH: '202604',
    NOTEBOOK_URL: 'https://notebooks.m1.com/pwd_churn',
    status: ModelStatus.HEALTHY,
    version: 'v1.0.9'
  }
];

export const FEATURE_STORE_DATA: Record<string, FeatureStoreItem[]> = {
  'SIMO_CHURN': [
    { id: '1', name: 'tenure', definition: 'Total duration of subscription in months', type: 'Numerical', valueIfNull: 'Median', lastUpdated: '2026-05-01', tags: ['Core', 'User'] },
    { id: '2', name: 'avg_monthly_usage', definition: 'Average data usage per month in GB', type: 'Numerical', valueIfNull: 'Mean', lastUpdated: '2026-05-01', tags: ['Usage'] },
    { id: '3', name: 'plan_type', definition: 'The specific tariff plan name', type: 'Categorical', valueIfNull: 'Mode', lastUpdated: '2026-05-01', tags: ['Contract'] },
    { id: '4', name: 'customer_age', definition: 'Age of the customer at signup', type: 'Numerical', valueIfNull: 'Median', lastUpdated: '2026-05-01', tags: ['Demographic'] },
    { id: '5', name: 'region_code', definition: 'Geographical region of service', type: 'Categorical', valueIfNull: 'Mode', lastUpdated: '2026-05-01', tags: ['Demographic'] },
    { id: '6', name: 'contract_duration', definition: 'Length of the current binding contract', type: 'Numerical', valueIfNull: 'Mean', lastUpdated: '2026-05-01', tags: ['Contract'] },
    { id: '7', name: 'bill_pay_late_count', definition: 'Number of times payment was late in last 12mo', type: 'Numerical', valueIfNull: 'NULL', lastUpdated: '2026-05-01', tags: ['Billing'] },
    { id: '8', name: 'roaming_usage_ratio', definition: 'Ratio of roaming vs home network data', type: 'Numerical', valueIfNull: 'Mean', lastUpdated: '2026-05-01', tags: ['Usage'] },
    { id: '9', name: 'support_ticket_count', definition: 'Total support tickets in last 3 months', type: 'Numerical', valueIfNull: 'NULL', lastUpdated: '2026-05-01', tags: ['Support'] },
    { id: '10', name: 'avg_call_duration', definition: 'Average duration of voice calls in minutes', type: 'Numerical', valueIfNull: 'Median', lastUpdated: '2026-05-01', tags: ['Usage'] },
    { id: '11', name: 'multi_sim_user', definition: 'Whether user has multiple SIM cards linked', type: 'Categorical', valueIfNull: 'Mode', lastUpdated: '2026-05-01', tags: ['Plan'] },
    { id: '12', name: 'handset_model', definition: 'Specific model of the primary device', type: 'Categorical', valueIfNull: 'Mode', lastUpdated: '2026-05-01', tags: ['Device'] },
    { id: '13', name: 'auto_pay_enabled', definition: 'Boolean status of auto-renewal setup', type: 'Categorical', valueIfNull: 'Mode', lastUpdated: '2026-05-01', tags: ['Billing'] },
    { id: '14', name: 'discount_applied', definition: 'Total dollar amount of discounts active', type: 'Numerical', valueIfNull: 'NULL', lastUpdated: '2026-05-01', tags: ['Plan'] },
    { id: '15', name: 'app_login_frequency', definition: 'Number of logins to self-care app per month', type: 'Numerical', valueIfNull: 'Mean', lastUpdated: '2026-05-01', tags: ['Engagement'] },
    { id: '16', name: 'total_data_overflow', definition: 'GB used beyond the monthly plan limit', type: 'Numerical', valueIfNull: 'NULL', lastUpdated: '2026-05-01', tags: ['Usage'] },
    { id: '17', name: 'churn_probability_score', definition: 'The raw output from the previous model cycle', type: 'Numerical', valueIfNull: 'NAN', lastUpdated: '2026-05-01', tags: ['Model'] },
    { id: '18', name: 'network_reliability_score', definition: 'Synthesized score of signal quality for user region', type: 'Numerical', valueIfNull: 'Mean', lastUpdated: '2026-05-01', tags: ['Network'] },
    { id: '19', name: 'social_media_usage_score', definition: 'Inferred engagement with social apps', type: 'Numerical', valueIfNull: 'Mean', lastUpdated: '2026-05-01', tags: ['Engagement'] },
    { id: '20', name: 'loyalty_points_balance', definition: 'Current unspent loyalty reward points', type: 'Numerical', valueIfNull: 'NULL', lastUpdated: '2026-05-01', tags: ['Engagement'] }
  ],
  'PWD_CHURN': [
    { id: 'p1', name: 'handset_contract_status', definition: 'Whether the device is under finance contract', type: 'Categorical', valueIfNull: 'Mode', lastUpdated: '2026-05-01', tags: ['Device'] },
    { id: 'p2', name: 'network_type_preference', definition: 'Primary network protocol (4G/5G)', type: 'Categorical', valueIfNull: 'Mode', lastUpdated: '2026-05-01', tags: ['Network'] },
    { id: 'p3', name: 'avg_sms_count', definition: 'Monthly average of sent SMS messages', type: 'Numerical', valueIfNull: 'Mean', lastUpdated: '2026-05-01', tags: ['Usage'] }
  ]
};

export const generateMockTimeline = (days: number, baseValue: number): MetricPoint[] => {
  const points: MetricPoint[] = [];
  const now = new Date();
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    points.push({
      timestamp: date.toISOString().split('T')[0],
      value: baseValue - 0.02 + Math.random() * 0.04,
      expected: baseValue
    });
  }
  return points;
};
