import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, ActionBtns,
  StatusBadge, AdminCard } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { hospitalsDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";

const EMPTY = { name:"", city:"", type:"Private", phone:"", beds:"", rating:"", status:"Active", image:"" };
const TYPES  = ["Government","Private","Trust","Charitable","Military"];
const CITIES = ["New Delhi","Mumbai","Bengaluru","Hyderabad","Chennai","Kolkata","Pune","Ahmedabad","Gurugram","Noida","Jaipur","Lucknow"];

function HospitalForm({ form, setForm, style }) {
  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2"><FormField label="Hospital Name" required><input value={form.name} onChange={f("name")} placeholder="AIIMS New Delhi" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField></div>
      <FormField label="City"><select value={form.city} onChange={f("city")} style={{...fi.base,colorScheme:"dark"}}><option value="">Select…</option>{CITIES.map(c=><option key={c}>{c}</option>)}</select></FormField>
      <FormField label="Type"><select value={form.type} onChange={f("type")} style={{...fi.base,colorScheme:"dark"}}>{TYPES.map(t=><option key={t}>{t}</option>)}</select></FormField>
      <FormField label="Phone"><input value={form.phone} onChange={f("phone")} placeholder="+91 11 0000 0000" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Total Beds"><input type="number" value={form.beds} onChange={f("beds")} placeholder="500" min={1} style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Rating (1-5)"><input type="number" value={form.rating} onChange={f("rating")} placeholder="4.8" min={1} max={5} step={0.1} style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Status"><select value={form.status} onChange={f("status")} style={{...fi.base,colorScheme:"dark"}}><option>Active</option><option>Inactive</option></select></FormField>
      <div className="col-span-2"><FormField label="Image URL (optional)"><input value={form.image} onChange={f("image")} placeholder="https://images.unsplash.com/…" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField></div>
    </div>
  );
}

function AdminHospitals() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const c  = useCRUD(hospitalsDB, { searchKeys: ["name","city","type"], defaultForm: EMPTY, entityName: "Hospital" });

  const validate = (f) => { if (!f.name.trim()) return "Hospital name is required"; return null; };

  const columns = [
    { label: "Hospital", render: r => (
        <div className="flex items-center gap-2.5">
          <img src={r.image || "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=60&q=70"} alt={r.name} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
          <p className="font-semibold text-xs" style={{color:s.text}}>{r.name}</p>
        </div>
      )},
    { label: "City",   key: "city",   sortable: true },
    { label: "Type",   key: "type",   sortable: true },
    { label: "Beds",   render: r => <span className="text-xs">{r.beds?.toLocaleString("en-IN") || "—"}</span> },
    { label: "Rating", render: r => <span className="text-xs">⭐ {r.rating}</span> },
    { label: "Status", render: r => <StatusBadge value={r.status} /> },
    { label: "Actions",render: r => <ActionBtns onEdit={() => c.openEdit(r)} onDelete={() => c.confirmDelete(r.id)} /> },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="Manage Hospitals" subtitle={`${c.total} hospitals`} actionLabel="Add Hospital" actionIcon={<FaPlus />} onAction={c.openAdd} />
        <AdminCard noPad>
          <div className="p-5">
            <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
              bulkCount={c.selected.length} onBulkDelete={c.handleBulkDelete} onExport={() => c.handleExport("hospitals")} />
            <AdminTable columns={columns} rows={c.rows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected}
              sortKey={c.sort.key} sortDir={c.sort.dir} onSort={c.handleSort} />
            <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
          </div>
        </AdminCard>
      </motion.div>
      <AdminModal open={c.modal.open} title={c.editId?"Edit Hospital":"Add Hospital"} onClose={c.closeModal} maxWidth="max-w-2xl"
        footer={<><CancelBtn onClick={c.closeModal}/><SaveBtn onClick={()=>c.handleSave(validate)} color="blue">{c.editId?"Update":"Add"}</SaveBtn></>}>
        <HospitalForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={()=>c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminHospitals;
