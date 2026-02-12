import { supabase } from '../lib/supabase-client';
import type { FeatureStoreItem } from '../types';

export const ALL_USERS = ['xuw@m1.com.sg', 'ongqq@m1.com.sg', 'limxe@m1.com.sg'] as const;
export const REQUIRED_APPROVALS = 2;

export interface PendingFeature {
  id: string;
  modelName: string;
  name: string;
  definition: string;
  type: 'Numerical' | 'Categorical' | 'Date';
  valueIfNull: string;
  lastUpdated: string;
  tags: string[];
  submittedBy: string;
  status: 'pending' | 'approved';
  createdAt: string;
  approvals: string[]; // emails of approvers so far
  sqlQuery: string;
}

function mapRowToFeature(row: Record<string, unknown>, approvals: string[]): PendingFeature {
  return {
    id: row.id as string,
    modelName: row.model_name as string,
    name: row.name as string,
    definition: row.definition as string,
    type: row.type as 'Numerical' | 'Categorical' | 'Date',
    valueIfNull: row.value_if_null as string,
    lastUpdated: row.last_updated as string,
    tags: (row.tags as string[]) ?? [],
    submittedBy: row.submitted_by as string,
    status: row.status as 'pending' | 'approved',
    createdAt: row.created_at as string,
    approvals,
    sqlQuery: (row.sql_query as string) ?? '',
  };
}

export async function submitFeature(
  feature: Omit<FeatureStoreItem, 'id'>,
  modelName: string,
  submittedBy: string,
  sqlQuery: string,
): Promise<PendingFeature | null> {
  const { data, error } = await supabase
    .from('MiopsWX_custom_features')
    .insert({
      model_name: modelName,
      name: feature.name,
      definition: feature.definition,
      type: feature.type,
      value_if_null: feature.valueIfNull,
      last_updated: feature.lastUpdated,
      tags: feature.tags ?? [],
      submitted_by: submittedBy,
      status: 'pending',
      sql_query: sqlQuery,
    })
    .select()
    .single();

  if (error || !data) {
    console.error('[featureApprovalService] submitFeature error:', error);
    return null;
  }

  return mapRowToFeature(data, []);
}

export async function approveFeature(
  featureId: string,
  approverEmail: string,
): Promise<{ promoted: boolean } | null> {
  // Fetch the feature first
  const { data: feature, error: fetchError } = await supabase
    .from('MiopsWX_custom_features')
    .select('*')
    .eq('id', featureId)
    .single();

  if (fetchError || !feature) {
    console.error('[featureApprovalService] approveFeature fetch error:', fetchError);
    return null;
  }

  if (feature.submitted_by === approverEmail) {
    console.warn('[featureApprovalService] Submitter cannot approve their own feature.');
    return null;
  }

  if (feature.status !== 'pending') {
    console.warn('[featureApprovalService] Feature is not pending.');
    return { promoted: false };
  }

  // Upsert approval (idempotent)
  const { error: upsertError } = await supabase
    .from('MiopsWX_feature_approvals')
    .upsert(
      { feature_id: featureId, approved_by: approverEmail },
      { onConflict: 'feature_id,approved_by', ignoreDuplicates: true },
    );

  if (upsertError) {
    console.error('[featureApprovalService] approveFeature upsert error:', upsertError);
    return null;
  }

  // Count approvals
  const { count, error: countError } = await supabase
    .from('MiopsWX_feature_approvals')
    .select('*', { count: 'exact', head: true })
    .eq('feature_id', featureId);

  if (countError) {
    console.error('[featureApprovalService] approveFeature count error:', countError);
    return null;
  }

  if ((count ?? 0) >= REQUIRED_APPROVALS) {
    // Promote to approved (optimistic concurrency guard via WHERE status='pending')
    const { error: updateError } = await supabase
      .from('MiopsWX_custom_features')
      .update({ status: 'approved', approved_at: new Date().toISOString() })
      .eq('id', featureId)
      .eq('status', 'pending');

    if (updateError) {
      console.error('[featureApprovalService] approveFeature update error:', updateError);
      return null;
    }

    return { promoted: true };
  }

  return { promoted: false };
}

export async function fetchPendingFeatures(modelName: string): Promise<PendingFeature[]> {
  const { data: features, error: featError } = await supabase
    .from('MiopsWX_custom_features')
    .select('*')
    .eq('model_name', modelName)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (featError || !features) {
    console.error('[featureApprovalService] fetchPendingFeatures error:', featError);
    return [];
  }

  if (features.length === 0) return [];

  const featureIds = features.map((f) => f.id as string);

  const { data: approvals, error: approvalsError } = await supabase
    .from('MiopsWX_feature_approvals')
    .select('feature_id, approved_by')
    .in('feature_id', featureIds);

  if (approvalsError) {
    console.error('[featureApprovalService] fetchPendingFeatures approvals error:', approvalsError);
  }

  const approvalMap: Record<string, string[]> = {};
  for (const row of approvals ?? []) {
    const fid = row.feature_id as string;
    if (!approvalMap[fid]) approvalMap[fid] = [];
    approvalMap[fid].push(row.approved_by as string);
  }

  return features.map((f) => mapRowToFeature(f, approvalMap[f.id as string] ?? []));
}

export async function fetchApprovedCustomFeatures(modelName: string): Promise<FeatureStoreItem[]> {
  const { data, error } = await supabase
    .from('MiopsWX_custom_features')
    .select('*')
    .eq('model_name', modelName)
    .eq('status', 'approved')
    .order('approved_at', { ascending: true });

  if (error || !data) {
    console.error('[featureApprovalService] fetchApprovedCustomFeatures error:', error);
    return [];
  }

  return data.map((row) => ({
    id: row.id as string,
    name: row.name as string,
    definition: row.definition as string,
    type: row.type as 'Numerical' | 'Categorical' | 'Date',
    valueIfNull: row.value_if_null as string,
    lastUpdated: row.last_updated as string,
    tags: (row.tags as string[]) ?? [],
    isCustom: true,
    submittedBy: row.submitted_by as string,
  }));
}

export async function deleteFeature(featureId: string): Promise<boolean> {
  const { error } = await supabase
    .from('MiopsWX_custom_features')
    .delete()
    .eq('id', featureId);

  if (error) {
    console.error('[featureApprovalService] deleteFeature error:', error);
    return false;
  }
  return true;
}

export function subscribeToFeatureChanges(modelName: string, cb: () => void): () => void {
  const channel = supabase
    .channel(`feature-changes-${modelName}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'MiopsWX_custom_features',
        filter: `model_name=eq.${modelName}`,
      },
      cb,
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'MiopsWX_feature_approvals',
      },
      cb,
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
