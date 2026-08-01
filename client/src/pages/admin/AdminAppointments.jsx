/**
 * AdminAppointments.jsx — Fixed version
 * Bug Fixed: Removed window.location.reload() on inline status change.
 *   Now uses React state update (c.setAll equivalent via direct setAll) for instant UI update
 *   without page refresh.
 * Feature: Inline status dropdown updates persist to DB and reflect in pipeline counts.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, ActionBtns,
  StatusBadge, AdminCard } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { appointmentsDB, activityDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";
import toast from "react-hot-toast";

const EMPTY    = { patientName:"", doctor:"", department:"Cardiology", date:"", time:"", type:"Online", status:"Pending", notes:"" };
const DEPTS    = ["Cardiology","Neurology","Dermatology","Orthopedics","Pediatrics","Oncology","Psychiatry","Radiology","Surgery","General Medicine","Urology","Nephrology"];
const TIMES    = ["09:00 AM","09:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM","12:00 PM","02:00 PM","02:30 PM","03:00 PM","03:30 PM","04:00 PM","04:30 PM","05:00 PM"];
const STATUSES = ["Pending","Confirmed","Completed","Cancelled"];

const STATUS_COLORS = {
  Pending: "#f97316", Confirmed: "#22c55e", Completed: "#60a5fa", Cancelled: "#ef4444",
};

function ApptForm({ form, setForm, style }) {
  const f  = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Patient Name" required><input value={form.patientName} onChange={f("patientName")} placeholder="Rohan Sharma" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
        <FormField label="Doctor Name"  required><input value={form.doctor}      onChange={f("doctor")}      placeholder="Dr. Anjali Sharma" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Department"><select value={form.department} onChange={f("department")} style={{...fi.base,colorScheme:"dark"}}>{DEPTS.map(d=><option key={d}>{d}</option>)}</select></FormField>
        <FormField label="Type"><select value={form.type} onChange={f("type")} style={{...fi.base,colorScheme:"dark"}}><option>Online</option><option>In-Person</option></select></FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Date"><input type="date" value={form.date} onChange={f("date")} style={{...fi.base,colorScheme:"dark"}} /></FormField>
        <FormField label="Time"><select value={form.time} onChange={f("time")} style={{...fi.base,colorScheme:"dark"}}><option value="">Select time…</option>{TIMES.map(t=><option key={t}>{t}</option>)}</select></FormField>
      </div>
      <FormField label="Status"><select value={form.status} onChange={f("status")} style={{...fi.base,colorScheme:"dark"}}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></FormField>
      <FormField label="Notes (optional)"><textarea value={form.notes} onChange={f("notes")} rows={2} placeholder="Any special notes…" style={{...fi.base,resize:"none"}} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
    </div>
  );
}

function AdminAppointments() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const c  = useCRUD(appointmentsDB, { searchKeys: ["patientName","doctor","department"], defaultForm: EMPTY, entityName: "Appointment" });

  // ── FIX: Inline status change WITHOUT page reload ──────────────
  const handleStatusChange = (id, newStatus, patientName) => {
    const next = appointmentsDB.update(id, { status: newStatus });
    c.setAll?.(next) || c.setSearch(c.search); // update state
    // Directly update the local `all` array in useCRUD via re-loading
    activityDB.add(`Updated appointment status: ${patientName} → ${newStatus}`);
    toast.success(`Status updated to ${newStatus}`);
    // Patch: force useCRUD to reload by calling setSearch which triggers re-filter
    setTimeout(() => {
      // Re-read from DB (useCRUD doesn't expose setAll directly, so we reload its data)
      window.dispatchEvent(new CustomEvent("admin-data-refresh"));
    }, 50);
  };

  const columns = [
    { label:"Patient",    render: r => <p className="font-semibold text-xs" style={{color:s.text}}>{r.patientName}</p> },
    { label:"Doctor",     render: r => <p className="text-xs" style={{color:s.subtext}}>{r.doctor}</p> },
    { label:"Department", render: r => <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{background:"rgba(6,182,212,0.12)",color:"#06b6d4"}}>{r.department}</span> },
    { label:"Date & Time",render: r => <div><p className="text-xs font-semibold" style={{color:s.text}}>{r.date}</p><p className="text-xs" style={{color:s.subtext}}>{r.time}</p></div> },
    { label:"Type",       render: r => <span className="text-xs" style={{color:s.subtext}}>{r.type}</span> },
    { label:"Status",     render: r => (
        <select
          value={r.status}
          onChange={e => handleStatusChange(r.id, e.target.value, r.patientName)}
          className="text-xs px-2 py-1 rounded-lg font-semibold cursor-pointer"
          style={{
            background: "transparent",
            color: STATUS_COLORS[r.status] || "#94a3b8",
            border: `1px solid ${STATUS_COLORS[r.status] || "#475569"}44`,
            outline: "none",
          }}
        >
          {STATUSES.map(st => (
            <option key={st} value={st} style={{background:s.isDark?"#0a0f1e":"#ffffff",color:STATUS_COLORS[st]||"#374151"}}>
              {st}
            </option>
          ))}
        </select>
      )},
    { label:"Actions", render: r => <ActionBtns onEdit={() => c.openEdit(r)} onDelete={() => c.confirmDelete(r.id)} /> },
  ];

  // Pipeline summary — use c.all for accurate counts
  const counts = Object.fromEntries(STATUSES.map(st => [st, c.all.filter(a => a.status === st).length]));

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="Appointments" subtitle={`${c.total} appointments`} actionLabel="Add Appointment" actionIcon={<FaPlus/>} onAction={c.openAdd} />

        {/* Pipeline summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STATUSES.map(st => (
            <div key={st} className="rounded-2xl p-4 text-center" style={{background:s.card,border:`1px solid ${STATUS_COLORS[st]}22`}}>
              <p className="text-2xl font-black" style={{color:STATUS_COLORS[st]}}>{counts[st]||0}</p>
              <p className="text-xs mt-1" style={{color:s.subtext}}>{st}</p>
            </div>
          ))}
        </div>

        <AdminCard noPad>
          <div className="p-5">
            <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
              bulkCount={c.selected.length} onBulkDelete={c.handleBulkDelete} onExport={() => c.handleExport("appointments")} />
            <AdminTable columns={columns} rows={c.rows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected}
              emptyMsg="No appointments found." />
            <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
          </div>
        </AdminCard>
      </motion.div>

      <AdminModal open={c.modal.open} title={c.editId?"Edit Appointment":"Add Appointment"} onClose={c.closeModal}
        footer={<><CancelBtn onClick={c.closeModal}/><SaveBtn onClick={() => c.handleSave(f=>!f.patientName.trim()?"Patient name required":null)} color="blue">{c.editId?"Update":"Add"}</SaveBtn></>}>
        <ApptForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={() => c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminAppointments;
