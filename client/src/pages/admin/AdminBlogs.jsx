import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, ActionBtns,
  StatusBadge, AdminCard, Toggle } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { blogsDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";
import { fmtDate, truncate } from "../../utils/adminHelpers";

const EMPTY   = { title:"", author:"", category:"General", status:"Draft", content:"", image:"", publishedAt:"" };
const CATS    = ["General","AI & Tech","Cardiology","Nutrition","Diabetes","Mental Health","Telemedicine","Pediatrics","Orthopedics","Dermatology"];

function BlogForm({ form, setForm, style }) {
  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="space-y-4">
      <FormField label="Title" required><input value={form.title} onChange={f("title")} placeholder="Article title…" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Author"><input value={form.author} onChange={f("author")} placeholder="Dr. Anjali Sharma" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
        <FormField label="Category"><select value={form.category} onChange={f("category")} style={{...fi.base,colorScheme:"dark"}}>{CATS.map(c=><option key={c}>{c}</option>)}</select></FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Status"><select value={form.status} onChange={f("status")} style={{...fi.base,colorScheme:"dark"}}><option>Draft</option><option>Published</option></select></FormField>
        <FormField label="Publish Date"><input type="date" value={form.publishedAt || ""} onChange={f("publishedAt")} style={{...fi.base,colorScheme:"dark"}} /></FormField>
      </div>
      <FormField label="Cover Image URL"><input value={form.image} onChange={f("image")} placeholder="https://images.unsplash.com/…" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Content / Excerpt"><textarea value={form.content} onChange={f("content")} rows={5} placeholder="Write article content…" style={{...fi.base,resize:"none"}} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
    </div>
  );
}

function AdminBlogs() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const c  = useCRUD(blogsDB, { searchKeys: ["title","author","category"], defaultForm: EMPTY, entityName: "Blog" });

  const columns = [
    { label: "Title", render: r => (
        <div className="flex items-center gap-2.5 max-w-sm">
          <img src={r.image || "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=60&q=70"} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
          <div>
            <p className="font-semibold text-xs" style={{color:s.text}}>{truncate(r.title,40)}</p>
            <p className="text-xs" style={{color:s.subtext}}>{r.author}</p>
          </div>
        </div>
      )},
    { label: "Category", render: r => <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{background:"rgba(6,182,212,0.12)",color:"#06b6d4"}}>{r.category}</span> },
    { label: "Status",   render: r => <StatusBadge value={r.status} /> },
    { label: "Views",    render: r => <span className="text-xs">{(r.views||0).toLocaleString()}</span> },
    { label: "Date",     render: r => <span className="text-xs" style={{color:s.subtext}}>{fmtDate(r.publishedAt)}</span> },
    { label: "Actions",  render: r => <ActionBtns onEdit={()=>c.openEdit(r)} onDelete={()=>c.confirmDelete(r.id)} /> },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="Blog Articles" subtitle={`${c.total} articles`} actionLabel="New Article" actionIcon={<FaPlus/>} onAction={c.openAdd} />
        <AdminCard noPad>
          <div className="p-5">
            <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
              bulkCount={c.selected.length} onBulkDelete={c.handleBulkDelete} onExport={()=>c.handleExport("blogs")} />
            <AdminTable columns={columns} rows={c.rows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected}
              sortKey={c.sort.key} sortDir={c.sort.dir} onSort={c.handleSort} />
            <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
          </div>
        </AdminCard>
      </motion.div>
      <AdminModal open={c.modal.open} title={c.editId?"Edit Article":"New Article"} onClose={c.closeModal} maxWidth="max-w-2xl"
        footer={<><CancelBtn onClick={c.closeModal}/><SaveBtn onClick={()=>c.handleSave(f=>!f.title.trim()?"Title required":null)} color="blue">{c.editId?"Update":"Publish"}</SaveBtn></>}>
        <BlogForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={()=>c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminBlogs;
