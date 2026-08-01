/**
 * AdminAnalytics.jsx — Full Analytics Dashboard
 * Uses chart.js + react-chartjs-2 (same as AdminDashboard).
 * Displays monthly visitor trends, user growth, appointment pipeline,
 * department breakdown, device split, and live KPI cards from DB.
 */
import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Tooltip, Legend, Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { FaChartLine, FaUsers, FaUserMd, FaCalendarAlt, FaNewspaper } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminCard, AdminPageHeader } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import {
  getAnalytics, doctorsDB, usersDB, appointmentsDB, blogsDB,
} from "../../utils/adminStorage";

// Register Chart.js (safe to call multiple times — idempotent)
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DEPT_COLORS = ["#06b6d4","#8b5cf6","#22c55e","#f97316","#3b82f6","#ec4899"];

function StatCard({ label, value, sub, color, icon, delay = 0 }) {
  const s = useThemeStyles();
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="rounded-2xl p-5"
      style={{ background: s.card, border: `1px solid ${color}22`, boxShadow: s.shadow }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
        style={{ background: `${color}15`, color, fontSize: "1.1rem" }}>{icon}</div>
      <p className="text-3xl font-black mb-0.5" style={{ color }}>{value}</p>
      <p className="text-sm font-semibold" style={{ color: s.text }}>{label}</p>
      {sub && <p className="text-xs mt-0.5" style={{ color: s.muted }}>{sub}</p>}
    </motion.div>
  );
}

function AdminAnalytics() {
  const s   = useThemeStyles();
  const ana = useMemo(() => getAnalytics(), []);

  // Live counts from DB
  const doctors      = doctorsDB.getAll();
  const users        = usersDB.getAll();
  const appointments = appointmentsDB.getAll();
  const blogs        = blogsDB.getAll();

  const apptCompleted = appointments.filter(a => a.status === "Completed").length;
  const apptPending   = appointments.filter(a => a.status === "Pending").length;
  const activeUsers   = users.filter(u => u.status === "Active").length;
  const publishedBlogs= blogs.filter(b => b.status === "Published").length;

  const statCards = [
    { label:"Total Users",        value: users.length,        sub:`${activeUsers} active`,       color:"#06b6d4", icon:<FaUsers />,       delay:0    },
    { label:"Total Doctors",      value: doctors.length,      sub:`${doctors.filter(d=>d.available).length} available`, color:"#8b5cf6", icon:<FaUserMd />,    delay:0.05 },
    { label:"Appointments",       value: appointments.length, sub:`${apptCompleted} completed`,  color:"#22c55e", icon:<FaCalendarAlt />, delay:0.1  },
    { label:"Published Articles", value: publishedBlogs,      sub:`${blogs.length} total`,       color:"#f97316", icon:<FaNewspaper />,   delay:0.15 },
  ];

  // Chart theme helpers
  const grid  = { color: s.isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" };
  const tick  = { color: s.isDark ? "#94a3b8" : "#6b7280", font: { size: 11 } };
  const ttBg  = s.isDark ? "#0f172a" : "#ffffff";
  const ttBdr = s.border;

  const baseTooltip = {
    backgroundColor: ttBg,
    borderColor: ttBdr,
    borderWidth: 1,
    titleColor: s.text,
    bodyColor: s.subtext,
    padding: 10,
    cornerRadius: 8,
  };

  // ── Chart datasets ──────────────────────────────────────────

  const visitorsData = {
    labels: ana.monthlyVisitors.map(d => d.month),
    datasets: [{
      label: "Visitors",
      data: ana.monthlyVisitors.map(d => d.visitors),
      borderColor: "#06b6d4",
      backgroundColor: "rgba(6,182,212,0.12)",
      borderWidth: 2.5,
      pointRadius: 3,
      pointHoverRadius: 6,
      fill: true,
      tension: 0.4,
    }],
  };

  const userGrowthData = {
    labels: ana.userGrowth.map(d => d.month),
    datasets: [{
      label: "Users",
      data: ana.userGrowth.map(d => d.users),
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139,92,246,0.12)",
      borderWidth: 2.5,
      pointRadius: 3,
      pointHoverRadius: 6,
      fill: true,
      tension: 0.4,
    }],
  };

  const apptDeptData = {
    labels: ana.appointmentsByDept.map(d => d.dept),
    datasets: [{
      label: "Appointments",
      data: ana.appointmentsByDept.map(d => d.count),
      backgroundColor: DEPT_COLORS,
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  const deviceData = {
    labels: ana.deviceBreakdown.map(d => d.label),
    datasets: [{
      data: ana.deviceBreakdown.map(d => d.value),
      backgroundColor: ["#06b6d4","#8b5cf6","#22c55e"],
      borderWidth: 0,
      hoverOffset: 6,
    }],
  };

  const apptStatusData = {
    labels: ["Pending","Confirmed","Completed","Cancelled"],
    datasets: [{
      data: [
        apptPending,
        appointments.filter(a=>a.status==="Confirmed").length,
        apptCompleted,
        appointments.filter(a=>a.status==="Cancelled").length,
      ],
      backgroundColor: ["#f97316","#22c55e","#60a5fa","#ef4444"],
      borderWidth: 0,
      hoverOffset: 6,
    }],
  };

  const lineOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: baseTooltip },
    scales: {
      x: { grid: { color: grid.color }, ticks: tick },
      y: { grid: { color: grid.color }, ticks: { ...tick, callback: v => v >= 1000 ? `${v/1000}k` : v } },
    },
  };

  const barOpts = {
    responsive: true, maintainAspectRatio: false, indexAxis: "y",
    plugins: { legend: { display: false }, tooltip: baseTooltip },
    scales: {
      x: { grid: { color: grid.color }, ticks: tick },
      y: { grid: { display: false }, ticks: tick },
    },
  };

  const doughnutOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: s.subtext, font: { size: 11 }, boxWidth: 10, padding: 14 },
      },
      tooltip: baseTooltip,
    },
    cutout: "62%",
  };

  const cardStyle = { background: s.card, border: `1px solid ${s.border}`, borderRadius: "1rem", boxShadow: s.shadow };

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <AdminPageHeader
          title="Analytics"
          subtitle="Platform performance, growth metrics & traffic insights"
        />

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(c => <StatCard key={c.label} {...c} />)}
        </div>

        {/* Visitors + User Growth */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="p-5" style={cardStyle}>
            <p className="font-bold text-sm mb-4" style={{ color: s.text }}>Monthly Visitors</p>
            <div style={{ height: 220 }}>
              <Line data={visitorsData} options={lineOpts} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="p-5" style={cardStyle}>
            <p className="font-bold text-sm mb-4" style={{ color: s.text }}>User Growth</p>
            <div style={{ height: 220 }}>
              <Line data={userGrowthData} options={lineOpts} />
            </div>
          </motion.div>
        </div>

        {/* Appointments by Dept + Device Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="p-5" style={cardStyle}>
            <p className="font-bold text-sm mb-4" style={{ color: s.text }}>Appointments by Department</p>
            <div style={{ height: 240 }}>
              <Bar data={apptDeptData} options={barOpts} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="p-5" style={cardStyle}>
            <p className="font-bold text-sm mb-4" style={{ color: s.text }}>Device Breakdown</p>
            <div style={{ height: 240 }}>
              <Doughnut data={deviceData} options={doughnutOpts} />
            </div>
          </motion.div>
        </div>

        {/* Appointment Status + Status Summary Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="p-5" style={cardStyle}>
            <p className="font-bold text-sm mb-4" style={{ color: s.text }}>Appointment Status Distribution</p>
            <div style={{ height: 240 }}>
              <Doughnut data={apptStatusData} options={doughnutOpts} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="p-5" style={cardStyle}>
            <p className="font-bold text-sm mb-4" style={{ color: s.text }}>Status Summary</p>
            <div className="grid grid-cols-2 gap-4 h-full items-center">
              {[
                { label:"Pending",   value: apptPending,  color:"#f97316" },
                { label:"Confirmed", value: appointments.filter(a=>a.status==="Confirmed").length, color:"#22c55e" },
                { label:"Completed", value: apptCompleted, color:"#60a5fa" },
                { label:"Cancelled", value: appointments.filter(a=>a.status==="Cancelled").length, color:"#ef4444" },
              ].map(item => (
                <div key={item.label} className="text-center p-4 rounded-xl"
                  style={{ background: `${item.color}08`, border: `1px solid ${item.color}20` }}>
                  <p className="text-3xl font-black" style={{ color: item.color }}>{item.value}</p>
                  <p className="text-xs mt-1" style={{ color: s.subtext }}>{item.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AdminLayout>
  );
}
export default AdminAnalytics;
