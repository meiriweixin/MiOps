import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Bell, ChevronDown, ArrowUpRight,
  Activity, Hash, Filter, Download, Plus, ArrowUpDown, Trash2,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from 'recharts';
import { Sidebar } from './components/Sidebar';
import { MetricCard } from './components/MetricCard';
import { BackgroundEffects } from './components/BackgroundEffects';
import { ChartTooltip, RadarTooltip } from './components/CustomTooltip';
import { RAW_MODEL_DATA, generateMockTimeline, FEATURE_STORE_DATA } from './constants';
import { ModelData, ModelStatus, FeatureStoreItem } from './types';
import { ModelLabView } from './components/ModelLab';
import { AddFeatureModal } from './components/AddFeatureModal';
import { LoginModal } from './components/LoginModal';
import { SettingsView } from './components/SettingsView';
import { PendingFeaturesPanel } from './components/PendingFeaturesPanel';
import { useAuthStore } from './store/auth';
import { useAdminStore } from './store/admin';
import { ShieldOff } from 'lucide-react';
import {
  submitFeature, approveFeature, deleteFeature,
  fetchPendingFeatures, fetchApprovedCustomFeatures,
  subscribeToFeatureChanges,
} from './services/featureApprovalService';
import type { PendingFeature } from './services/featureApprovalService';

/* ── Animation Variants ── */
const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.3 } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
};

/* ── Feature Importance Bar with Shimmer ── */
const FeatureBar = ({ name, value, rank, delay }: { name: string; value: number; rank: number; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.5, delay }}
    className="space-y-2 group"
  >
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-2.5">
        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${rank <= 3 ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20' : 'bg-zinc-800/50 text-zinc-500 border border-zinc-700/30'
          }`}>
          {rank}
        </span>
        <span className="text-xs font-bold text-zinc-300 uppercase tracking-tight group-hover:text-white transition-colors">{name}</span>
      </div>
      <span className="text-[10px] text-zinc-500 font-mono tabular-nums">{(value * 100).toFixed(1)}%</span>
    </div>
    <div className="h-2 w-full bg-white/[0.03] rounded-full overflow-hidden relative">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value * 100}%` }}
        transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1], delay: delay + 0.2 }}
        className="h-full bg-gradient-to-r from-orange-500 via-orange-400 to-amber-400 rounded-full relative overflow-hidden"
        style={{ boxShadow: '0 0 12px rgba(249,115,22,0.3)' }}
      >
        {/* Shimmer effect */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 -translate-x-full animate-shimmer"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
            }}
          />
        </div>
      </motion.div>
    </div>
  </motion.div>
);

/* ── Main App ── */
const App: React.FC = () => {
  const { session, initialize, user, isAdmin, signOut } = useAuthStore();
  const { allowedUsers } = useAdminStore();

  // Bootstrap auth on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  const uniqueModels = useMemo(() => Array.from(new Set(RAW_MODEL_DATA.map((m) => m.MODEL_NAME))), []);
  const [currentView, setCurrentView] = useState<'intelligence' | 'featureStore' | 'modelLab' | 'settings'>('intelligence');
  const [selectedModelName, setSelectedModelName] = useState(uniqueModels[0]);
  const [insights] = useState<string>(
    'Model performance this month shows stable metrics. Precision and recall are within expected ranges. Consider monitoring feature drift and retraining if metrics trend downward.'
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const sidebarAnimating = useRef(false);

  const handleSidebarToggle = useCallback(() => {
    sidebarAnimating.current = true;
    setSidebarCollapsed((prev) => !prev);
    // Clear the animating flag after the sidebar CSS transition ends
    setTimeout(() => { sidebarAnimating.current = false; }, 220);
  }, []);
  const [featureSearch, setFeatureSearch] = useState('');
  const [chartsAnimated, setChartsAnimated] = useState(false);
  const [isAddFeatureModalOpen, setIsAddFeatureModalOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: keyof FeatureStoreItem | null; direction: 'asc' | 'desc' }>({
    key: null,
    direction: 'asc'
  });

  const [approvedCustomFeatures, setApprovedCustomFeatures] = useState<FeatureStoreItem[]>([]);
  const [pendingFeatures, setPendingFeatures] = useState<PendingFeature[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  const modelHistory = useMemo(
    () =>
      RAW_MODEL_DATA
        .filter((m) => m.MODEL_NAME === selectedModelName)
        .sort((a, b) => b.SCORE_YEAR_MONTH.localeCompare(a.SCORE_YEAR_MONTH)),
    [selectedModelName],
  );

  const current = modelHistory[0];
  const previous = modelHistory[1] || current;

  const calculateTrend = (cur: number, prev: number) => {
    if (prev === 0) return 0;
    return parseFloat((((cur - prev) / prev) * 100).toFixed(1));
  };

  const timelineData = useMemo(
    () => generateMockTimeline(15, current.PRECISION),
    [current.MODEL_NAME, current.SCORE_YEAR_MONTH],
  );

  const comparisonData = useMemo(
    () => [
      { name: 'T1K', Current: current.TOP_1000, Previous: previous.TOP_1000 },
      { name: 'T3K', Current: current.TOP_3000, Previous: previous.TOP_3000 },
      { name: 'T5K', Current: current.TOP_5000, Previous: previous.TOP_5000 },
      { name: 'T10K', Current: current.TOP_10000, Previous: previous.TOP_10000 },
      { name: 'T50K', Current: current.TOP_50000, Previous: previous.TOP_50000 },
    ],
    [current, previous],
  );

  const featureImportanceList = useMemo(
    () =>
      (Object.entries(current.FEATURE_IMPORTANCE) as [string, number][])
        .map(([name, value]): { name: string; value: number } => ({ name, value }))
        .sort((a, b) => b.value - a.value),
    [current],
  );

  const refreshFeatures = useCallback(async () => {
    if (!session) return;
    setPendingLoading(true);
    const [pr, ar] = await Promise.all([
      fetchPendingFeatures(selectedModelName),
      fetchApprovedCustomFeatures(selectedModelName),
    ]);
    setPendingFeatures(pr);
    setApprovedCustomFeatures(ar);
    setPendingLoading(false);
  }, [selectedModelName, session]);

  const featureStoreList = useMemo(
    () => [...(FEATURE_STORE_DATA[selectedModelName] ?? []), ...approvedCustomFeatures],
    [selectedModelName, approvedCustomFeatures],
  );

  const filteredFeatures = useMemo(
    () =>
      featureStoreList.filter(
        (f) =>
          f.name.toLowerCase().includes(featureSearch.toLowerCase()) ||
          f.definition.toLowerCase().includes(featureSearch.toLowerCase()) ||
          (f.tags && f.tags.some((t) => t.toLowerCase().includes(featureSearch.toLowerCase()))),
      ),
    [featureStoreList, featureSearch],
  );

  const sortedFeatures = useMemo(() => {
    if (!sortConfig.key) return filteredFeatures;

    return [...filteredFeatures].sort((a, b) => {
      const aValue = a[sortConfig.key!];
      const bValue = b[sortConfig.key!];

      if (aValue === undefined || bValue === undefined) return 0;

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [filteredFeatures, sortConfig]);

  const handleSort = (key: keyof FeatureStoreItem) => {
    setSortConfig((prevConfig) => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleAddFeature = useCallback(async (feature: Omit<FeatureStoreItem, 'id'>, sqlQuery: string) => {
    if (!user?.email) return;
    const result = await submitFeature(feature, selectedModelName, user.email, sqlQuery);
    if (result) setPendingFeatures((prev) => [result, ...prev]);
  }, [user?.email, selectedModelName]);

  const handleApproveFeature = useCallback(async (featureId: string) => {
    if (!user?.email) return;
    const result = await approveFeature(featureId, user.email);
    if (result?.promoted) {
      setPendingFeatures((prev) => prev.filter((f) => f.id !== featureId));
      const approved = await fetchApprovedCustomFeatures(selectedModelName);
      setApprovedCustomFeatures(approved);
    } else {
      await refreshFeatures();
    }
  }, [user?.email, selectedModelName, refreshFeatures]);

  const handleDeleteFeature = useCallback(async (featureId: string) => {
    const success = await deleteFeature(featureId);
    if (success) {
      setPendingFeatures((prev) => prev.filter((f) => f.id !== featureId));
      setApprovedCustomFeatures((prev) => prev.filter((f) => f.id !== featureId));
    }
  }, []);

  useEffect(() => { refreshFeatures(); }, [refreshFeatures]);

  useEffect(() => {
    if (!session) return;
    return subscribeToFeatureChanges(selectedModelName, refreshFeatures);
  }, [selectedModelName, session, refreshFeatures]);

  useEffect(() => {
    setChartsAnimated(false);
    const timer = setTimeout(() => setChartsAnimated(true), 1200);
    return () => clearTimeout(timer);
  }, [selectedModelName]);

  // Access control gate — only allowlisted users may enter
  if (session && !isAdmin() && !allowedUsers.includes(user?.email?.toLowerCase().trim() ?? '')) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <BackgroundEffects />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="glass-card rounded-3xl p-10 flex flex-col items-center gap-6 shadow-2xl max-w-md w-full mx-4 relative z-10"
          style={{ border: '1px solid var(--border-subtle)' }}
        >
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <ShieldOff className="w-8 h-8 text-red-400" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-extrabold tracking-tight mb-2" style={{ color: 'var(--text-primary)' }}>
              Access Denied
            </h2>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
              Your account is not on the allowlist.
            </p>
            <p className="text-xs font-mono px-3 py-1.5 rounded-lg inline-block mt-1" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', color: 'var(--text-secondary)' }}>
              {user?.email}
            </p>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-colors"
            style={{ background: 'var(--table-row-hover)', border: '1px solid var(--border-default)', color: 'var(--text-muted)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.3)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-default)'; }}
          >
            Sign Out
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent flex">
      <BackgroundEffects />
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleSidebarToggle}
      />

      <main
        className="flex-1 p-8"
        style={{
          marginLeft: sidebarCollapsed ? 76 : 264,
          /* No transition on margin — instant snap. The eye follows the sidebar
             animation so the content snap is barely perceptible, and we avoid
             30+ expensive layout reflows of the heavy chart SVGs. */
        }}
      >
        {/* ── Header ── */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-10 pb-6 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            {currentView === 'settings' ? (
              <div className="flex flex-col">
                <h1 className="text-4xl font-extrabold tracking-tight mb-2 flex items-center gap-3">
                  <span style={{ color: 'var(--text-primary)' }}>Admin</span>
                  <span className="bg-gradient-to-r from-[#FF9E1B] via-[#FF7E1B] to-[#FF4D00] bg-clip-text text-transparent">
                    Settings
                  </span>
                </h1>
                <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                  User access management
                </p>
              </div>
            ) : currentView === 'intelligence' ? (
              <div className="flex flex-col">
                <h1 className="text-4xl font-extrabold tracking-tight mb-2 flex items-center gap-3">
                  <span style={{ color: 'var(--text-primary)' }}>Model</span>
                  <span className="bg-gradient-to-r from-[#FF9E1B] via-[#FF7E1B] to-[#FF4D00] bg-clip-text text-transparent">
                    Performance
                  </span>
                </h1>
                <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                  Real-time inference monitoring & drift detection
                </p>
              </div>
            ) : (
              <>

                <h1 className="text-4xl font-extrabold tracking-tight mb-2 flex items-center gap-3">
                  {currentView === 'featureStore' ? (
                    <>
                      <span style={{ color: 'var(--text-primary)' }}>Feature Store</span>
                      <span className="bg-gradient-to-r from-[#FF9E1B] via-[#FF7E1B] to-[#FF4D00] bg-clip-text text-transparent">
                        Catalog
                      </span>
                    </>
                  ) : (
                    <>
                      <span style={{ color: 'var(--text-primary)' }}>Model</span>
                      <span className="bg-gradient-to-r from-[#FF9E1B] via-[#FF7E1B] to-[#FF4D00] bg-clip-text text-transparent">
                        Lab
                      </span>
                    </>
                  )}
                </h1>
                <p className="text-sm font-medium mb-4" style={{ color: 'var(--text-muted)' }}>
                  {currentView === 'featureStore'
                    ? 'Centralized repository for feature discovery and reuse'
                    : 'Advanced experimentation and validation environment'}
                </p>
                <div className="flex items-center gap-3">
                  <span
                    className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider ${current.status === ModelStatus.HEALTHY ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${current.status === ModelStatus.HEALTHY ? 'bg-emerald-400' : 'bg-amber-400'
                        } animate-pulse`}
                    />
                    {current.status}
                  </span>
                  <span className="text-zinc-600 text-[10px] uppercase font-bold tracking-widest">
                    {currentView === 'featureStore' ? `Context: ${selectedModelName}` : `Active Models`}
                  </span>
                </div>
              </>
            )}
          </div>

          {currentView !== 'settings' && (
          <div className="flex items-center gap-3">
            {/* Search bar */}
            <div className="relative group hidden lg:flex">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-zinc-400 transition-colors" />
              <input
                type="text"
                placeholder="Search..."
                className="w-44 text-xs font-medium rounded-xl pl-9 pr-4 py-2.5 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                style={{ background: 'var(--bg-input)', border: '1px solid var(--border-default)', color: 'var(--text-secondary)' }}
              />
            </div>

            {/* Notification bell */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
              style={{ background: 'var(--bg-input)', border: '1px solid var(--border-default)', color: 'var(--text-muted)' }}
            >
              <Bell className="w-4 h-4" />
              <div className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
            </motion.button>

            {/* Model selector */}
            <div className="relative group">
              <select
                value={selectedModelName}
                onChange={(e) => setSelectedModelName(e.target.value)}
                className="appearance-none text-xs font-semibold rounded-xl block w-56 pl-4 pr-10 py-2.5 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all cursor-pointer shadow-2xl"
                style={{ background: 'var(--bg-input)', border: '1px solid var(--border-default)', color: 'var(--text-secondary)' }}
              >
                {uniqueModels.map((name) => (
                  <option key={name} value={name} className="bg-zinc-950">
                    {name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-zinc-500">
                <ChevronDown className="h-4 w-4" />
              </div>
            </div>
          </div>
          )}
        </motion.header>

        {/* ── Views ── */}
        <AnimatePresence mode="wait">
          {currentView === 'intelligence' && (
            <motion.div
              key="intelligence"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-8"
            >
              {/* ── Primary Metrics Grid ── */}
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
              >
                <MetricCard
                  label="Precision"
                  value={current.PRECISION}
                  trend={calculateTrend(current.PRECISION, previous.PRECISION)}
                  data={timelineData.map((d) => ({ value: d.value }))}
                  color="#fb923c"
                  delay={100}
                />
                <MetricCard
                  label="Recall"
                  value={current.RECALL}
                  trend={calculateTrend(current.RECALL, previous.RECALL)}
                  data={timelineData.map((d) => ({ value: d.value - 0.04 }))}
                  color="#f43f5e"
                  delay={200}
                />
                <MetricCard
                  label="F1 Score"
                  value={current.F1}
                  trend={calculateTrend(current.F1, previous.F1)}
                  data={timelineData.map((d) => ({ value: d.value - 0.01 }))}
                  color="#10b981"
                  delay={300}
                />
                <MetricCard
                  label="Lift Score"
                  value={current.LIFT}
                  trend={calculateTrend(current.LIFT, previous.LIFT)}
                  data={timelineData.map((d) => ({ value: d.value * 2 + Math.random() }))}
                  color="#fbbf24"
                  delay={400}
                />
              </motion.div>

              {/* ── Comparison Analytics Row ── */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Bar Chart */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="lg:col-span-8 glass-card p-7 rounded-3xl hover:ring-1 hover:ring-orange-500/10 transition-shadow duration-200"
                >
                  <div className="flex items-center justify-between mb-7">
                    <div>
                      <h3 className="text-lg font-bold tracking-tight font-[Plus_Jakarta_Sans,sans-serif]" style={{ color: 'var(--text-primary)' }}>
                        Capture Comparison
                      </h3>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">
                        Current vs Previous across Top-K buckets
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                        <span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]" />
                        Current
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                        <span className="w-2 h-2 rounded-full bg-zinc-700" />
                        Previous
                      </div>
                    </div>
                  </div>
                  <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonData} margin={{ top: 10, left: 0, right: 0 }}>
                        <defs>
                          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f97316" stopOpacity={1} />
                            <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.8} />
                          </linearGradient>
                          <filter id="barGlow">
                            <feGaussianBlur stdDeviation="3" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>
                        <CartesianGrid strokeDasharray="1 1" vertical={false} stroke="var(--chart-grid)" />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#52525b', fontSize: 11, fontWeight: 700 }}
                          dy={12}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#3f3f46', fontSize: 10, fontWeight: 600 }}
                          width={50}
                        />
                        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)', radius: 8 }} />
                        <Bar
                          dataKey="Current"
                          fill="url(#barGradient)"
                          radius={[8, 8, 0, 0]}
                          isAnimationActive={!chartsAnimated}
                          animationDuration={800}
                          animationEasing="ease-out"
                        />
                        <Bar
                          dataKey="Previous"
                          fill="#2a2a32"
                          radius={[8, 8, 0, 0]}
                          isAnimationActive={!chartsAnimated}
                          animationDuration={800}
                          animationEasing="ease-out"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>

                {/* AI Insights Panel */}
                <motion.div
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="lg:col-span-4 flex flex-col gap-5"
                >
                  <div className="flex-1 glass-card p-7 rounded-3xl relative overflow-hidden">
                    {/* Background decoration */}
                    <div className="absolute -top-6 -right-6 opacity-[0.03]">
                      <Activity className="w-32 h-32 text-orange-500" />
                    </div>

                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 flex items-center justify-center border border-orange-500/20">
                        <Activity className="w-5 h-5 text-orange-400 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold tracking-tight font-[Plus_Jakarta_Sans,sans-serif]" style={{ color: 'var(--text-primary)' }}>
                          Strategic Synthesis
                        </h3>
                        <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold">Summary</p>
                      </div>
                    </div>

                    <div className="relative min-h-[140px]">
                      <div className="text-zinc-400 text-sm leading-relaxed font-medium">
                        <span className="text-gradient-orange font-bold uppercase text-[10px] block mb-3 tracking-widest">
                          MoM Evolution Report
                        </span>
                        <p className="italic p-4 rounded-2xl leading-relaxed text-[13px]" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                          &ldquo;{insights}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 pt-5 grid grid-cols-2 gap-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                      <div className="flex flex-col gap-1">
                        <span className="text-zinc-600 text-[9px] uppercase font-bold tracking-widest">Insert Date</span>
                        <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>{current.INSERT_DATE}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-zinc-600 text-[9px] uppercase font-bold tracking-widest">Stability</span>
                        <div className="flex items-center gap-1">
                          <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400 text-xs font-bold">MoM Gain</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* ── Feature Importance + Radar Row ── */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Feature Importance */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="glass-card p-7 rounded-3xl hover:ring-1 hover:ring-orange-500/10 transition-shadow duration-200"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold font-[Plus_Jakarta_Sans,sans-serif]" style={{ color: 'var(--text-primary)' }}>Feature Influence</h3>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-0.5">
                        Ranked by importance score
                      </p>
                    </div>
                    <Hash className="w-4 h-4 text-zinc-700" />
                  </div>
                  <div className="space-y-5">
                    {featureImportanceList.map((feat, i) => (
                      <FeatureBar
                        key={feat.name}
                        name={feat.name}
                        value={feat.value}
                        rank={i + 1}
                        delay={0.5 + i * 0.1}
                      />
                    ))}
                  </div>
                </motion.div>

                {/* Radar Chart */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  className="glass-card p-7 rounded-3xl hover:ring-1 hover:ring-orange-500/10 transition-shadow duration-200"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold font-[Plus_Jakarta_Sans,sans-serif]" style={{ color: 'var(--text-primary)' }}>Holistic Comparison</h3>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-0.5">
                        Multi-variate cycle variance
                      </p>
                    </div>
                    <Activity className="w-4 h-4 text-zinc-700" />
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart
                        outerRadius="75%"
                        data={[
                          { subject: 'Precision', Cur: current.PRECISION * 100, Prev: previous.PRECISION * 100 },
                          { subject: 'Recall', Cur: current.RECALL * 100, Prev: previous.RECALL * 100 },
                          { subject: 'F1', Cur: current.F1 * 100, Prev: previous.F1 * 100 },
                          { subject: 'Lift/2.5', Cur: current.LIFT * 40, Prev: previous.LIFT * 40 },
                        ]}
                      >
                        <defs>
                          <linearGradient id="radarGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#f97316" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#fbbf24" stopOpacity={0.1} />
                          </linearGradient>
                        </defs>
                        <PolarGrid stroke="var(--chart-grid)" />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{ fill: '#71717a', fontSize: 11, fontWeight: 700 }}
                        />
                        <Tooltip content={<RadarTooltip />} />
                        <Radar
                          name="Current"
                          dataKey="Cur"
                          stroke="#f97316"
                          strokeWidth={2}
                          fill="url(#radarGrad)"
                          fillOpacity={1}
                          isAnimationActive={!chartsAnimated}
                          animationDuration={800}
                        />
                        <Radar
                          name="Previous"
                          dataKey="Prev"
                          stroke="#3f3f46"
                          fill="#27272a"
                          fillOpacity={0.15}
                          isAnimationActive={!chartsAnimated}
                          animationDuration={800}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
          {currentView === 'featureStore' && (
            /* ── Feature Store View ── */
            <motion.div
              key="featureStore"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {user && (
                <PendingFeaturesPanel
                  modelName={selectedModelName}
                  currentUserEmail={user.email!.toLowerCase()}
                  pendingFeatures={pendingFeatures}
                  isLoading={pendingLoading}
                  onApprove={handleApproveFeature}
                  onDelete={handleDeleteFeature}
                />
              )}
              <div className="glass-card rounded-3xl overflow-hidden shadow-2xl" style={{ border: '1px solid var(--border-subtle)' }}>
                {/* Table header */}
                <div className="p-7" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="text-xl font-bold tracking-tight font-[Plus_Jakarta_Sans,sans-serif]" style={{ color: 'var(--text-primary)' }}>
                        Feature Definitions
                      </h3>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">
                        {filteredFeatures.length} features mapped to {selectedModelName}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2"
                        style={{ background: 'var(--bg-input)', border: '1px solid var(--border-default)', color: 'var(--text-secondary)' }}
                      >
                        <Download className="w-3 h-3" />
                        Export
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setIsAddFeatureModalOpen(true)}
                        className="bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-xl hover:bg-orange-500/20 transition-colors flex items-center gap-2"
                      >
                        <Plus className="w-3 h-3" />
                        Add Feature
                      </motion.button>
                    </div>
                  </div>

                  {/* Search / Filter bar */}
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                      <input
                        type="text"
                        value={featureSearch}
                        onChange={(e) => setFeatureSearch(e.target.value)}
                        placeholder="Search features by name, definition, or tag..."
                        className="w-full text-xs font-medium rounded-xl pl-9 pr-4 py-2.5 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', color: 'var(--text-secondary)' }}
                      />
                    </div>
                    <button className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', color: 'var(--text-muted)' }}>
                      <Filter className="w-3 h-3" />
                      Filter
                    </button>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr style={{ background: 'var(--table-header-bg)' }}>
                        <th className="px-7 py-4 text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>
                          #
                        </th>
                        {[
                          { label: 'Name', key: 'name' as keyof FeatureStoreItem },
                          { label: 'Definition', key: 'definition' as keyof FeatureStoreItem },
                          { label: 'Type', key: 'type' as keyof FeatureStoreItem },
                          { label: 'Value if Null', key: 'valueIfNull' as keyof FeatureStoreItem },
                          { label: 'Last Updated', key: 'lastUpdated' as keyof FeatureStoreItem },
                        ].map((col) => (
                          <th
                            key={col.key}
                            onClick={() => handleSort(col.key)}
                            className="px-7 py-4 text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-colors"
                            style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}
                          >
                            <div className="flex items-center gap-1.5">
                              {col.label}
                              <ArrowUpDown
                                className={`w-3 h-3 transition-all ${sortConfig.key === col.key
                                  ? 'opacity-100 text-orange-500'
                                  : 'opacity-40'
                                  }`}
                              />
                            </div>
                          </th>
                        ))}
                        <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      {sortedFeatures.map((feature, idx) => (
                        <motion.tr
                          key={feature.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.03 }}
                          className="group transition-colors"
                          style={{ ['--hover-bg' as string]: 'var(--table-row-hover)' }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--table-row-hover)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <td className="px-7 py-4">
                            <span className="text-xs font-mono text-zinc-600 font-bold">{idx + 1}</span>
                          </td>
                          <td className="px-7 py-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-orange-500 group-hover:text-orange-400 transition-colors">
                                {feature.name}
                              </span>
                              {feature.isCustom && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border text-emerald-400 border-emerald-400/20 bg-emerald-400/5">
                                  Custom
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-7 py-4">
                            <p className="text-xs text-zinc-400 leading-relaxed max-w-md">{feature.definition}</p>
                          </td>
                          <td className="px-7 py-4">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${feature.type === 'Numerical'
                                ? 'text-blue-400 border-blue-400/20 bg-blue-400/5'
                                : feature.type === 'Categorical'
                                  ? 'text-purple-400 border-purple-400/20 bg-purple-400/5'
                                  : 'text-amber-400 border-amber-400/20 bg-amber-400/5'
                                }`}
                            >
                              {feature.type}
                            </span>
                          </td>
                          <td className="px-7 py-4">
                            <span className="text-[10px] font-mono px-2.5 py-1 rounded-lg" style={{ color: 'var(--text-muted)', background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
                              {feature.valueIfNull}
                            </span>
                          </td>
                          <td className="px-7 py-4">
                            <span className="text-[11px] font-mono text-zinc-500 font-bold tracking-tight">
                              {feature.lastUpdated}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            {feature.isCustom && feature.submittedBy === user?.email?.toLowerCase() && (
                              <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => handleDeleteFeature(feature.id)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors opacity-0 group-hover:opacity-100"
                                title="Delete this custom feature"
                              >
                                <Trash2 className="w-3 h-3" />
                              </motion.button>
                            )}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Table footer */}
                <div className="p-5 flex items-center justify-between" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                    Showing {filteredFeatures.length} of {featureStoreList.length} features
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-600 font-medium">Version: {current.version}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {currentView === 'modelLab' && (
            <motion.div
              key="modelLab"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <ModelLabView />
            </motion.div>
          )}
          {currentView === 'settings' && (
            <motion.div
              key="settings"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <SettingsView />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Feature Modal */}
        <AddFeatureModal
          isOpen={isAddFeatureModalOpen}
          onClose={() => setIsAddFeatureModalOpen(false)}
          onSubmit={handleAddFeature}
        />
      </main>

      {/* Auth gate — shows login modal when no session */}
      <LoginModal isOpen={!session} />
    </div>
  );
};

export default App;
