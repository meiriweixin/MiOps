import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, ArrowRight, Database, Loader2, Trash2, ChevronDown } from 'lucide-react';
import { analyzeFeatureFromSQL, FeatureAnalysisResult } from '../services/azureOpenAIService';
import { FeatureStoreItem } from '../types';

interface AddFeatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (feature: Omit<FeatureStoreItem, 'id'>, sqlQuery: string) => Promise<void>;
}

interface FeatureFormData {
  id: string;
  featureName: string;
  featureDefinition: string;
  dataType: 'Numerical' | 'Categorical' | 'Date';
  valueIfNull: string;
}

export const AddFeatureModal: React.FC<AddFeatureModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [sqlQuery, setSqlQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Form fields - now an array of features
  const [features, setFeatures] = useState<FeatureFormData[]>([]);
  const [expandedAccordions, setExpandedAccordions] = useState<Set<string>>(new Set());

  const handleSqlConfirm = async () => {
    if (!sqlQuery.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const results = await analyzeFeatureFromSQL(sqlQuery);
      
      // Populate features array with AI results
      const formFeatures: FeatureFormData[] = results.map((result, idx) => ({
        id: `temp_${Date.now()}_${idx}`,
        featureName: result.featureName,
        featureDefinition: result.featureDefinition,
        dataType: result.dataType,
        valueIfNull: result.valueIfNull,
      }));
      
      setFeatures(formFeatures);
      setStep(2);
    } catch (error) {
      console.error('Error analyzing SQL:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Submit all features sequentially to avoid race conditions
      for (const feature of features) {
        const newFeature: Omit<FeatureStoreItem, 'id'> = {
          name: feature.featureName,
          definition: feature.featureDefinition,
          type: feature.dataType,
          valueIfNull: feature.valueIfNull,
          lastUpdated: new Date().toISOString().split('T')[0],
          tags: []
        };
        await onSubmit(newFeature, sqlQuery);
      }
    } finally {
      setIsSubmitting(false);
    }
    handleClose();
  };

  const handleClose = () => {
    setStep(1);
    setSqlQuery('');
    setFeatures([]);
    onClose();
  };

  const handleDeleteFeature = (id: string) => {
    setFeatures(features.filter(f => f.id !== id));
  };

  const handleUpdateFeature = (id: string, updates: Partial<FeatureFormData>) => {
    setFeatures(features.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const toggleAccordion = (id: string) => {
    setExpandedAccordions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto w-full max-w-2xl"
            >
              <div className="glass-card rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                {/* Header */}
                <div className="relative p-6 border-b border-white/5 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent">
                  {/* Background decoration */}
                  <div className="absolute top-0 right-0 opacity-10">
                    <Database className="w-32 h-32 text-orange-500" />
                  </div>

                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 flex items-center justify-center border border-orange-500/20">
                        <Sparkles className="w-6 h-6 text-orange-400" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white tracking-tight font-[Plus_Jakarta_Sans,sans-serif]">
                          Add New Feature
                        </h2>
                        <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold mt-0.5">
                          AI-Powered Feature Generation
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={handleClose}
                      className="w-10 h-10 rounded-xl bg-zinc-900/50 border border-white/5 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/10 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </motion.button>
                  </div>

                  {/* Step Indicator */}
                  <div className="flex items-center gap-3 mt-6 relative z-10">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
                      step === 1 
                        ? 'bg-orange-500/20 border-orange-500/30 text-orange-400' 
                        : 'bg-zinc-900/50 border-white/5 text-zinc-600'
                    }`}>
                      <span className="text-xs font-bold">1</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider">SQL Input</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-700" />
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
                      step === 2 
                        ? 'bg-orange-500/20 border-orange-500/30 text-orange-400' 
                        : 'bg-zinc-900/50 border-white/5 text-zinc-600'
                    }`}>
                      <span className="text-xs font-bold">2</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider">Feature Details</span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 max-h-[70vh] overflow-y-auto modal-content">
                  <AnimatePresence mode="wait">
                    {step === 1 ? (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">
                              SQL Query
                            </label>
                            <textarea
                              value={sqlQuery}
                              onChange={(e) => setSqlQuery(e.target.value)}
                              placeholder="Enter your SQL query here...&#10;Example: SELECT customer_id, total_spend, plan_type FROM transactions"
                              rows={8}
                              className="w-full rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-orange-500/30 outline-none transition-all resize-none"
                              style={{
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border-default)',
                                color: 'var(--text-secondary)',
                                caretColor: 'var(--text-primary)',
                              }}
                            />
                          </div>
                          
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSqlConfirm}
                            disabled={!sqlQuery.trim() || isAnalyzing}
                            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold py-3 rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                          >
                            {isAnalyzing ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Analyzing with AI...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4" />
                                <span>Analyze & Continue</span>
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="space-y-3">
                          {features.length === 0 ? (
                            <div className="text-center py-8 text-zinc-500">
                              No features detected. Please try a different SQL query.
                            </div>
                          ) : (
                            <>
                              <div className="mb-4 px-3 py-2 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                                <p className="text-xs text-orange-400 font-bold">
                                  {features.length} feature{features.length > 1 ? 's' : ''} detected. Edit or remove any before submitting.
                                </p>
                              </div>

                              {features.map((feature, idx) => {
                                const isExpanded = expandedAccordions.has(feature.id);
                                return (
                                  <motion.div
                                    key={feature.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="relative bg-zinc-900/30 border border-white/10 rounded-xl overflow-hidden hover:border-orange-500/20 transition-all"
                                  >
                                    {/* Accordion Header */}
                                    <div className="flex items-center justify-between px-4 py-3 cursor-pointer group" onClick={() => toggleAccordion(feature.id)}>
                                      <div className="flex items-center gap-3 flex-1">
                                        <motion.div
                                          animate={{ rotate: isExpanded ? 180 : 0 }}
                                          transition={{ duration: 0.2 }}
                                          className="flex-shrink-0"
                                        >
                                          <ChevronDown className="w-4 h-4 text-zinc-500 group-hover:text-orange-400 transition-colors" />
                                        </motion.div>
                                        <div className="flex-1 min-w-0">
                                          <h4 className="text-sm font-bold text-orange-500 truncate group-hover:text-orange-400 transition-colors">
                                            {feature.featureName || 'Unnamed Feature'}
                                          </h4>
                                          <div className="flex items-center gap-2 mt-0.5">
                                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                                              feature.dataType === 'Numerical'
                                                ? 'text-blue-400 border-blue-400/20 bg-blue-400/5'
                                                : feature.dataType === 'Categorical'
                                                ? 'text-purple-400 border-purple-400/20 bg-purple-400/5'
                                                : 'text-amber-400 border-amber-400/20 bg-amber-400/5'
                                            }`}>
                                              {feature.dataType}
                                            </span>
                                            <span className="text-[9px] text-zinc-600 font-mono">
                                              Null: {feature.valueIfNull}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                      
                                      {/* Delete Button */}
                                      <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteFeature(feature.id);
                                        }}
                                        className="flex-shrink-0 w-7 h-7 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-colors"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </motion.button>
                                    </div>

                                    {/* Accordion Content */}
                                    <AnimatePresence>
                                      {isExpanded && (
                                        <motion.div
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{ height: 'auto', opacity: 1 }}
                                          exit={{ height: 0, opacity: 0 }}
                                          transition={{ duration: 0.2 }}
                                          className="overflow-hidden"
                                        >
                                          <div className="px-4 pb-4 pt-2 space-y-3 border-t border-white/5">
                                            {/* Feature Name */}
                                            <div>
                                              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                                                Feature Name
                                              </label>
                                              <input
                                                type="text"
                                                value={feature.featureName}
                                                onChange={(e) => handleUpdateFeature(feature.id, { featureName: e.target.value })}
                                                className="w-full bg-zinc-900/50 border border-white/5 rounded-lg px-3 py-2 text-zinc-300 text-sm font-medium focus:ring-1 focus:ring-orange-500/30 focus:border-orange-500/30 outline-none transition-all"
                                              />
                                            </div>

                                            {/* Feature Definition */}
                                            <div>
                                              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                                                Definition
                                              </label>
                                              <textarea
                                                value={feature.featureDefinition}
                                                onChange={(e) => handleUpdateFeature(feature.id, { featureDefinition: e.target.value })}
                                                rows={2}
                                                className="w-full bg-zinc-900/50 border border-white/5 rounded-lg px-3 py-2 text-zinc-300 text-xs font-medium focus:ring-1 focus:ring-orange-500/30 focus:border-orange-500/30 outline-none transition-all resize-none"
                                              />
                                            </div>

                                            {/* Data Type and Value If Null - Compact */}
                                            <div className="grid grid-cols-2 gap-2">
                                              <div>
                                                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                                                  Type
                                                </label>
                                                <select
                                                  value={feature.dataType}
                                                  onChange={(e) => {
                                                    const newType = e.target.value as 'Numerical' | 'Categorical' | 'Date';
                                                    handleUpdateFeature(feature.id, { 
                                                      dataType: newType,
                                                      valueIfNull: 'NULL' // Reset when type changes
                                                    });
                                                  }}
                                                  className="w-full appearance-none bg-zinc-900/50 border border-white/5 text-zinc-300 text-xs font-medium rounded-lg px-2 py-2 focus:ring-1 focus:ring-orange-500/30 focus:border-orange-500/30 outline-none transition-all cursor-pointer"
                                                >
                                                  <option value="Numerical">Numerical</option>
                                                  <option value="Categorical">Categorical</option>
                                                  <option value="Date">Date</option>
                                                </select>
                                              </div>

                                              <div>
                                                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                                                  If Null
                                                </label>
                                                <select
                                                  value={feature.valueIfNull}
                                                  onChange={(e) => handleUpdateFeature(feature.id, { valueIfNull: e.target.value })}
                                                  className="w-full appearance-none bg-zinc-900/50 border border-white/5 text-zinc-300 text-xs font-medium rounded-lg px-2 py-2 focus:ring-1 focus:ring-orange-500/30 focus:border-orange-500/30 outline-none transition-all cursor-pointer"
                                                >
                                                  {feature.dataType === 'Categorical' && (
                                                    <>
                                                      <option value="NULL">NULL</option>
                                                      <option value="Mode">Mode</option>
                                                    </>
                                                  )}
                                                  {feature.dataType === 'Numerical' && (
                                                    <>
                                                      <option value="NULL">NULL</option>
                                                      <option value="NAN">NAN</option>
                                                      <option value="Mean">Mean</option>
                                                      <option value="Median">Median</option>
                                                    </>
                                                  )}
                                                  {feature.dataType === 'Date' && (
                                                    <>
                                                      <option value="NULL">NULL</option>
                                                      <option value="Current Date">Current Date</option>
                                                    </>
                                                  )}
                                                </select>
                                              </div>
                                            </div>
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </motion.div>
                                );
                              })}
                            </>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-3 pt-4 sticky bottom-0 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent pb-2">
                            <button
                              onClick={() => setStep(1)}
                              className="flex-1 bg-zinc-900/50 border border-white/10 text-zinc-300 font-bold py-3 rounded-xl hover:bg-zinc-800/50 transition-colors"
                            >
                              Back
                            </button>
                            <button
                              onClick={handleSubmit}
                              disabled={features.length === 0 || isSubmitting}
                              className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold py-3 rounded-xl hover:from-orange-600 hover:to-amber-600 transition-colors shadow-lg shadow-orange-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  <span>Submitting...</span>
                                </>
                              ) : (
                                <span>Add {features.length} Feature{features.length !== 1 ? 's' : ''}</span>
                              )}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
