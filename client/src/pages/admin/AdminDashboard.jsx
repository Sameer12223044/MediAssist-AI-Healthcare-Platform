import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Legend, Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { FaUserMd, FaHospital, FaUsers, FaNewspaper, FaStar, FaEnvelope,
  FaCalendarAlt, FaArrowRight } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { Link } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminCard, CardSkeleton, StatusBadge } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { doctorsDB, hospitalsDB, blogsDB, testimonialsDB, contactsDB,
  usersDB, appointmentsDB, servicesDB, aiDB, getAnalytics, activityDB } from "../../utils/adminStorage";
import { fmtDate } from "../../utils/adminHelpers";

// Register Chart.js once at module level
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

/* ── Custom animated counter (no external dep, React-19 safe) ── */
function AnimatedNumber({ to = 0, duration = 1400, color }) {
  const [val, setVal] = useState(0);
  const raf = useRef(null);
  const start = useRef(null);

  useEffect(() => {
    if (to === 0) { setVal(0); return; }
    start.current = null;
    const step = (ts) => {
      if (!start.current) start.current = ts;
      const progress = Math.min((ts - start.current) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * to));
      if (progress < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [to, duration]);

  return (
    <span style={{ color }}>
      {val.toLocaleString("en-IN")}
    </span>
  );
}

/* ── Stat card ─────────────────────────────────────────────── */
function StatCard({ label, value = 0, icon, color, trend, sub }) {
  const s = useThemeStyles();
  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}
      className="rounded-2xl p-5"
      style={{ background: s.card, border: `1px solid ${s.border}`, boxShadow: s.shadow }}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
          style={{ background: `${color}18`, color }}>
          {icon}
        </div>
        {trend !== undefined && (
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{
              background: trend >= 0 ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)",
              color: trend >= 0 ? "#22c55e" : "#ef4444",
            }}>
            {trend >= 0 ? "+" : ""}{trend}%
          </span>
        )}
      </div>
      <p className="text-3xl font-black mb-0.5">
        <AnimatedNumber to={value} color={color} />
      </p>
      <p className="text-sm font-semibold" style={{ color: s.isDark ? "#f1f5f9" : s.text }}>{label}</p>
      {sub && <p className="text-xs mt-0.5" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>{sub}</p>}
    </motion.div>
  );
}

/* ── Dashboard ─────────────────────────────────────────────── */
function AdminDashboard() {
  const [loading,     setLoading]     = useState(true);
  const [stats,       setStats]       = useState({});
  const [analytics,   setAnalytics]   = useState(null);
  const [recentAppts, setRecentAppts] = useState([]);
  const [activity,    setActivity]    = useState([]);
  const s = useThemeStyles();

  useEffect(() => {
    const t = setTimeout(() => {
      setStats({
        doctors:      doctorsDB.getAll().length,
        hospitals:    hospitalsDB.getAll().length,
        users:        usersDB.getAll().length,
        blogs:        blogsDB.getAll().length,
        testimonials: testimonialsDB.getAll().length,
        contacts:     contactsDB.getAll().filter(c => !c.read).length,
        appointments: appointmentsDB.getAll().length,
        aiEntries:    aiDB.getAll().length,
        services:     servicesDB.getAll().length,
      });
      setAnalytics(getAnalytics());
      setRecentAppts(appointmentsDB.getAll().slice(0, 5));
      setActivity(activityDB.getAll().slice(0, 8));
      setLoading(false);
    }, 500);
    return () => clearTimeout(t);
  }, []);

  const STAT_CARDS = [
    { label: "Total Users",   value: stats.users,        icon: <FaUsers />,       color: "#06b6d4", trend: 12, sub: "Registered accounts" },
    { label: "Doctors",       value: stats.doctors,      icon: <FaUserMd />,      color: "#8b5cf6", trend: 5,  sub: "Active profiles" },
    { label: "Hospitals",     value: stats.hospitals,    icon: <FaHospital />,    color: "#22c55e", trend: 2,  sub: "Partner facilities" },
    { label: "Appointments",  value: stats.appointments, icon: <FaCalendarAlt />, color: "#f97316", trend: 18, sub: "This month" },
    { label: "Blog Articles", value: stats.blogs,        icon: <FaNewspaper />,   color: "#3b82f6", trend: 8,  sub: "Published + drafts" },
    { label: "Testimonials",  value: stats.testimonials, icon: <FaStar />,        color: "#f59e0b", trend: 3,  sub: "User reviews" },
    { label: "New Messages",  value: stats.contacts,     icon: <FaEnvelope />,    color: "#ef4444", trend: -2, sub: "Unread contact forms" },
    { label: "Services",      value: stats.services,     icon: <FaHospital />,    color: "#a855f7", trend: 0,  sub: "Medical services" },
  ];

  const chartGrid = { color: s.divider };
  const chartFont = { family: "'Inter', sans-serif", size: 11 };

  const lineData = analytics ? {
    labels: analytics.monthlyVisitors.map(d => d.month),
    datasets: [{
      label: "Monthly Visitors",
      data: analytics.monthlyVisitors.map(d => d.visitors),
      borderColor: "#06b6d4", backgroundColor: "rgba(6,182,212,0.08)",
      fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: "#06b6d4",
      pointBorderColor: s.card, pointBorderWidth: 2,
    }],
  } : null;

  const barData = analytics ? {
    labels: analytics.appointmentsByDept.map(d => d.dept),
    datasets: [{
      label: "Appointments",
      data: analytics.appointmentsByDept.map(d => d.count),
      backgroundColor: ["#06b6d4","#8b5cf6","#22c55e","#f97316","#3b82f6","#f59e0b"],
      borderRadius: 8, borderSkipped: false,
    }],
  } : null;

  const doughnutData = analytics ? {
    labels: analytics.deviceBreakdown.map(d => d.label),
    datasets: [{
      data: analytics.deviceBreakdown.map(d => d.value),
      backgroundColor: ["#06b6d4","#8b5cf6","#22c55e"],
      borderWidth: 0, hoverOffset: 8,
    }],
  } : null;

  const chartOpts = (axis = true) => ({
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: s.card, titleColor: s.isDark ? "#f1f5f9" : s.text, bodyColor: s.isDark ? "#94a3b8" : s.subtext,
        borderColor: s.border, borderWidth: 1, cornerRadius: 8,
      },
    },
    scales: !axis ? {} : {
      x: { grid: { color: chartGrid.color }, ticks: { color: s.isDark ? "#94a3b8" : s.subtext, font: chartFont } },
      y: { grid: { color: chartGrid.color }, ticks: { color: s.isDark ? "#94a3b8" : s.subtext, font: chartFont } },
    },
  });

  const QUICK_ACTIONS = [
    { label: "Add Doctor",    to: "/admin/doctors",     icon: <FaUserMd />,      color: "#8b5cf6" },
    { label: "New Blog",      to: "/admin/blogs",       icon: <FaNewspaper />,   color: "#06b6d4" },
    { label: "Messages",      to: "/admin/contacts",    icon: <FaEnvelope />,    color: "#ef4444" },
    { label: "Appointments",  to: "/admin/appointments",icon: <FaCalendarAlt />, color: "#f97316" },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">

        {/* Welcome header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-2"
              style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.2)" }}>
              <HiSparkles className="text-cyan-400 text-xs" />
              <span className="text-xs font-semibold" style={{ color: "#06b6d4" }}>Live Dashboard</span>
            </div>
            <h1 className="text-2xl font-black" style={{ color: s.isDark ? "#f8fafc" : s.text }}>Welcome Back! 👋</h1>
            <p className="text-sm mt-0.5" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>Here's what's happening with MediAssist AI today.</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {QUICK_ACTIONS.map(a => (
              <Link key={a.label} to={a.to}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105"
                style={{ background: `${a.color}18`, border: `1px solid ${a.color}30`, color: a.color }}>
                {a.icon} {a.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Stat cards — 4 columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)
            : STAT_CARDS.map((card, i) => (
                <motion.div key={card.label}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}>
                  <StatCard {...card} />
                </motion.div>
              ))
          }
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <AdminCard className="xl:col-span-2" title="Monthly Visitors" subtitle="Last 12 months — unique visitors">
            <div style={{ height: 240 }}>
              {lineData
                ? <Line data={lineData} options={chartOpts()} />
                : <div className="h-full flex items-center justify-center text-sm" style={{ color: s.subtext }}>Loading chart…</div>
              }
            </div>
          </AdminCard>

          <AdminCard title="Device Breakdown" subtitle="Traffic by device type">
            <div className="flex flex-col items-center" style={{ height: 240 }}>
              {doughnutData ? (
                <>
                  <Doughnut data={doughnutData} options={{ ...chartOpts(false), cutout: "72%" }} style={{ maxHeight: 180 }} />
                  <div className="flex gap-4 mt-2">
                    {analytics?.deviceBreakdown.map((d, i) => (
                      <div key={d.label} className="flex items-center gap-1.5 text-xs">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: ["#06b6d4","#8b5cf6","#22c55e"][i] }} />
                        <span style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>{d.label} ({d.value}%)</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          </AdminCard>
        </div>

        {/* Bar chart + Activity feed */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <AdminCard className="xl:col-span-2" title="Appointments by Department" subtitle="Current distribution">
            <div style={{ height: 220 }}>
              {barData ? <Bar data={barData} options={chartOpts()} /> : null}
            </div>
          </AdminCard>

          <AdminCard title="Recent Activity" subtitle="Latest admin actions"
            action={
              <Link to="/admin/activity" className="text-xs font-semibold flex items-center gap-1" style={{ color: "#06b6d4" }}>
                View All <FaArrowRight className="text-xs" />
              </Link>
            }>
            <div className="space-y-3">
              {activity.length === 0 ? (
                <p className="text-xs text-center py-4" style={{ color: s.subtext }}>No activity yet</p>
              ) : activity.map((a, i) => (
                <div key={a.id || i} className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs"
                    style={{ background: "rgba(6,182,212,0.12)" }}>🔔</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-snug" style={{ color: s.isDark ? "#cbd5e1" : s.text }}>{a.message}</p>
                    <p className="text-xs mt-0.5" style={{ color: s.isDark ? "#64748b" : s.muted }}>{fmtDate(a.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>

        {/* Recent appointments table */}
        <AdminCard title="Recent Appointments" subtitle="Latest scheduled visits"
          action={
            <Link to="/admin/appointments" className="text-xs font-semibold" style={{ color: "#06b6d4" }}>
              View All →
            </Link>
          }>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: `1px solid ${s.divider}` }}>
                  {["Patient","Doctor","Department","Date & Time","Type","Status"].map(h => (
                    <th key={h} className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wide"
                      style={{ color: s.isDark ? "#e2e8f0" : s.label }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentAppts.length === 0 ? (
                  <tr><td colSpan={6} className="px-3 py-6 text-center text-xs" style={{ color: "#64748b" }}>No appointments yet</td></tr>
                ) : recentAppts.map(a => (
                  <tr key={a.id}
                    style={{ borderBottom: `1px solid ${s.divider}` }}
                    onMouseEnter={e => e.currentTarget.style.background = s.rowHover}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                     <td className="px-3 py-2.5 font-semibold text-xs" style={{ color: s.isDark ? "#f1f5f9" : "#1e293b" }}>{a.patientName}</td>
                     <td className="px-3 py-2.5 text-xs" style={{ color: s.isDark ? "#cbd5e1" : "#64748b" }}>{a.doctor}</td>
                     <td className="px-3 py-2.5 text-xs" style={{ color: s.isDark ? "#cbd5e1" : "#64748b" }}>{a.department}</td>
                     <td className="px-3 py-2.5 text-xs" style={{ color: s.isDark ? "#cbd5e1" : "#64748b" }}>{a.date} {a.time}</td>
                     <td className="px-3 py-2.5 text-xs" style={{ color: s.isDark ? "#cbd5e1" : "#64748b" }}>{a.type}</td>
                    <td className="px-3 py-2.5"><StatusBadge value={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>

      </motion.div>
    </AdminLayout>
  );
}

export default AdminDashboard;
