import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2, XCircle, Clock, Loader2,
  Timer, Zap, Play, RotateCcw, Search,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

/* ── Types ── */
type JobStatus = 'success' | 'failed' | 'running' | 'queued';

interface LabRun {
  id: string;
  model: string;
  jobType: string;
  status: JobStatus;
  duration: string;
  startedAt: string;
  completedAt: string | null;
  trigger: string;
  accuracy: number | null;
  loss: number | null;
}

/* ── Dummy Data ── */
const LAB_RUNS: LabRun[] = [
  { id: 'RUN-2851', model: 'SIMO_CHURN', jobType: 'Training', status: 'running', duration: '6m 22s', startedAt: '2026-05-15 15:08', completedAt: null, trigger: 'Manual', accuracy: null, loss: null },
  { id: 'RUN-2850', model: 'PWD_CHURN', jobType: 'Evaluation', status: 'queued', duration: '—', startedAt: '2026-05-15 15:10', completedAt: null, trigger: 'Scheduled', accuracy: null, loss: null },
  { id: 'RUN-2849', model: 'SIMO_CHURN', jobType: 'Training', status: 'success', duration: '12m 48s', startedAt: '2026-05-15 14:32', completedAt: '2026-05-15 14:45', trigger: 'Scheduled', accuracy: 0.943, loss: 0.031 },
  { id: 'RUN-2848', model: 'PWD_CHURN', jobType: 'Retraining', status: 'success', duration: '8m 15s', startedAt: '2026-05-15 12:00', completedAt: '2026-05-15 12:08', trigger: 'CI/CD', accuracy: 0.891, loss: 0.057 },
  { id: 'RUN-2847', model: 'SIMO_CHURN', jobType: 'Inference', status: 'success', duration: '2m 03s', startedAt: '2026-05-15 10:15', completedAt: '2026-05-15 10:17', trigger: 'API', accuracy: null, loss: null },
  { id: 'RUN-2846', model: 'PWD_CHURN', jobType: 'Training', status: 'failed', duration: '3m 02s', startedAt: '2026-05-14 22:30', completedAt: '2026-05-14 22:33', trigger: 'Scheduled', accuracy: null, loss: 2.451 },
  { id: 'RUN-2845', model: 'SIMO_CHURN', jobType: 'Evaluation', status: 'success', duration: '4m 11s', startedAt: '2026-05-14 18:00', completedAt: '2026-05-14 18:04', trigger: 'Manual', accuracy: 0.938, loss: 0.034 },
  { id: 'RUN-2844', model: 'SIMO_CHURN', jobType: 'Training', status: 'success', duration: '14m 32s', startedAt: '2026-05-14 14:00', completedAt: '2026-05-14 14:15', trigger: 'CI/CD', accuracy: 0.935, loss: 0.036 },
  { id: 'RUN-2843', model: 'PWD_CHURN', jobType: 'Retraining', status: 'failed', duration: '7m 58s', startedAt: '2026-05-14 10:00', completedAt: '2026-05-14 10:08', trigger: 'Scheduled', accuracy: null, loss: 3.127 },
  { id: 'RUN-2842', model: 'SIMO_CHURN', jobType: 'Inference', status: 'success', duration: '1m 45s', startedAt: '2026-05-13 20:30', completedAt: '2026-05-13 20:32', trigger: 'API', accuracy: null, loss: null },
  { id: 'RUN-2841', model: 'PWD_CHURN', jobType: 'Training', status: 'success', duration: '9m 22s', startedAt: '2026-05-13 16:00', completedAt: '2026-05-13 16:09', trigger: 'Scheduled', accuracy: 0.884, loss: 0.062 },
  { id: 'RUN-2840', model: 'SIMO_CHURN', jobType: 'Evaluation', status: 'success', duration: '3m 55s', startedAt: '2026-05-13 12:00', completedAt: '2026-05-13 12:04', trigger: 'Manual', accuracy: 0.941, loss: 0.032 },
  { id: 'RUN-2839', model: 'PWD_CHURN', jobType: 'Training', status: 'success', duration: '10m 18s', startedAt: '2026-05-12 22:00', completedAt: '2026-05-12 22:10', trigger: 'CI/CD', accuracy: 0.812, loss: 0.094 },
  { id: 'RUN-2838', model: 'SIMO_CHURN', jobType: 'Retraining', status: 'success', duration: '15m 41s', startedAt: '2026-05-12 15:30', completedAt: '2026-05-12 15:46', trigger: 'Scheduled', accuracy: 0.932, loss: 0.038 },
  { id: 'RUN-2837', model: 'PWD_CHURN', jobType: 'Inference', status: 'success', duration: '1m 12s', startedAt: '2026-05-12 10:00', completedAt: '2026-05-12 10:01', trigger: 'API', accuracy: null, loss: null },
  { id: 'RUN-2836', model: 'SIMO_CHURN', jobType: 'Training', status: 'success', duration: '13m 05s', startedAt: '2026-05-11 18:00', completedAt: '2026-05-11 18:13', trigger: 'CI/CD', accuracy: 0.929, loss: 0.041 },
];

const DAILY_HISTORY = [
  { date: 'May 5', success: 5, failed: 1 },
  { date: 'May 6', success: 7, failed: 0 },
  { date: 'May 7', success: 4, failed: 2 },
  { date: 'May 8', success: 8, failed: 1 },
  { date: 'May 9', success: 6, failed: 0 },
  { date: 'May 10', success: 9, failed: 1 },
  { date: 'May 11', success: 5, failed: 0 },
  { date: 'May 12', success: 7, failed: 1 },
  { date: 'May 13', success: 6, failed: 0 },
  { date: 'May 14', success: 4, failed: 2 },
  { date: 'May 15', success: 3, failed: 0 },
];

/* ── Status Badge ── */
const StatusBadge = ({ status }: { status: JobStatus }) => {
  const config: Record<JobStatus, { icon: React.ElementType; label: string; cls: string }> = {
    success: { icon: CheckCircle2, label: 'Success', cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    failed: { icon: XCircle, label: 'Failed', cls: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
    running: { icon: Loader2, label: 'Running', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    queued: { icon: Clock, label: 'Queued', cls: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' },
  };
  const c = config[status];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border ${c.cls}`}>
      <Icon className={`w-3 h-3 ${status === 'running' ? 'animate-spin' : ''}`} />
      {c.label}
    </span>
  );
};

/* ── Chart Tooltip ── */
const HistoryTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-xl px-4 py-3 shadow-2xl border border-white/[0.08] min-w-[140px]">
      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2">{label}</p>
      <div className="space-y-1.5">
        {payload.map((p: any) => (
          <div key={p.dataKey} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: p.fill, boxShadow: `0 0 8px ${p.fill}40` }}
              />
              <span className="text-xs font-medium text-zinc-400 capitalize">{p.dataKey}</span>
            </div>
            <span className="text-xs font-bold text-white tabular-nums">{p.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Trigger + Color Maps ── */
const colorMap: Record<string, string> = {
  orange: 'bg-orange-500/10 text-orange-400',
  emerald: 'bg-emerald-500/10 text-emerald-400',
  amber: 'bg-amber-500/10 text-amber-400',
  blue: 'bg-blue-500/10 text-blue-400',
};

const triggerCls: Record<string, string> = {
  Scheduled: 'text-blue-400 border-blue-400/20 bg-blue-400/5',
  Manual: 'text-purple-400 border-purple-400/20 bg-purple-400/5',
  'CI/CD': 'text-amber-400 border-amber-400/20 bg-amber-400/5',
  API: 'text-emerald-400 border-emerald-400/20 bg-emerald-400/5',
};

/* ── Main Component ── */
export const ModelLabView: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<'all' | JobStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = LAB_RUNS.filter((run) => {
    if (statusFilter !== 'all' && run.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        run.model.toLowerCase().includes(q) ||
        run.id.toLowerCase().includes(q) ||
        run.jobType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalRuns = LAB_RUNS.length;
  const successCount = LAB_RUNS.filter((r) => r.status === 'success').length;
  const failedCount = LAB_RUNS.filter((r) => r.status === 'failed').length;
  const runningCount = LAB_RUNS.filter((r) => r.status === 'running').length;
  const successRate = ((successCount / (successCount + failedCount)) * 100).toFixed(1);

  const stats = [
    { label: 'Total Runs', value: totalRuns.toString(), icon: Play, color: 'orange' },
    { label: 'Success Rate', value: `${successRate}%`, icon: CheckCircle2, color: 'emerald' },
    { label: 'Avg Runtime', value: '7m 34s', icon: Timer, color: 'amber' },
    { label: 'Active Jobs', value: `${runningCount}`, icon: Zap, color: 'blue' },
  ];

  return (
    <div className="space-y-8">
      {/* ── Stats Row ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.08, ease: [0.25, 0.1, 0.25, 1] }}
            className="glass-card p-6 rounded-2xl hover:ring-1 hover:ring-orange-500/10 transition-shadow duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.15em]">{stat.label}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorMap[stat.color]}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <span className="text-3xl font-bold text-white tracking-tighter">{stat.value}</span>
          </motion.div>
        ))}
      </div>

      {/* ── Run History Chart ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="glass-card p-7 rounded-3xl hover:ring-1 hover:ring-orange-500/10 transition-shadow duration-200"
      >
        <div className="flex items-center justify-between mb-7">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight font-[Plus_Jakarta_Sans,sans-serif]">Run History</h3>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">Daily pipeline execution overview</p>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.4)]" />
              Success
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Failed
            </div>
          </div>
        </div>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={DAILY_HISTORY} margin={{ top: 10, left: 0, right: 0 }}>
              <CartesianGrid strokeDasharray="1 1" vertical={false} stroke="rgba(255,255,255,0.02)" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#52525b', fontSize: 11, fontWeight: 700 }} dy={12} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#3f3f46', fontSize: 10, fontWeight: 600 }} width={30} />
              <Tooltip content={<HistoryTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)', radius: 8 }} />
              <Bar dataKey="success" fill="#10b981" radius={[4, 4, 0, 0]} stackId="runs" isAnimationActive={false} />
              <Bar dataKey="failed" fill="#f43f5e" radius={[4, 4, 0, 0]} stackId="runs" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* ── Pipeline Runs Table ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="glass-card rounded-3xl overflow-hidden border border-white/5 shadow-2xl"
      >
        <div className="p-7 border-b border-white/5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight font-[Plus_Jakarta_Sans,sans-serif]">Pipeline Runs</h3>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">
                {filtered.length} of {totalRuns} executions
              </p>
            </div>
            <button className="bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-xl hover:bg-orange-500/20 transition-colors flex items-center gap-2">
              <Play className="w-3 h-3" />
              New Run
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by run ID, model, or type..."
                className="w-full bg-zinc-900/50 border border-white/[0.06] text-zinc-300 text-xs font-medium rounded-xl pl-9 pr-4 py-2.5 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500/20 outline-none transition-all placeholder:text-zinc-600"
              />
            </div>
            <div className="flex gap-1.5">
              {(['all', 'success', 'failed', 'running', 'queued'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`text-[10px] font-bold uppercase tracking-wider px-3 py-2 rounded-lg border transition-colors ${
                    statusFilter === s
                      ? 'bg-orange-500/10 border-orange-500/20 text-orange-400'
                      : 'bg-zinc-900/50 border-white/[0.06] text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {s === 'all' ? 'All' : s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.015]">
                {['Run ID', 'Model', 'Type', 'Status', 'Duration', 'Started', 'Completed', 'Trigger'].map((col) => (
                  <th
                    key={col}
                    className="px-7 py-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-white/5"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {filtered.map((run, idx) => (
                <motion.tr
                  key={run.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.02 }}
                  className="group hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-7 py-4">
                    <span className="text-sm font-bold text-orange-500 font-mono group-hover:text-orange-400 transition-colors">
                      {run.id}
                    </span>
                  </td>
                  <td className="px-7 py-4">
                    <span className="text-xs text-zinc-300 font-semibold">{run.model}</span>
                  </td>
                  <td className="px-7 py-4">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">{run.jobType}</span>
                  </td>
                  <td className="px-7 py-4">
                    <StatusBadge status={run.status} />
                  </td>
                  <td className="px-7 py-4">
                    <span
                      className={`text-xs font-mono font-medium ${
                        run.status === 'running' ? 'text-amber-400' : 'text-zinc-400'
                      }`}
                    >
                      {run.duration}
                    </span>
                  </td>
                  <td className="px-7 py-4">
                    <span className="text-[11px] text-zinc-500 font-mono">{run.startedAt}</span>
                  </td>
                  <td className="px-7 py-4">
                    <span className="text-[11px] text-zinc-500 font-mono">{run.completedAt || '—'}</span>
                  </td>
                  <td className="px-7 py-4">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${
                        triggerCls[run.trigger] || 'text-zinc-400 border-zinc-700/30 bg-zinc-800/30'
                      }`}
                    >
                      {run.trigger}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-5 border-t border-white/5 flex items-center justify-between">
          <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
            Showing {filtered.length} of {totalRuns} runs
          </span>
          <button className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-bold uppercase tracking-widest hover:text-zinc-300 transition-colors">
            <RotateCcw className="w-3 h-3" />
            Refresh
          </button>
        </div>
      </motion.div>
    </div>
  );
};
