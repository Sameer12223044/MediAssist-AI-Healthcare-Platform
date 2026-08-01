import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, ActionBtns,
  Avatar, StatusBadge, AdminCard } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { testimonialsDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";
import { truncate } from "../../utils/adminHelpers";

const EMPTY = { name:"", role:"", rating:5, text:"", avatar:"", status:"Pending" };

function TestimonialForm({ form, setForm, style }) {
  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Name" required><input value={form.name} onChange={f("name")} placeholder="Priya Sharma" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
        <FormField label="Role / Designation"><input value={form.role} onChange={f("role")} placeholder="Healthcare Admin" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Rating (1–5)">
          <select value={form.rating} onChange={e=>setForm(p=>({...p,rating:Number(e.target.value)}))} style={{...fi.base,colorScheme:"dark"}}>
            {[5,4,3,2,1].map(n=><option key={n} value={n}>{n} Stars</option>)}
          </select>
        </FormField>
        <FormField label="Status"><select value={form.status} onChange={f("status")} style={{...fi.base,colorScheme:"dark"}}><option>Published</option><option>Pending</option></select></FormField>
      </div>
      <FormField label="Review Text" required><textarea value={form.text} onChange={f("text")} rows={4} placeholder="What they said…" style={{...fi.base,resize:"none"}} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Avatar URL (optional)"><input value={form.avatar} onChange={f("avatar")} placeholder="https://i.pravatar.cc/80" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
    </div>
  );
}

function AdminTestimonials() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const c  = useCRUD(testimonialsDB, { searchKeys: ["name","role","text"], defaultForm: EMPTY, entityName: "Testimonial" });

  const columns = [
    { label:"Person", render: r => <div className="flex items-center gap-2.5"><Avatar src={r.avatar} name={r.name} size={32} /><div><p className="font-semibold text-xs" style={{color:s.text}}>{r.name}</p><p className="text-xs" style={{color:s.subtext}}>{r.role}</p></div></div> },
    { label:"Rating", render: r => <span className="text-amber-400 text-xs">{"⭐".repeat(r.rating)}</span> },
    { label:"Review", render: r => <span className="text-xs" style={{color:s.subtext}}>{truncate(r.text,60)}</span> },
    { label:"Status", render: r => <StatusBadge value={r.status} /> },
    { label:"Actions",render: r => <ActionBtns onEdit={()=>c.openEdit(r)} onDelete={()=>c.confirmDelete(r.id)} /> },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="Testimonials" subtitle={`${c.total} reviews`} actionLabel="Add Testimonial" actionIcon={<FaPlus/>} onAction={c.openAdd} />
        <AdminCard noPad>
          <div className="p-5">
            <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
              bulkCount={c.selected.length} onBulkDelete={c.handleBulkDelete} onExport={()=>c.handleExport("testimonials")} />
            <AdminTable columns={columns} rows={c.rows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected} />
            <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
          </div>
        </AdminCard>
      </motion.div>
      <AdminModal open={c.modal.open} title={c.editId?"Edit Testimonial":"Add Testimonial"} onClose={c.closeModal}
        footer={<><CancelBtn onClick={c.closeModal}/><SaveBtn onClick={()=>c.handleSave(f=>!f.name.trim()||!f.text.trim()?"Name and review required":null)} color="blue">{c.editId?"Update":"Add"}</SaveBtn></>}>
        <TestimonialForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={()=>c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminTestimonials;
