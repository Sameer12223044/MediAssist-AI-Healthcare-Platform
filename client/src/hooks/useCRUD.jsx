/**
 * useCRUD — hook that provides a full search/sort/paginate/select/CRUD
 * state layer for any admin table.
 *
 * Usage:
 *   const crud = useCRUD(doctorsDB, { searchKeys: ["name","specialty"] });
 *   crud.rows        — paginated, filtered rows
 *   crud.total       — total filtered count
 *   crud.page        — current page
 *   crud.perPage     — rows per page
 *   crud.search      — current search string
 *   crud.setSearch   — update search
 *   crud.sort        — { key, dir }
 *   crud.handleSort  — toggle sort
 *   crud.selected    — selected row ids
 *   crud.setSelected
 *   crud.openAdd()   — open add modal
 *   crud.openEdit(row)
 *   crud.modal       — { open, mode }
 *   crud.closeModal
 *   crud.form        — current form state
 *   crud.setForm
 *   crud.handleSave(validatorFn?) — save (add/edit), call DB
 *   crud.confirmDelete(id)
 *   crud.delId
 *   crud.handleDelete
 *   crud.handleBulkDelete
 *   crud.handleExport(filename, keys)
 *   crud.loading
 */
import { useState, useEffect, useMemo } from "react";
import { exportToCSV } from "../utils/adminHelpers";
import { activityDB } from "../utils/adminStorage";
import toast from "react-hot-toast";

export function useCRUD(db, { searchKeys = [], defaultForm = {}, entityName = "Record" } = {}) {
  const [all,      setAll]      = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [sort,     setSort]     = useState({ key: "createdAt", dir: "desc" });
  const [page,     setPage]     = useState(1);
  const [perPage,  setPerPage]  = useState(10);
  const [selected, setSelected] = useState([]);
  const [modal,    setModal]    = useState({ open: false, mode: "add" });
  const [editId,   setEditId]   = useState(null);
  const [form,     setForm]     = useState(defaultForm);
  const [delId,    setDelId]    = useState(null);

  // Load
  useEffect(() => {
    const t = setTimeout(() => { setAll(db.getAll()); setLoading(false); }, 300);
    return () => clearTimeout(t);
  }, [db]);

  // Derived: filter + sort + paginate
  const filtered = useMemo(() => {
    let rows = all;
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter(r => searchKeys.some(k => String(r[k] || "").toLowerCase().includes(q)));
    }
    if (sort.key) {
      rows = [...rows].sort((a, b) => {
        const av = a[sort.key] ?? "", bv = b[sort.key] ?? "";
        const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
        return sort.dir === "asc" ? cmp : -cmp;
      });
    }
    return rows;
  }, [all, search, sort, searchKeys]);

  const total = filtered.length;
  const rows  = useMemo(() => filtered.slice((page - 1) * perPage, page * perPage), [filtered, page, perPage]);

  const handleSort = (key) => {
    setSort(s => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));
    setPage(1);
  };

  const openAdd  = ()    => { setEditId(null); setForm(defaultForm); setModal({ open: true, mode: "add" }); };
  const openEdit = (row) => { setEditId(row.id); setForm(row); setModal({ open: true, mode: "edit" }); };
  const closeModal = ()  => setModal({ open: false, mode: "add" });

  const handleSave = (validatorFn) => {
    if (validatorFn) {
      const err = validatorFn(form);
      if (err) { toast.error(err); return; }
    }
    const next = editId ? db.update(editId, form) : db.add(form);
    setAll(next); closeModal();
    activityDB.add(`${editId ? "Updated" : "Added"} ${entityName}: ${form.name || form.title || form.question || ""}`);
    toast.success(editId ? `${entityName} updated!` : `${entityName} added!`);
  };

  const confirmDelete  = (id) => setDelId(id);
  const handleDelete   = () => {
    const row = all.find(r => r.id === delId);
    setAll(db.remove(delId)); setDelId(null);
    activityDB.add(`Deleted ${entityName}: ${row?.name || row?.title || row?.question || delId}`);
    toast.success(`${entityName} deleted`);
  };
  const handleBulkDelete = () => {
    if (selected.length === 0) return;
    setAll(db.bulkRemove(selected)); setSelected([]);
    activityDB.add(`Bulk deleted ${selected.length} ${entityName}(s)`);
    toast.success(`${selected.length} ${entityName}(s) deleted`);
  };

  const handleExport = (filename) => {
    exportToCSV(filtered, filename);
    toast.success("CSV exported!");
  };

  return {
    all, rows, total, loading,
    search, setSearch: (v) => { setSearch(v); setPage(1); },
    sort, handleSort,
    page, setPage,
    perPage, setPerPage: (v) => { setPerPage(v); setPage(1); },
    selected, setSelected,
    modal, openAdd, openEdit, closeModal,
    form, setForm,
    editId,
    delId, confirmDelete, handleDelete,
    handleSave, handleBulkDelete, handleExport,
  };
}
