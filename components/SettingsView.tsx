import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, Trash2, ShieldCheck, Mail } from 'lucide-react';
import { useAdminStore, ADMIN_EMAIL } from '../store/admin';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SettingsView: React.FC = () => {
  const { allowedUsers, addUser, removeUser } = useAdminStore();
  const [emailInput, setEmailInput] = useState('');
  const [error, setError] = useState('');

  const handleAdd = () => {
    const normalized = emailInput.trim().toLowerCase();
    setError('');

    if (!EMAIL_REGEX.test(normalized)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (allowedUsers.includes(normalized)) {
      setError('This user is already in the allowlist.');
      return;
    }

    addUser(normalized);
    setEmailInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleAdd();
  };

  return (
    <div className="glass-card rounded-3xl overflow-hidden shadow-2xl" style={{ border: '1px solid var(--border-subtle)' }}>
      {/* Header */}
      <div className="p-7" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 flex items-center justify-center border border-orange-500/20">
              <Users className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-tight font-[Plus_Jakarta_Sans,sans-serif]" style={{ color: 'var(--text-primary)' }}>
                User Access Control
              </h3>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">
                {allowedUsers.length} user{allowedUsers.length !== 1 ? 's' : ''} in allowlist
              </p>
            </div>
          </div>
        </div>

        {/* Add User Form */}
        <div className="flex items-start gap-3">
          <div className="flex-1 relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="email"
              value={emailInput}
              onChange={(e) => { setEmailInput(e.target.value); setError(''); }}
              onKeyDown={handleKeyDown}
              placeholder="Enter email address to allow..."
              className="w-full text-xs font-medium rounded-xl pl-9 pr-4 py-2.5 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              style={{ background: 'var(--bg-input)', border: `1px solid ${error ? 'rgba(248,113,113,0.5)' : 'var(--border-default)'}`, color: 'var(--text-secondary)' }}
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAdd}
            className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-xl hover:bg-orange-500/20 transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add User
          </motion.button>
        </div>

        {/* Validation error */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mt-2 text-xs font-medium text-red-400"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* User List */}
      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        <AnimatePresence initial={false}>
          {allowedUsers.map((email, idx) => {
            const isAdminRow = email === ADMIN_EMAIL;
            return (
              <motion.div
                key={email}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16, height: 0, paddingTop: 0, paddingBottom: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className="group flex items-center gap-4 px-7 py-4 transition-colors"
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--table-row-hover)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                {/* Avatar */}
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`}
                  className="w-9 h-9 rounded-2xl p-0.5 shrink-0"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
                  alt={email}
                />

                {/* Email */}
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold truncate block" style={{ color: 'var(--text-secondary)' }}>
                    {email}
                  </span>
                </div>

                {/* Admin badge */}
                {isAdminRow && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-orange-400 shrink-0"
                    style={{ background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.2)' }}>
                    <ShieldCheck className="w-3 h-3" />
                    Admin
                  </span>
                )}

                {/* Remove button — hidden for admin row */}
                {!isAdminRow && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removeUser(email)}
                    className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-xl flex items-center justify-center transition-all shrink-0"
                    style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}
                    title="Remove user"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-5 flex items-center justify-between" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
          {allowedUsers.length} allowed user{allowedUsers.length !== 1 ? 's' : ''} total
        </span>
        <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
          Admin: {ADMIN_EMAIL}
        </span>
      </div>
    </div>
  );
};
