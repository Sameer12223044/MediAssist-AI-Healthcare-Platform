import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, DangerBtn,
  ActionBtns, Avatar, StatusBadge, AdminCard } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { doctorsDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";

const EMPTY = { name:"", specialty:"", hospital:"", city:"", phone:"", experience:"", consultFee:"", rating:"", available:true, status:"Active", photo:"" };
const SPECS  = ["Cardiology","Neurology","Dermatology","Orthopedics","Pediatrics","Oncology","Psychiatry","Radiology","Surgery","ENT","Ophthalmology","Gynecology","Urology","Nephrology","Gastroenterology"];
const CITIES = ["New Delhi","Mumbai","Bengaluru","Hyderabad","Chennai","Kolkata","Pune","Ahmedabad","Gurugram","Noida"];

function DoctorForm({ form, setForm, style }) {
  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2"><FormField label="Full Name" required><input value={form.name} onChange={f("name")} placeholder="Dr. Anjali Sharma" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField></div>
      <FormField label="Specialty"><select value={form.specialty} onChange={f("specialty")} style={{ ...fi.base, colorScheme: "dark" }}><option value="">Select…</option>{SPECS.map(s => <option key={s}>{s}</option>)}</select></FormField>
      <FormField label="City"><select value={form.city} onChange={f("city")} style={{ ...fi.base, colorScheme: "dark" }}><option value="">Select…</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select></FormField>
      <FormField label="Hospital"><input value={form.hospital} onChange={f("hospital")} placeholder="AIIMS New Delhi" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Phone"><input value={form.phone} onChange={f("phone")} placeholder="+91 98100 00000" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Experience (yrs)"><input type="number" value={form.experience} onChange={f("experience")} placeholder="10" min={0} max={50} style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Consult Fee (₹)"><input type="number" value={form.consultFee} onChange={f("consultFee")} placeholder="800" min={0} style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Rating (1-5)"><input type="number" value={form.rating} onChange={f("rating")} placeholder="4.8" min={1} max={5} step={0.1} style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Status"><select value={form.status} onChange={f("status")} style={{ ...fi.base, colorScheme: "dark" }}><option>Active</option><option>Inactive</option></select></FormField>
      <div className="col-span-2"><FormField label="Photo URL (optional)"><input value={form.photo} onChange={f("photo")} placeholder="https://i.pravatar.cc/150" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField></div>
    </div>
  );
}

function AdminDoctors() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const c  = useCRUD(doctorsDB, { searchKeys: ["name","specialty","city","hospital"], defaultForm: EMPTY, entityName: "Doctor" });

  const validate = (f) => { if (!f.name.trim()) return "Doctor name is required"; if (!f.specialty) return "Please select a specialty"; return null; };

  const columns = [
    { label: "Doctor", render: r => <div className="flex items-center gap-2.5"><Avatar src={r.photo} name={r.name} size={32} color="#8b5cf6" /><div><p className="font-semibold text-xs" style={{color:s.text}}>{r.name}</p><p className="text-xs" style={{color:s.subtext}}>{r.specialty}</p></div></div> },
    { label: "Hospital", key: "hospital", sortable: true },
    { label: "City",    key: "city",     sortable: true },
    { label: "Exp",     render: r => <span style={{color:s.subtext}} className="text-xs">{r.experience}y</span> },
    { label: "Fee",     render: r => <span className="text-xs font-semibold" style={{color:"#06b6d4"}}>₹{r.consultFee}</span> },
    { label: "Rating",  render: r => <span className="text-xs">⭐ {r.rating}</span> },
    { label: "Status",  render: r => <StatusBadge value={r.status} /> },
    { label: "Actions", render: r => <ActionBtns onEdit={() => c.openEdit(r)} onDelete={() => c.confirmDelete(r.id)} /> },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="Manage Doctors" subtitle={`${c.total} doctors`} actionLabel="Add Doctor" actionIcon={<FaPlus />} onAction={c.openAdd} />
        <AdminCard noPad>
          <div className="p-5">
            <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
              bulkCount={c.selected.length} onBulkDelete={c.handleBulkDelete} onExport={() => c.handleExport("doctors")} />
            <AdminTable columns={columns} rows={c.rows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected}
              sortKey={c.sort.key} sortDir={c.sort.dir} onSort={c.handleSort} emptyMsg="No doctors found." />
            <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
          </div>
        </AdminCard>
      </motion.div>

      <AdminModal open={c.modal.open} title={c.editId ? "Edit Doctor" : "Add Doctor"} onClose={c.closeModal} maxWidth="max-w-2xl"
        footer={<><CancelBtn onClick={c.closeModal} /><SaveBtn onClick={() => c.handleSave(validate)} color="blue">{c.editId?"Update":"Add Doctor"}</SaveBtn></>}>
        <DoctorForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={() => c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminDoctors;
