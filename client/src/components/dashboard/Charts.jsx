import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: "rgba(9,14,30,0.95)",
      borderColor: "rgba(6,182,212,0.3)",
      borderWidth: 1,
      titleColor: "#f1f5f9",
      bodyColor: "#94a3b8",
      padding: 12,
      cornerRadius: 12,
    },
  },
  scales: {
    x: {
      grid: { color: "rgba(255,255,255,0.04)" },
      ticks: { color: "#475569", font: { size: 11 } },
      border: { display: false },
    },
    y: {
      grid: { color: "rgba(255,255,255,0.04)" },
      ticks: { color: "#475569", font: { size: 11 } },
      border: { display: false },
    },
  },
};

const weeklyData = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  datasets: [
    {
      label: "Health Score",
      data: [88, 90, 87, 92, 91, 94, 94],
      borderColor: "#06b6d4",
      backgroundColor: "rgba(6,182,212,0.08)",
      borderWidth: 2.5,
      pointRadius: 4,
      pointBackgroundColor: "#06b6d4",
      pointBorderColor: "rgba(9,14,30,0.9)",
      pointBorderWidth: 2,
      tension: 0.4,
      fill: true,
    },
  ],
};

const adherenceData = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  datasets: [
    {
      label: "Taken",
      data: [3, 3, 2, 3, 3, 3, 3],
      backgroundColor: "rgba(6,182,212,0.7)",
      borderRadius: 8,
      borderSkipped: false,
    },
    {
      label: "Missed",
      data: [0, 0, 1, 0, 0, 0, 0],
      backgroundColor: "rgba(239,68,68,0.5)",
      borderRadius: 8,
      borderSkipped: false,
    },
  ],
};

function Charts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Weekly Health */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl p-5"
        style={{
          background: "rgba(15,23,42,0.85)",
          border: "1px solid rgba(6,182,212,0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h4 className="text-white font-bold text-base">Weekly Health Analysis</h4>
            <p className="text-slate-500 text-xs mt-0.5">Health score over the past 7 days</p>
          </div>
          <div
            className="px-3 py-1 rounded-full text-xs font-semibold"
            style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}
          >
            +6.8% this week
          </div>
        </div>
        <div style={{ height: 180 }}>
          <Line data={weeklyData} options={chartDefaults} />
        </div>
      </motion.div>

      {/* Medicine Adherence */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="rounded-2xl p-5"
        style={{
          background: "rgba(15,23,42,0.85)",
          border: "1px solid rgba(139,92,246,0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h4 className="text-white font-bold text-base">Medicine Adherence</h4>
            <p className="text-slate-500 text-xs mt-0.5">Doses taken vs missed this week</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: "rgba(6,182,212,0.7)" }} />
              <span className="text-slate-400 text-xs">Taken</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: "rgba(239,68,68,0.5)" }} />
              <span className="text-slate-400 text-xs">Missed</span>
            </div>
          </div>
        </div>
        <div style={{ height: 180 }}>
          <Bar
            data={adherenceData}
            options={{
              ...chartDefaults,
              plugins: { ...chartDefaults.plugins, legend: { display: false } },
            }}
          />
        </div>
      </motion.div>
    </div>
  );
}

export default Charts;
