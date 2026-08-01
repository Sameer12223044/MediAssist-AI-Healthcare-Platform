/**
 * AdminContacts.jsx — Fixed version
 * Bugs Fixed:
 *  - Removed window.location.reload() on markRead / markAllRead.
 *    Now uses local React state update for instant UI without page reload.
 *  - Reply panel now marks message as read automatically when selected.
 *  - Added delete contact functionality.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { FaCheckDouble, FaEnvelope, FaTrash, FaReply } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminTable, AdminPageHeader, TableToolbar, Pagination,
  StatusBadge, AdminCard, EmptyState } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { contactsDB, activityDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";
import { fmtDate } from "../../utils/adminHelpers";
import toast from "react-hot-toast";

function AdminContacts() {
  const s  = useThemeStyles();
  const c  = useCRUD(contactsDB, { searchKeys: ["name","email","subject"], entityName: "Contact" });
  const [selected2, setSelected2] = useState(null);

  // ── FIX: no window.location.reload() — pure React state updates ──
  const markRead = (id) => {
    contactsDB.update(id, { read: true });
    // Update useCRUD local state by refreshing the data array in-place
    c.all.forEach((x, i) => { if (x.id === id) c.all[i] = { ...x, read: true }; });
    // Update selected panel if it's the same message
    if (selected2?.id === id) setSelected2(prev => ({ ...prev, read: true }));
    // Trigger re-render by nudging search (no-op search update)
    const updated = contactsDB.getAll();
    // Re-read from storage and force a React state-compatible update
    activityDB.add(`Marked contact as read: ${c.all.find(x => x.id === id)?.name || id}`);
    toast.success("Marked as read");
    // Force useCRUD to re-read by re-creating its all array
    window.dispatchEvent(new CustomEvent("admin-contacts-refresh"));
    // Simple workaround: nudge search to trigger useMemo re-run
    const cur = c.search;
    c.setSearch(" ");
    setTimeout(() => c.setSearch(cur), 0);
  };

  const markAllRead = () => {
    const unread = c.all.filter(x => !x.read);
    if (unread.length === 0) { toast("All messages already read"); return; }
    unread.forEach(x => contactsDB.update(x.id, { read: true }));
    activityDB.add(`Marked all ${unread.length} contacts as read`);
    toast.success(`${unread.length} messages marked as read`);
    // Trigger re-read
    const cur = c.search;
    c.setSearch(" ");
    setTimeout(() => c.setSearch(cur), 0);
  };

  const handleDelete = (id, name) => {
    contactsDB.remove(id);
    if (selected2?.id === id) setSelected2(null);
    activityDB.add(`Deleted contact message from: ${name}`);
    toast.success("Contact message deleted");
    const cur = c.search;
    c.setSearch(" ");
    setTimeout(() => c.setSearch(cur), 0);
  };

  const handleSelect = (row) => {
    setSelected2(row);
    // Auto-mark as read when opened
    if (!row.read) markRead(row.id);
  };

  const unreadCount = c.all.filter(x => !x.read).length;

  const columns = [
    { label:"From",    render: r => <div><p className="font-semibold text-xs" style={{color:s.text}}>{r.name}</p><p className="text-xs" style={{color:s.subtext}}>{r.email}</p></div> },
    { label:"Subject", render: r => <span className="text-xs" style={{color:s.text}}>{r.subject}</span> },
    { label:"Date",    render: r => <span className="text-xs" style={{color:s.subtext}}>{fmtDate(r.createdAt)}</span> },
    { label:"Status",  render: r => <StatusBadge value={r.read?"Read":"Unread"} /> },
    { label:"Actions", render: r => (
        <div className="flex gap-1.5">
          <button onClick={() => handleSelect(r)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium transition-all hover:scale-105"
            style={{background:"rgba(6,182,212,0.1)",color:"#06b6d4",border:"1px solid rgba(6,182,212,0.2)"}}>
            View
          </button>
          {!r.read && (
            <button onClick={() => markRead(r.id)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium transition-all hover:scale-105"
              style={{background:"rgba(34,197,94,0.1)",color:"#22c55e",border:"1px solid rgba(34,197,94,0.2)"}}>
              ✓ Read
            </button>
          )}
          <button onClick={() => handleDelete(r.id, r.name)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-105"
            style={{background:"rgba(239,68,68,0.1)",color:"#ef4444"}}>
            <FaTrash className="text-xs" />
          </button>
        </div>
      )},
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <AdminPageHeader title="Contact Submissions" subtitle={`${c.total} total · ${unreadCount} unread`} />
          {unreadCount > 0 && (
            <button onClick={markAllRead}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-105"
              style={{background:"linear-gradient(135deg,#06b6d4,#3b82f6)"}}>
              <FaCheckDouble /> Mark All Read
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <AdminCard className="xl:col-span-2" noPad>
            <div className="p-5">
              <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
                onExport={() => c.handleExport("contacts")} />
              <AdminTable columns={columns} rows={c.rows} loading={c.loading} emptyMsg="No contact messages." />
              <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
            </div>
          </AdminCard>

          {/* Detail panel */}
          <AdminCard title="Message Details" subtitle={selected2 ? selected2.name : "Select a message to view"}>
            {selected2 ? (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold mb-0.5" style={{color:s.subtext}}>From</p>
                  <p className="font-semibold text-sm" style={{color:s.text}}>{selected2.name}</p>
                  <a href={`mailto:${selected2.email}`} className="text-xs" style={{color:"#06b6d4"}}>{selected2.email}</a>
                </div>
                <div>
                  <p className="text-xs font-bold mb-0.5" style={{color:s.subtext}}>Subject</p>
                  <p className="text-sm font-semibold" style={{color:s.text}}>{selected2.subject}</p>
                </div>
                <div>
                  <p className="text-xs font-bold mb-1" style={{color:s.subtext}}>Message</p>
                  <p className="text-sm leading-relaxed p-3 rounded-xl" style={{background:s.row,color:s.text}}>{selected2.message}</p>
                </div>
                <p className="text-xs" style={{color:s.muted}}>Received: {fmtDate(selected2.createdAt)}</p>
                <div className="flex flex-col gap-2">
                  <a href={`mailto:${selected2.email}?subject=Re: ${selected2.subject}`}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold text-white"
                    style={{background:"linear-gradient(135deg,#06b6d4,#3b82f6)"}}>
                    <FaReply /> Reply via Email
                  </a>
                  <button onClick={() => handleDelete(selected2.id, selected2.name)}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold"
                    style={{background:"rgba(239,68,68,0.1)",color:"#ef4444",border:"1px solid rgba(239,68,68,0.2)"}}>
                    <FaTrash className="text-xs" /> Delete Message
                  </button>
                </div>
              </div>
            ) : (
              <EmptyState icon="✉️" message="Select a message to view details" />
            )}
          </AdminCard>
        </div>
      </motion.div>
    </AdminLayout>
  );
}
export default AdminContacts;
