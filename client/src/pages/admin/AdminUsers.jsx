import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, ActionBtns,
  Avatar, StatusBadge, AdminCard } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { usersDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";
import { fmtDate } from "../../utils/adminHelpers";

const EMPTY = { name:"", email:"", role:"user", status:"Active", avatar:"" };

function UserForm({ form, setForm, style }) {
  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="space-y-4">
      <FormField label="Full Name" required><input value={form.name} onChange={f("name")} placeholder="Rohan Sharma" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <FormField label="Email" required><input type="email" value={form.email} onChange={f("email")} placeholder="user@example.com" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} /></FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Role">
          <select value={form.role} onChange={f("role")} style={{...fi.base,colorScheme:"dark"}}>
            <option value="user">User</option><option value="premium">Premium</option><option value="doctor">Doctor</option>
          </select>
        </FormField>
        <FormField label="Status">
          <select value={form.status} onChange={f("status")} style={{...fi.base,colorScheme:"dark"}}>
            <option>Active</option><option>Suspended</option>
          </select>
        </FormField>
      </div>
    </div>
  );
}

function AdminUsers() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const c  = useCRUD(usersDB, { searchKeys: ["name","email","role"], defaultForm: EMPTY, entityName: "User" });

  const ROLE_STYLE = {
    user:    { bg:"rgba(6,182,212,0.12)",  color:"#06b6d4"  },
    premium: { bg:"rgba(139,92,246,0.12)", color:"#a78bfa"  },
    doctor:  { bg:"rgba(34,197,94,0.12)",  color:"#22c55e"  },
  };

  const columns = [
    { label:"User", render: r => <div className="flex items-center gap-2.5"><Avatar src={r.avatar} name={r.name} size={32} /><div><p className="font-semibold text-xs" style={{color:s.text}}>{r.name}</p><p className="text-xs" style={{color:s.subtext}}>{r.email}</p></div></div> },
    { label:"Role",     render: r => { const rs = ROLE_STYLE[r.role]||ROLE_STYLE.user; return <span className="px-2 py-0.5 rounded-full text-xs font-semibold capitalize" style={{background:rs.bg,color:rs.color}}>{r.role}</span>; } },
    { label:"Status",   render: r => <StatusBadge value={r.status} /> },
    { label:"Joined",   render: r => <span className="text-xs" style={{color:s.subtext}}>{r.joinedAt||fmtDate(r.createdAt)}</span> },
    { label:"Last Login",render: r => <span className="text-xs" style={{color:s.subtext}}>{r.lastLogin||"—"}</span> },
    { label:"Actions",  render: r => <ActionBtns onEdit={()=>c.openEdit(r)} onDelete={()=>c.confirmDelete(r.id)} /> },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="User Management" subtitle={`${c.total} registered users`} actionLabel="Add User" actionIcon={<FaPlus/>} onAction={c.openAdd} />
        <AdminCard noPad>
          <div className="p-5">
            <TableToolbar search={c.search} onSearch={c.setSearch} perPage={c.perPage} onPerPage={c.setPerPage}
              bulkCount={c.selected.length} onBulkDelete={c.handleBulkDelete} onExport={()=>c.handleExport("users")} />
            <AdminTable columns={columns} rows={c.rows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected}
              sortKey={c.sort.key} sortDir={c.sort.dir} onSort={c.handleSort} />
            <Pagination page={c.page} total={c.total} perPage={c.perPage} onChange={c.setPage} />
          </div>
        </AdminCard>
      </motion.div>
      <AdminModal open={c.modal.open} title={c.editId?"Edit User":"Add User"} onClose={c.closeModal}
        footer={<><CancelBtn onClick={c.closeModal}/><SaveBtn onClick={()=>c.handleSave(f=>!f.name.trim()||!f.email.trim()?"Name and email required":null)} color="blue">{c.editId?"Update":"Add"}</SaveBtn></>}>
        <UserForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={()=>c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminUsers;
