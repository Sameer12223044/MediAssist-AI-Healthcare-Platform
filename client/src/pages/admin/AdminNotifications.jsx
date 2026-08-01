import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaCheckDouble } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminPageHeader, AdminCard, EmptyState, StatusBadge } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { notificationsDB } from "../../utils/adminStorage";
import { fmtDate } from "../../utils/adminHelpers";
import toast from "react-hot-toast";

const TYPE_ICONS  = { message:"✉️", appointment:"📅", user:"👤", system:"⚙️" };
const TYPE_COLORS = { message:"#06b6d4", appointment:"#f97316", user:"#8b5cf6", system:"#22c55e" };

function AdminNotifications() {
  const s = useThemeStyles();
  const [notifs, setNotifs] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => { setNotifs(notificationsDB.getAll()); }, []);

  const markRead  = (id) => { notificationsDB.update(id,{read:true}); setNotifs(n=>n.map(x=>x.id===id?{...x,read:true}:x)); };
  const markAll   = () => { notifs.filter(n=>!n.read).forEach(n=>notificationsDB.update(n.id,{read:true})); setNotifs(n=>n.map(x=>({...x,read:true}))); toast.success("All marked as read"); };
  const deleteOne = (id) => { notificationsDB.remove(id); setNotifs(n=>n.filter(x=>x.id!==id)); toast.success("Notification removed"); };

  const displayed = filter === "all" ? notifs : filter === "unread" ? notifs.filter(n=>!n.read) : notifs.filter(n=>n.type===filter);
  const unread = notifs.filter(n=>!n.read).length;

  const FILTERS = [
    { key:"all",         label:"All"         },
    { key:"unread",      label:`Unread (${unread})` },
    { key:"message",     label:"Messages"    },
    { key:"appointment", label:"Appointments"},
    { key:"user",        label:"Users"       },
    { key:"system",      label:"System"      },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <AdminPageHeader title="Notifications" subtitle={`${notifs.length} total · ${unread} unread`} />
          {unread > 0 && (
            <button onClick={markAll} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white"
              style={{background:"linear-gradient(135deg,#06b6d4,#3b82f6)"}}>
              <FaCheckDouble /> Mark All Read
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: filter===f.key ? "linear-gradient(135deg,#06b6d4,#3b82f6)" : s.card,
                color:      filter===f.key ? "#fff" : s.subtext,
                border:     `1px solid ${filter===f.key ? "transparent" : s.border}`,
              }}>
              {f.label}
            </button>
          ))}
        </div>

        <AdminCard noPad>
          {displayed.length === 0 ? (
            <EmptyState icon="🔔" message="No notifications" />
          ) : (
            <div>
              {displayed.map((n, i) => (
                <motion.div key={n.id} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:i*0.04}}
                  className="flex items-start gap-4 px-5 py-4 transition-all"
                  style={{
                    background: n.read ? "transparent" : `${TYPE_COLORS[n.type]||"#06b6d4"}08`,
                    borderBottom: `1px solid ${s.divider}`,
                  }}>
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xl"
                    style={{background:`${TYPE_COLORS[n.type]||"#06b6d4"}15`}}>
                    {TYPE_ICONS[n.type]||"🔔"}
                  </div>
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm" style={{color:s.text}}>{n.title}</p>
                        <p className="text-xs mt-0.5" style={{color:s.subtext}}>{n.body}</p>
                        <p className="text-xs mt-1.5" style={{color:s.muted}}>{fmtDate(n.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {!n.read && (
                          <button onClick={()=>markRead(n.id)} className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                            style={{background:"rgba(6,182,212,0.12)",color:"#06b6d4",border:"1px solid rgba(6,182,212,0.2)"}}>
                            Mark Read
                          </button>
                        )}
                        <button onClick={()=>deleteOne(n.id)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                          style={{background:"rgba(239,68,68,0.1)",color:"#ef4444"}}>×</button>
                        {!n.read && <div className="w-2 h-2 rounded-full" style={{background:"#06b6d4"}} />}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AdminCard>
      </motion.div>
    </AdminLayout>
  );
}
export default AdminNotifications;
