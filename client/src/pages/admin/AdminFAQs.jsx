import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, ActionBtns,
  StatusBadge, AdminCard } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { faqsDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";
import { truncate } from "../../utils/adminHelpers";

const EMPTY = { question:"", answer:"", category:"General", order:99, status:"Active" };
const CATS  = ["General","AI","Security","Reports","Billing","Telemedicine","Account","Privacy"];

function FAQForm({ form, setForm, style }) {
  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="space-y-4">
      <FormField label="Question" required><input value={form.question} onChange={f("question")} placeholder="Frequently asked question…" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Answer" required><textarea value={form.answer} onChange={f("answer")} rows={4} placeholder="Detailed answer…" style={{...fi.base,resize:"none"}} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Category"><select value={form.category} onChange={f("category")} style={{...fi.base,colorScheme:"dark"}}>{CATS.map(c=><option key={c}>{c}</option>)}</select></FormField>
        <FormField label="Order"><input type="number" value={form.order} onChange={f("order")} min={1} style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
        <FormField label="Status"><select value={form.status} onChange={f("status")} style={{...fi.base,colorScheme:"dark"}}><option>Active</option><option>Inactive</option></select></FormField>
      </div>
    </div>
  );
}

function AdminFAQs() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const c  = useCRUD(faqsDB, { searchKeys: ["question","answer","category"], defaultForm: EMPTY, entityName: "FAQ" });

  const columns = [
    { label:"#",         key:"order",    sortable:true },
    { label:"Question",  render: r => <span className="font-semibold text-xs" style={{color:s.text}}>{truncate(r.question,60)}</span> },
    { label:"Category",  render: r => <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{background:"rgba(6,182,212,0.12)",color:"#06b6d4"}}>{r.category}</span> },
    { label:"Status",    render: r => <StatusBadge value={r.status} /> },
    { label:"Actions",   render: r => <ActionBtns onEdit={()=>c.openEdit(r)} onDelete={()=>c.confirmDelete(r.id)} /> },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="FAQ Manager" subtitle={`${c.total} FAQs`} actionLabel="Add FAQ" actionIcon={<FaPlus/>} onAction={c.openAdd} />
        <AdminCard noPad>
          <div className="p-5">
            <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
              bulkCount={c.selected.length} onBulkDelete={c.handleBulkDelete} onExport={()=>c.handleExport("faqs")} />
            <AdminTable columns={columns} rows={c.rows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected}
              sortKey={c.sort.key} sortDir={c.sort.dir} onSort={c.handleSort} />
            <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
          </div>
        </AdminCard>
      </motion.div>
      <AdminModal open={c.modal.open} title={c.editId?"Edit FAQ":"Add FAQ"} onClose={c.closeModal}
        footer={<><CancelBtn onClick={c.closeModal}/><SaveBtn onClick={()=>c.handleSave(f=>!f.question.trim()?"Question required":null)} color="blue">{c.editId?"Update":"Add"}</SaveBtn></>}>
        <FAQForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={()=>c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminFAQs;
