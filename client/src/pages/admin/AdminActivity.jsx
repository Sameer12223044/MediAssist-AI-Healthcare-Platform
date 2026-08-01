import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaTrash } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminPageHeader, AdminCard, EmptyState } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { activityDB } from "../../utils/adminStorage";
import { fmtDate } from "../../utils/adminHelpers";
import toast from "react-hot-toast";

const TYPE_ICONS  = { info:"ℹ️", warning:"⚠️", error:"🔴", success:"✅" };
const TYPE_COLORS = { info:"#06b6d4", warning:"#f97316", error:"#ef4444", success:"#22c55e" };

function AdminActivity() {
  const s = useThemeStyles();
  const [log, setLog] = useState([]);
  const [page, setPage] = useState(1);
  const perPage = 20;

  useEffect(() => { setLog(activityDB.getAll()); }, []);

  const clearAll = () => { activityDB.clear(); setLog([]); toast.success("Activity log cleared"); };
  const paginated = log.slice((page-1)*perPage, page*perPage);
  const pages = Math.ceil(log.length / perPage);

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <AdminPageHeader title="Activity Log" subtitle={`${log.length} entries — full audit trail`} />
          {log.length > 0 && (
            <button onClick={clearAll} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105"
              style={{background:"rgba(239,68,68,0.12)",color:"#ef4444",border:"1px solid rgba(239,68,68,0.2)"}}>
              <FaTrash className="text-xs"/> Clear Log
            </button>
          )}
        </div>

        <AdminCard noPad>
          {paginated.length === 0 ? (
            <EmptyState icon="📜" message="No activity recorded yet" />
          ) : (
            <div>
              {paginated.map((entry, i) => (
                <motion.div key={entry.id||i} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.02}}
                  className="flex items-start gap-4 px-5 py-3.5"
                  style={{borderBottom:`1px solid ${s.divider}`}}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-base"
                    style={{background:`${TYPE_COLORS[entry.type]||"#06b6d4"}15`}}>
                    {TYPE_ICONS[entry.type] || "🔔"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm" style={{color:s.text}}>{entry.message}</p>
                    <p className="text-xs mt-0.5" style={{color:s.muted}}>{new Date(entry.createdAt).toLocaleString("en-IN")}</p>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold capitalize flex-shrink-0"
                    style={{background:`${TYPE_COLORS[entry.type]||"#06b6d4"}15`,color:TYPE_COLORS[entry.type]||"#06b6d4"}}>
                    {entry.type||"info"}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </AdminCard>

        {pages > 1 && (
          <div className="flex justify-center gap-2">
            {Array.from({length:pages},(_,i)=>i+1).map(p => (
              <button key={p} onClick={()=>setPage(p)}
                className="w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center"
                style={{background:p===page?"linear-gradient(135deg,#06b6d4,#3b82f6)":s.card,color:p===page?"#fff":s.subtext,border:`1px solid ${s.border}`}}>
                {p}
              </button>
            ))}
          </div>
        )}
      </motion.div>
    </AdminLayout>
  );
}
export default AdminActivity;
