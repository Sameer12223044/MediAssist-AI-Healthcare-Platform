import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, ActionBtns,
  StatusBadge, AdminCard } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { servicesDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";
import { truncate } from "../../utils/adminHelpers";

const EMPTY = { name:"", description:"", icon:"🏥", color:"#06b6d4", status:"Active", usageCount:0 };
const ICONS  = ["🤖","👨‍⚕️","💊","📋","🚨","🧪","🩺","💉","🧬","🏥","📱","❤️","🧠","👁️","🦷"];

function ServiceForm({ form, setForm, style }) {
  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="space-y-4">
      <FormField label="Service Name" required><input value={form.name} onChange={f("name")} placeholder="AI Symptom Checker" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Description"><textarea value={form.description} onChange={f("description")} rows={3} placeholder="What does this service do?" style={{...fi.base,resize:"none"}} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Icon">
          <select value={form.icon} onChange={f("icon")} style={{...fi.base,colorScheme:"dark"}}>
            {ICONS.map(i=><option key={i} value={i}>{i}</option>)}
          </select>
        </FormField>
        <FormField label="Color"><input type="color" value={form.color} onChange={f("color")} className="h-10 w-full rounded-xl cursor-pointer" style={{...fi.base,padding:"4px"}} /></FormField>
        <FormField label="Status"><select value={form.status} onChange={f("status")} style={{...fi.base,colorScheme:"dark"}}><option>Active</option><option>Draft</option><option>Inactive</option></select></FormField>
      </div>
    </div>
  );
}

function AdminServices() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const c  = useCRUD(servicesDB, { searchKeys: ["name","description"], defaultForm: EMPTY, entityName: "Service" });

  const columns = [
    { label:"Service", render: r => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{background:`${r.color}18`}}>{r.icon}</div>
          <div><p className="font-semibold text-xs" style={{color:s.text}}>{r.name}</p><p className="text-xs" style={{color:s.subtext}}>{truncate(r.description,45)}</p></div>
        </div>
      )},
    { label:"Usage",  render: r => <span className="text-xs font-semibold" style={{color:"#06b6d4"}}>{(r.usageCount||0).toLocaleString()}</span> },
    { label:"Status", render: r => <StatusBadge value={r.status} /> },
    { label:"Actions",render: r => <ActionBtns onEdit={()=>c.openEdit(r)} onDelete={()=>c.confirmDelete(r.id)} /> },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="Medical Services" subtitle={`${c.total} services`} actionLabel="Add Service" actionIcon={<FaPlus/>} onAction={c.openAdd} />
        <AdminCard noPad>
          <div className="p-5">
            <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
              bulkCount={c.selected.length} onBulkDelete={c.handleBulkDelete} onExport={()=>c.handleExport("services")} />
            <AdminTable columns={columns} rows={c.rows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected} />
            <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
          </div>
        </AdminCard>
      </motion.div>
      <AdminModal open={c.modal.open} title={c.editId?"Edit Service":"Add Service"} onClose={c.closeModal}
        footer={<><CancelBtn onClick={c.closeModal}/><SaveBtn onClick={()=>c.handleSave(f=>!f.name.trim()?"Service name required":null)} color="blue">{c.editId?"Update":"Add"}</SaveBtn></>}>
        <ServiceForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={()=>c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminServices;
