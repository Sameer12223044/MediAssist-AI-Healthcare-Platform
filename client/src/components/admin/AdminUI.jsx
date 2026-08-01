/**
 * AdminUI.jsx — Complete premium component library
 * All components are theme-aware via useThemeStyles()
 */
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTimes, FaExclamationTriangle, FaSearch, FaSort, FaSortUp, FaSortDown, FaChevronLeft, FaChevronRight, FaDownload, FaTrash } from "react-icons/fa";
import { useThemeStyles } from "../../context/AdminThemeContext";

/* ══════════════════════════════════════════════════════════════
   MODAL
══════════════════════════════════════════════════════════════ */
export function AdminModal({ open, title, onClose, children, footer, maxWidth = "max-w-xl" }) {
  const s = useThemeStyles();
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    if (open) { window.addEventListener("keydown", onKey); document.body.style.overflow = "hidden"; }
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4`}
          style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
          onClick={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div initial={{ opacity: 0, scale: 0.93, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }} transition={{ duration: 0.2, ease: "easeOut" }}
            className={`w-full ${maxWidth} rounded-2xl flex flex-col`}
            style={{ background: s.card, border: `1px solid ${s.border}`, boxShadow: s.shadowLg, maxHeight: "90vh" }}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{ borderBottom: `1px solid ${s.divider}` }}>
              <h3 className="font-bold text-base" style={{ color: s.text }}>{title}</h3>
              <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
                style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>
                <FaTimes className="text-xs" />
              </button>
            </div>
            {/* Body */}
            <div className="overflow-y-auto flex-1 px-6 py-5">{children}</div>
            {/* Footer */}
            {footer && (
              <div className="flex items-center justify-end gap-3 px-6 py-4 flex-shrink-0" style={{ borderTop: `1px solid ${s.divider}` }}>
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ══════════════════════════════════════════════════════════════
   CONFIRM DIALOG
══════════════════════════════════════════════════════════════ */
export function ConfirmDialog({ open, message, onConfirm, onCancel, title = "Confirm Deletion" }) {
  const s = useThemeStyles();
  return (
    <AdminModal open={open} title={title} onClose={onCancel} maxWidth="max-w-sm"
      footer={<><CancelBtn onClick={onCancel} /><DangerBtn onClick={onConfirm}>Delete</DangerBtn></>}>
      <div className="flex gap-4 items-start">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(239,68,68,0.15)" }}>
          <FaExclamationTriangle className="text-red-400" />
        </div>
        <p className="text-sm leading-relaxed" style={{ color: s.isDark ? "#cbd5e1" : "#374151" }}>
          {message || "Are you sure you want to delete this record? This action cannot be undone."}
        </p>
      </div>
    </AdminModal>
  );
}

/* ══════════════════════════════════════════════════════════════
   PREMIUM DATA TABLE
══════════════════════════════════════════════════════════════ */
export function AdminTable({
  columns, rows, loading = false, emptyMsg = "No records found.",
  selectable = false, selected = [], onSelect,
  onSort, sortKey, sortDir,
}) {
  const s = useThemeStyles();
  const allSelected = rows.length > 0 && selected.length === rows.length;
  const toggleAll = () => onSelect?.(allSelected ? [] : rows.map((r) => r.id));

  if (loading) return <TableSkeleton rows={5} cols={columns.length} />;

  return (
    <div className="overflow-x-auto rounded-xl" style={{ border: `1px solid ${s.border}` }}>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr style={{ background: s.tableHead, borderBottom: `1px solid ${s.divider}` }}>
            {selectable && (
              <th className="px-4 py-3 w-10">
                <input type="checkbox" checked={allSelected} onChange={toggleAll}
                  className="w-4 h-4 rounded cursor-pointer accent-cyan-400" />
              </th>
            )}
            {columns.map((col) => (
              <th key={col.key || col.label}
                className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider whitespace-nowrap select-none"
                style={{ color: s.isDark ? "#e2e8f0" : s.label, cursor: col.sortable ? "pointer" : "default" }}
                onClick={() => col.sortable && onSort?.(col.key)}>
                <div className="flex items-center gap-1.5">
                  {col.label}
                  {col.sortable && (
                    <span style={{ color: sortKey === col.key ? "#06b6d4" : s.muted }}>
                      {sortKey === col.key ? (sortDir === "asc" ? <FaSortUp /> : <FaSortDown />) : <FaSort className="opacity-40" />}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-16 text-center">
                <EmptyState message={emptyMsg} />
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <motion.tr key={row.id || i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                style={{ borderBottom: `1px solid ${s.divider}` }}
                className="transition-colors group"
                onMouseEnter={(e) => e.currentTarget.style.background = s.rowHover}
                onMouseLeave={(e) => e.currentTarget.style.background = ""}>
                {selectable && (
                  <td className="px-4 py-3">
                    <input type="checkbox" checked={selected.includes(row.id)}
                      onChange={(e) => {
                        if (e.target.checked) onSelect?.([...selected, row.id]);
                        else onSelect?.(selected.filter((id) => id !== row.id));
                      }}
                      className="w-4 h-4 rounded cursor-pointer accent-cyan-400" />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.key || col.label} className="px-4 py-3 whitespace-nowrap"
                    style={{ color: s.isDark ? "#cbd5e1" : s.text }}>
                    {col.render ? col.render(row) : (row[col.key] ?? "—")}
                  </td>
                ))}
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ── Table skeleton ──────────────────────────────────────────── */
function TableSkeleton({ rows, cols }) {
  const s = useThemeStyles();
  return (
    <div className="overflow-x-auto rounded-xl" style={{ border: `1px solid ${s.border}` }}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: s.tableHead, borderBottom: `1px solid ${s.divider}` }}>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="px-4 py-3">
                <div className="h-3 w-20 rounded" style={{ background: s.skeleton }} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${s.divider}` }}>
              {Array.from({ length: cols }).map((_, j) => (
                <td key={j} className="px-4 py-4">
                  <ShimmerLine width={j === 0 ? "80%" : j % 2 === 0 ? "60%" : "40%"} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   PAGINATION
══════════════════════════════════════════════════════════════ */
export function Pagination({ page, total, perPage, onChange }) {
  const s       = useThemeStyles();
  const pages   = Math.ceil(total / perPage);
  if (pages <= 1) return null;

  const start = (page - 1) * perPage + 1;
  const end   = Math.min(page * perPage, total);

  const range = () => {
    const delta = 2, left = page - delta, right = page + delta + 1;
    const arr = [], result = [];
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || (i >= left && i < right)) arr.push(i);
    }
    arr.forEach((i, idx) => {
      if (idx > 0 && i - arr[idx - 1] > 1) result.push("...");
      result.push(i);
    });
    return result;
  };

  const btnStyle = (active) => ({
    minWidth: 32, height: 32, borderRadius: 8, fontSize: 13, fontWeight: 600,
    display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
    background: active ? "linear-gradient(135deg, #06b6d4, #3b82f6)" : s.card,
    color: active ? "#fff" : (s.isDark ? "#cbd5e1" : s.subtext),
    border: `1px solid ${active ? "transparent" : s.border}`,
    transition: "all 0.15s",
  });

  return (
    <div className="flex items-center justify-between flex-wrap gap-3 mt-4">
      <span className="text-xs font-medium" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>Showing {start}–{end} of {total}</span>
      <div className="flex items-center gap-1">
        <button style={btnStyle(false)} onClick={() => onChange(page - 1)} disabled={page === 1}
          className="disabled:opacity-40">
          <FaChevronLeft className="text-xs" />
        </button>
        {range().map((p, i) =>
          p === "..." ? (
            <span key={`dot-${i}`} className="px-1 text-xs" style={{ color: s.subtext }}>…</span>
          ) : (
            <button key={p} style={btnStyle(p === page)} onClick={() => onChange(p)}>{p}</button>
          )
        )}
        <button style={btnStyle(false)} onClick={() => onChange(page + 1)} disabled={page === pages}
          className="disabled:opacity-40">
          <FaChevronRight className="text-xs" />
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   TABLE TOOLBAR (search + filter bar + bulk actions)
══════════════════════════════════════════════════════════════ */
export function TableToolbar({ search, onSearch, actions, bulkCount, onBulkDelete, onExport, perPage, onPerPage, children }) {
  const s = useThemeStyles();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div className="flex items-center gap-3 flex-wrap flex-1 min-w-0">
        {/* Search */}
        <div className="relative min-w-[200px]">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none" style={{ color: s.subtext }} />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search…"
            className="w-full py-2 pr-3 rounded-xl text-sm transition-all"
            style={{
              paddingLeft: "2.25rem", background: s.input,
              border: `1px solid ${s.border}`,
              color: s.isDark ? "#f1f5f9" : s.text, outline: "none"
            }}
            onFocus={(e) => e.target.style.borderColor = "#06b6d4"}
            onBlur={(e)  => e.target.style.borderColor = s.border}
          />
        </div>
        {/* Per page */}
        {onPerPage && (
          <select value={perPage} onChange={(e) => onPerPage(Number(e.target.value))}
            className="py-2 px-3 rounded-xl text-sm"
            style={{ background: s.input, border: `1px solid ${s.border}`, color: s.text, outline: "none", colorScheme: "dark" }}>
            {[10, 25, 50].map((n) => <option key={n} value={n}>{n}/page</option>)}
          </select>
        )}
        {/* Bulk actions */}
        {bulkCount > 0 && (
          <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold"
            style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444" }}>
            <span>{bulkCount} selected</span>
            <button onClick={onBulkDelete} className="hover:text-red-300 transition-colors"><FaTrash className="text-xs" /></button>
          </motion.div>
        )}
        {children}
      </div>
      {/* Right actions */}
      <div className="flex items-center gap-2">
        {onExport && (
          <button onClick={onExport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105"
            style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.2)", color: "#06b6d4" }}>
            <FaDownload /> Export CSV
          </button>
        )}
        {actions}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   STATUS BADGE
══════════════════════════════════════════════════════════════ */
const STATUS_MAP = {
  Active:    { bg: "rgba(34,197,94,0.12)",  color: "#22c55e", border: "rgba(34,197,94,0.25)" },
  Published: { bg: "rgba(34,197,94,0.12)",  color: "#22c55e", border: "rgba(34,197,94,0.25)" },
  Confirmed: { bg: "rgba(34,197,94,0.12)",  color: "#22c55e", border: "rgba(34,197,94,0.25)" },
  Completed: { bg: "rgba(59,130,246,0.12)", color: "#60a5fa", border: "rgba(59,130,246,0.25)"},
  Read:      { bg: "rgba(100,116,139,0.12)",color: "#94a3b8", border: "rgba(100,116,139,0.25)"},
  Draft:     { bg: "rgba(249,115,22,0.12)", color: "#fb923c", border: "rgba(249,115,22,0.25)" },
  Pending:   { bg: "rgba(249,115,22,0.12)", color: "#fb923c", border: "rgba(249,115,22,0.25)" },
  Inactive:  { bg: "rgba(239,68,68,0.12)",  color: "#f87171", border: "rgba(239,68,68,0.25)" },
  Cancelled: { bg: "rgba(239,68,68,0.12)",  color: "#f87171", border: "rgba(239,68,68,0.25)" },
  Suspended: { bg: "rgba(239,68,68,0.12)",  color: "#f87171", border: "rgba(239,68,68,0.25)" },
  Unread:    { bg: "rgba(239,68,68,0.12)",  color: "#f87171", border: "rgba(239,68,68,0.25)" },
};
export function StatusBadge({ value, trueLabel, falseLabel }) {
  const label = typeof value === "boolean" ? (value ? trueLabel : falseLabel) : value;
  const style = STATUS_MAP[label] || { bg: "rgba(100,116,139,0.12)", color: "#94a3b8", border: "rgba(100,116,139,0.25)" };
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap"
      style={{ background: style.bg, color: style.color, border: `1px solid ${style.border}` }}>
      {label}
    </span>
  );
}

/* ══════════════════════════════════════════════════════════════
   PAGE HEADER
══════════════════════════════════════════════════════════════ */
export function AdminPageHeader({ title, subtitle, actionLabel, onAction, actionIcon }) {
  const s = useThemeStyles();
  return (
    <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
      <div>
        <h1 className="font-black text-2xl" style={{ color: s.isDark ? "#f8fafc" : s.text }}>{title}</h1>
        {subtitle && <p className="text-sm mt-0.5" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>{subtitle}</p>}
      </div>
      {actionLabel && (
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={onAction}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 4px 15px rgba(6,182,212,0.3)" }}>
          {actionIcon} {actionLabel}
        </motion.button>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   FORM PRIMITIVES
══════════════════════════════════════════════════════════════ */
export function FormField({ label, error, required, children }) {
  const s = useThemeStyles();
  return (
    <div>
      <label className="block text-xs font-bold mb-1.5" style={{ color: s.isDark ? "#cbd5e1" : s.label }}>
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}

export function useInputStyle() {
  const s = useThemeStyles();
  return {
    base: {
      width: "100%", background: s.input,
      border: `1px solid ${s.border}`, borderRadius: "0.75rem",
      padding: "0.65rem 0.9rem", fontSize: "0.875rem",
      color: s.text, outline: "none", colorScheme: "dark",
      transition: "border-color 0.18s, box-shadow 0.18s",
    },
    onFocus: (e) => { e.target.style.borderColor = "#06b6d4"; e.target.style.boxShadow = "0 0 0 3px rgba(6,182,212,0.12)"; },
    onBlur:  (e) => { e.target.style.borderColor = s.border;   e.target.style.boxShadow = "none"; },
  };
}

/* ══════════════════════════════════════════════════════════════
   BUTTONS
══════════════════════════════════════════════════════════════ */
export function CancelBtn({ onClick, children }) {
  const s = useThemeStyles();
  return (
    <button onClick={onClick}
      className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105"
      style={{ background: s.row, border: `1px solid ${s.border}`, color: s.text }}>
      {children || "Cancel"}
    </button>
  );
}
export function SaveBtn({ onClick, loading, children, color = "green" }) {
  const grad = color === "green"
    ? "linear-gradient(135deg, #22c55e, #16a34a)"
    : "linear-gradient(135deg, #06b6d4, #3b82f6)";
  const glow = color === "green" ? "rgba(34,197,94,0.3)" : "rgba(6,182,212,0.3)";
  return (
    <motion.button onClick={onClick} disabled={loading}
      whileHover={!loading ? { scale: 1.03 } : {}} whileTap={!loading ? { scale: 0.97 } : {}}
      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
      style={{ background: grad, boxShadow: `0 4px 12px ${glow}` }}>
      {loading && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
      {children || "Save"}
    </motion.button>
  );
}
export function DangerBtn({ onClick, children }) {
  return (
    <motion.button onClick={onClick} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
      className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
      style={{ background: "linear-gradient(135deg, #ef4444, #dc2626)", boxShadow: "0 4px 12px rgba(239,68,68,0.3)" }}>
      {children}
    </motion.button>
  );
}

/* ══════════════════════════════════════════════════════════════
   STAT CARD
══════════════════════════════════════════════════════════════ */
export function AdminStatCard({ label, value, icon, color, sub, trend }) {
  const s = useThemeStyles();
  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}
      className="rounded-2xl p-5"
      style={{ background: s.card, border: `1px solid ${s.border}`, boxShadow: s.shadow }}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg"
          style={{ background: `${color}18`, color }}>
          {icon}
        </div>
        {trend !== undefined && (
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ background: trend >= 0 ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)", color: trend >= 0 ? "#22c55e" : "#ef4444" }}>
            {trend >= 0 ? "+" : ""}{trend}%
          </span>
        )}
      </div>
      <p className="text-3xl font-black mb-0.5" style={{ color }}>{value}</p>
      <p className="text-sm font-semibold" style={{ color: s.isDark ? "#f1f5f9" : s.text }}>{label}</p>
      {sub && <p className="text-xs mt-0.5" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>{sub}</p>}
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════
   CARD / PANEL
══════════════════════════════════════════════════════════════ */
export function AdminCard({ children, className = "", title, subtitle, action, noPad }) {
  const s = useThemeStyles();
  return (
    <div className={`rounded-2xl ${noPad ? "" : "p-6"} ${className}`}
      style={{ background: s.card, border: `1px solid ${s.border}`, boxShadow: s.shadow }}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4 px-0">
          <div>
            {title    && <h3 className="font-bold text-base" style={{ color: s.isDark ? "#f1f5f9" : s.text }}>{title}</h3>}
            {subtitle && <p className="text-xs mt-0.5" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   EMPTY STATE
══════════════════════════════════════════════════════════════ */
export function EmptyState({ message, icon = "📭", action }) {
  const s = useThemeStyles();
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4 opacity-40">{icon}</div>
      <p className="font-semibold text-base mb-1" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>{message}</p>
      <p className="text-xs" style={{ color: s.isDark ? "#64748b" : s.muted }}>No data to display yet.</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   SHIMMER SKELETON
══════════════════════════════════════════════════════════════ */
export function ShimmerLine({ width = "100%", height = 14, mb = 0 }) {
  const s = useThemeStyles();
  return (
    <div className="overflow-hidden rounded-md" style={{ width, height, background: s.skeleton, marginBottom: mb }}>
      <motion.div className="h-full w-1/2" style={{ background: s.skeletonShimmer }}
        animate={{ x: ["-100%", "300%"] }} transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }} />
    </div>
  );
}
export function CardSkeleton() {
  const s = useThemeStyles();
  return (
    <div className="rounded-2xl p-5" style={{ background: s.card, border: `1px solid ${s.border}` }}>
      <div className="flex items-center justify-between mb-4">
        <div className="w-11 h-11 rounded-xl" style={{ background: s.skeleton }} />
        <ShimmerLine width={50} />
      </div>
      <ShimmerLine width="60%" height={28} mb={6} />
      <ShimmerLine width="80%" height={12} mb={4} />
      <ShimmerLine width="50%" height={10} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   ACTION ROW BUTTONS
══════════════════════════════════════════════════════════════ */
export function ActionBtns({ onEdit, onDelete }) {
  return (
    <div className="flex gap-1.5">
      {onEdit && (
        <button onClick={onEdit}
          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
          style={{ background: "rgba(6,182,212,0.1)", color: "#06b6d4", border: "1px solid rgba(6,182,212,0.2)" }}>
          <span className="text-xs">✏️</span>
        </button>
      )}
      {onDelete && (
        <button onClick={onDelete}
          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
          style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
          <span className="text-xs">🗑</span>
        </button>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   TABS
══════════════════════════════════════════════════════════════ */
export function AdminTabs({ tabs, active, onChange }) {
  const s = useThemeStyles();
  return (
    <div className="flex gap-1 p-1 rounded-xl" style={{ background: s.input, border: `1px solid ${s.border}` }}>
      {tabs.map((tab) => (
        <button key={tab.key} onClick={() => onChange(tab.key)}
          className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
          style={{
            background: active === tab.key ? "linear-gradient(135deg, #06b6d4, #3b82f6)" : "transparent",
            color: active === tab.key ? "#fff" : (s.isDark ? "#cbd5e1" : s.subtext),
            boxShadow: active === tab.key ? "0 2px 8px rgba(6,182,212,0.3)" : "none",
          }}>
          {tab.icon && <span className="mr-1.5">{tab.icon}</span>}
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   TOGGLE SWITCH
══════════════════════════════════════════════════════════════ */
export function Toggle({ checked, onChange }) {
  const s = useThemeStyles();
  return (
    <button onClick={() => onChange(!checked)}
      className="relative w-10 h-5 rounded-full transition-all duration-200"
      style={{ background: checked ? "#06b6d4" : (s.isDark ? "#1e293b" : "#cbd5e1") }}>
      <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200"
        style={{ left: checked ? "calc(100% - 18px)" : "2px" }} />
    </button>
  );
}

/* ══════════════════════════════════════════════════════════════
   AVATAR
══════════════════════════════════════════════════════════════ */
export function Avatar({ src, name, size = 36, color = "#06b6d4" }) {
  const [err, setErr] = useState(false);
  if (!err && src) {
    return <img src={src} alt={name} onError={() => setErr(true)}
      className="rounded-full object-cover flex-shrink-0"
      style={{ width: size, height: size }} />;
  }
  const initials = name ? name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() : "?";
  return (
    <div className="rounded-full flex items-center justify-center font-bold text-white flex-shrink-0"
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${color}, ${color}99)`, fontSize: size * 0.35 }}>
      {initials}
    </div>
  );
}
