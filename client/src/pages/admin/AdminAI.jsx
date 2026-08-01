/**
 * AdminAI.jsx — Fixed version
 * Bug Fixed: Pagination was computing total from already-paginated filteredRows
 *   (c.rows is already sliced). Now filters happen on c.all (full dataset)
 *   so pagination total is correct and tabs work across all pages.
 * Improvement: Added stats cards per type, better empty state per tab.
 */
import { motion } from "framer-motion";
import { FaPlus } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminModal, ConfirmDialog, AdminTable, AdminPageHeader, TableToolbar,
  Pagination, FormField, useInputStyle, CancelBtn, SaveBtn, ActionBtns,
  StatusBadge, AdminCard, AdminTabs } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { aiDB } from "../../utils/adminStorage";
import { useCRUD } from "../../hooks/useCRUD";
import { truncate } from "../../utils/adminHelpers";
import { useState, useMemo } from "react";

const EMPTY = { type:"prompt", title:"", content:"", category:"General", status:"Active" };
const TYPES  = ["prompt","knowledge","response"];
const CATS   = ["General","Diagnosis","Medicine","Cardiology","Diabetes","Mental Health","Nutrition","Pediatrics"];
const TYPE_COLORS = { prompt:"#06b6d4", knowledge:"#8b5cf6", response:"#22c55e" };

function AIForm({ form, setForm, style }) {
  const f  = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const fi = style;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Type">
          <select value={form.type} onChange={f("type")} style={{...fi.base,colorScheme:"dark"}}>
            {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
          </select>
        </FormField>
        <div className="col-span-2">
          <FormField label="Category">
            <select value={form.category} onChange={f("category")} style={{...fi.base,colorScheme:"dark"}}>
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
          </FormField>
        </div>
      </div>
      <FormField label="Title" required>
        <input value={form.title} onChange={f("title")} placeholder="Prompt or knowledge base title…" style={fi.base} onFocus={fi.onFocus} onBlur={fi.onBlur} />
      </FormField>
      <FormField label="Content / Prompt Text" required>
        <textarea value={form.content} onChange={f("content")} rows={6}
          placeholder="Write the AI prompt, knowledge base entry, or response template here…"
          style={{...fi.base,resize:"vertical",minHeight:120}} onFocus={fi.onFocus} onBlur={fi.onBlur} />
      </FormField>
      <FormField label="Status">
        <select value={form.status} onChange={f("status")} style={{...fi.base,colorScheme:"dark"}}>
          <option>Active</option><option>Inactive</option>
        </select>
      </FormField>
    </div>
  );
}

function AdminAI() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const [typeFilter, setTypeFilter] = useState("all");

  // useCRUD handles search/sort/pagination on c.all
  const c = useCRUD(aiDB, { searchKeys: ["title","content","category"], defaultForm: EMPTY, entityName: "AI Entry" });

  // ── FIX: Apply type filter on the FULL dataset (c.all filtered by search) ──
  // c.filtered is not exposed, so we recompute from c.all after search
  const allFiltered = useMemo(() => {
    let rows = c.all;
    const q  = c.search.trim().toLowerCase();
    if (q) rows = rows.filter(r => ["title","content","category"].some(k => String(r[k]||"").toLowerCase().includes(q)));
    if (typeFilter !== "all") rows = rows.filter(r => r.type === typeFilter);
    return rows;
  }, [c.all, c.search, typeFilter]);

  // Paginate the correctly filtered set
  const pageSize = c.perPage;
  const [localPage, setLocalPage] = useState(1);
  const totalFiltered = allFiltered.length;
  const pagedRows = allFiltered.slice((localPage - 1) * pageSize, localPage * pageSize);

  // Reset page on filter/search change
  useMemo(() => { setLocalPage(1); }, [typeFilter, c.search]);

  const TABS = [
    { key:"all",       label:`All (${c.all.length})`           },
    { key:"prompt",    label:`Prompts (${c.all.filter(r=>r.type==="prompt").length})`       },
    { key:"knowledge", label:`Knowledge (${c.all.filter(r=>r.type==="knowledge").length})`  },
    { key:"response",  label:`Responses (${c.all.filter(r=>r.type==="response").length})`   },
  ];

  const columns = [
    { label:"Type",    render: r => <span className="px-2 py-0.5 rounded-full text-xs font-semibold capitalize" style={{background:`${TYPE_COLORS[r.type]||"#06b6d4"}18`,color:TYPE_COLORS[r.type]||"#06b6d4"}}>{r.type}</span> },
    { label:"Title",   render: r => <p className="font-semibold text-xs" style={{color:s.text}}>{truncate(r.title,50)}</p> },
    { label:"Category",render: r => <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{background:"rgba(139,92,246,0.12)",color:"#a78bfa"}}>{r.category}</span> },
    { label:"Content", render: r => <p className="text-xs" style={{color:s.subtext}}>{truncate(r.content,60)}</p> },
    { label:"Status",  render: r => <StatusBadge value={r.status} /> },
    { label:"Actions", render: r => <ActionBtns onEdit={() => c.openEdit(r)} onDelete={() => c.confirmDelete(r.id)} /> },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="AI Manager" subtitle={`${c.all.length} AI entries · prompts, knowledge base & responses`} actionLabel="Add Entry" actionIcon={<FaPlus/>} onAction={c.openAdd} />

        {/* Type stat cards */}
        <div className="grid grid-cols-3 gap-3">
          {TYPES.map(t => (
            <div key={t} className="rounded-2xl p-4 text-center cursor-pointer transition-all hover:scale-105"
              style={{background:s.card,border:`1px solid ${TYPE_COLORS[t]}22`}}
              onClick={() => setTypeFilter(typeFilter === t ? "all" : t)}>
              <p className="text-2xl font-black" style={{color:TYPE_COLORS[t]}}>{c.all.filter(r=>r.type===t).length}</p>
              <p className="text-xs mt-1 capitalize" style={{color:s.subtext}}>{t}s</p>
            </div>
          ))}
        </div>

        <AdminCard noPad>
          <div className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <AdminTabs tabs={TABS} active={typeFilter} onChange={(k) => { setTypeFilter(k); setLocalPage(1); }} />
              <div className="flex gap-2">
                <TableToolbar search={c.search} onSearch={c.setSearch} onExport={() => c.handleExport("ai-entries")} />
              </div>
            </div>
            <AdminTable columns={columns} rows={pagedRows} loading={c.loading} selectable selected={c.selected} onSelect={c.setSelected}
              emptyMsg={`No ${typeFilter === "all" ? "AI entries" : typeFilter + "s"} found.`} />
            {/* ── FIX: pagination uses corrected totalFiltered and localPage ── */}
            <Pagination page={localPage} total={totalFiltered} perPage={pageSize} onChange={setLocalPage} />
          </div>
        </AdminCard>
      </motion.div>

      <AdminModal open={c.modal.open} title={c.editId?"Edit AI Entry":"Add AI Entry"} onClose={c.closeModal} maxWidth="max-w-2xl"
        footer={<><CancelBtn onClick={c.closeModal}/><SaveBtn onClick={() => c.handleSave(f => !f.title.trim()||!f.content.trim()?"Title and content required":null)} color="blue">{c.editId?"Update":"Add"}</SaveBtn></>}>
        <AIForm form={c.form} setForm={c.setForm} style={fi} />
      </AdminModal>
      <ConfirmDialog open={!!c.delId} onConfirm={c.handleDelete} onCancel={() => c.confirmDelete(null)} />
    </AdminLayout>
  );
}
export default AdminAI;
