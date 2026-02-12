import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ChevronDown, Check, ThumbsUp, Loader2, Code, Trash2, List } from 'lucide-react';
import { ALL_USERS, type PendingFeature } from '../services/featureApprovalService';

interface PendingFeaturesPanelProps {
  modelName: string;
  currentUserEmail: string;
  pendingFeatures: PendingFeature[];
  isLoading: boolean;
  onApprove: (featureId: string) => Promise<void>;
  onDelete: (featureId: string) => Promise<void>;
}

export const PendingFeaturesPanel: React.FC<PendingFeaturesPanelProps> = ({
  modelName: _modelName,
  currentUserEmail,
  pendingFeatures,
  isLoading,
  onApprove,
  onDelete,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [approvingIds, setApprovingIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [sqlExpandedIds, setSqlExpandedIds] = useState<Set<string>>(new Set());
  const [featuresCollapsedIds, setFeaturesCollapsedIds] = useState<Set<string>>(new Set());

  // Group features by sqlQuery — same SQL = same submission batch
  const featureGroups = useMemo(() => {
    const groups: { key: string; sqlQuery: string; features: PendingFeature[] }[] = [];
    const sqlToIndex = new Map<string, number>();

    for (const feature of pendingFeatures) {
      const sql = feature.sqlQuery || '';
      if (sql && sqlToIndex.has(sql)) {
        groups[sqlToIndex.get(sql)!].features.push(feature);
      } else {
        const key = sql || `single_${feature.id}`;
        if (sql) sqlToIndex.set(sql, groups.length);
        groups.push({ key, sqlQuery: sql, features: [feature] });
      }
    }
    return groups;
  }, [pendingFeatures]);

  const handleApprove = async (featureId: string) => {
    setApprovingIds((prev) => new Set(prev).add(featureId));
    try {
      await onApprove(featureId);
    } finally {
      setApprovingIds((prev) => {
        const next = new Set(prev);
        next.delete(featureId);
        return next;
      });
    }
  };

  const handleDelete = async (featureId: string) => {
    setDeletingIds((prev) => new Set(prev).add(featureId));
    try {
      await onDelete(featureId);
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(featureId);
        return next;
      });
    }
  };

  const toggleSql = (key: string) => {
    setSqlExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const toggleFeatures = (key: string) => {
    setFeaturesCollapsedIds((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  return (
    <div
      className="rounded-2xl overflow-hidden mb-4"
      style={{ border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}
    >
      {/* Header bar */}
      <button
        onClick={() => setIsExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-white/[0.02]"
      >
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            Pending Approval
          </span>
          {pendingFeatures.length > 0 && (
            <motion.span
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              className="min-w-[20px] h-5 px-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold flex items-center justify-center"
            >
              {pendingFeatures.length}
            </motion.span>
          )}
        </div>
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
        </motion.div>
      </button>

      {/* Expanded body */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div
              className="px-5 pb-4 pt-1 space-y-2"
              style={{ borderTop: '1px solid var(--border-subtle)' }}
            >
              {isLoading && pendingFeatures.length === 0 ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="w-4 h-4 animate-spin" style={{ color: 'var(--text-muted)' }} />
                </div>
              ) : pendingFeatures.length === 0 ? (
                <p className="text-xs py-4 text-center" style={{ color: 'var(--text-muted)' }}>
                  No pending features for this model
                </p>
              ) : (
                featureGroups.map((group) => {
                  const isFeaturesCollapsed = featuresCollapsedIds.has(group.key);
                  const hasMultipleFeatures = group.features.length > 1;

                  return (
                    <motion.div
                      key={group.key}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="rounded-xl px-4 py-3 space-y-2.5"
                      style={{ background: 'var(--bg-input)', border: '1px solid var(--border-default)' }}
                    >
                      {/* Toggle row: SQL + Features toggles side by side */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {group.sqlQuery && (
                          <button
                            onClick={() => toggleSql(group.key)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border border-zinc-700/30 bg-zinc-800/20 transition-colors hover:border-orange-500/20 hover:text-orange-400"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <Code className="w-2.5 h-2.5" />
                            {sqlExpandedIds.has(group.key) ? 'Hide SQL' : 'View SQL'}
                          </button>
                        )}
                        {hasMultipleFeatures && (
                          <button
                            onClick={() => toggleFeatures(group.key)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border border-zinc-700/30 bg-zinc-800/20 transition-colors hover:border-orange-500/20 hover:text-orange-400"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <List className="w-2.5 h-2.5" />
                            {isFeaturesCollapsed
                              ? `Show Features (${group.features.length})`
                              : `Hide Features (${group.features.length})`}
                          </button>
                        )}
                      </div>

                      {/* Expanded SQL block */}
                      <AnimatePresence>
                        {group.sqlQuery && sqlExpandedIds.has(group.key) && (
                          <motion.pre
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="p-3 rounded-lg text-[11px] font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap"
                            style={{
                              background: 'var(--bg-surface)',
                              border: '1px solid var(--border-default)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {group.sqlQuery}
                          </motion.pre>
                        )}
                      </AnimatePresence>

                      {/* Feature list */}
                      <AnimatePresence initial={false}>
                        {(!hasMultipleFeatures || !isFeaturesCollapsed) && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-1.5"
                            style={{ overflow: 'hidden' }}
                          >
                            {group.features.map((feature) => {
                              const isApproving = approvingIds.has(feature.id);
                              const alreadyApproved = feature.approvals.includes(currentUserEmail);
                              const isSubmitter = feature.submittedBy === currentUserEmail;

                              return (
                                <div
                                  key={feature.id}
                                  className="flex items-start gap-4 rounded-lg px-3 py-2.5"
                                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
                                >
                                  {/* Left: feature info */}
                                  <div className="flex-1 min-w-0 space-y-1.5">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-sm font-bold text-orange-500 truncate">
                                        {feature.name}
                                      </span>
                                      <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                          feature.type === 'Numerical'
                                            ? 'text-blue-400 border-blue-400/20 bg-blue-400/5'
                                            : feature.type === 'Categorical'
                                            ? 'text-purple-400 border-purple-400/20 bg-purple-400/5'
                                            : 'text-amber-400 border-amber-400/20 bg-amber-400/5'
                                        }`}
                                      >
                                        {feature.type}
                                      </span>
                                    </div>
                                    <p
                                      className="text-xs leading-relaxed line-clamp-1"
                                      style={{ color: 'var(--text-muted)' }}
                                    >
                                      {feature.definition}
                                    </p>
                                    {/* User pills */}
                                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                                      {ALL_USERS.map((email) => {
                                        const hasApproved = feature.approvals.includes(email);
                                        const isThisSubmitter = feature.submittedBy === email;
                                        return (
                                          <span
                                            key={email}
                                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                                              hasApproved
                                                ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/5'
                                                : isThisSubmitter
                                                ? 'border-zinc-700/40 bg-zinc-800/30'
                                                : 'border-zinc-700/30 bg-zinc-800/20'
                                            }`}
                                            style={
                                              isThisSubmitter && !hasApproved
                                                ? { color: 'var(--text-muted)', textDecoration: 'line-through' }
                                                : !hasApproved
                                                ? { color: 'var(--text-muted)' }
                                                : undefined
                                            }
                                          >
                                            {hasApproved && <Check className="w-2.5 h-2.5" />}
                                            {email.split('@')[0]}
                                            {isThisSubmitter && !hasApproved && (
                                              <span className="normal-case no-underline" style={{ textDecoration: 'none' }}>
                                                {' '}(sub)
                                              </span>
                                            )}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Right: action */}
                                  <div className="flex-shrink-0 flex items-center self-center">
                                    {isSubmitter ? (
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                                          Awaiting peers
                                        </span>
                                        <motion.button
                                          whileHover={{ scale: 1.04 }}
                                          whileTap={{ scale: 0.96 }}
                                          onClick={() => handleDelete(feature.id)}
                                          disabled={deletingIds.has(feature.id)}
                                          className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                          title="Delete this feature"
                                        >
                                          {deletingIds.has(feature.id) ? (
                                            <Loader2 className="w-3 h-3 animate-spin" />
                                          ) : (
                                            <Trash2 className="w-3 h-3" />
                                          )}
                                        </motion.button>
                                      </div>
                                    ) : alreadyApproved ? (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                                        <Check className="w-3 h-3" />
                                        Approved
                                      </span>
                                    ) : (
                                      <motion.button
                                        whileHover={{ scale: 1.04 }}
                                        whileTap={{ scale: 0.96 }}
                                        onClick={() => handleApprove(feature.id)}
                                        disabled={isApproving}
                                        className="inline-flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500/20 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                      >
                                        {isApproving ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                          <ThumbsUp className="w-3 h-3" />
                                        )}
                                        Approve
                                      </motion.button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
