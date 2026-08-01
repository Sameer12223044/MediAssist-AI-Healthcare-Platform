import { FaHeartbeat, FaHeart } from "react-icons/fa";

function DashboardFooter() {
  return (
    <footer
      className="mt-8 py-5 px-8 flex flex-col sm:flex-row items-center justify-between gap-2"
      style={{ borderTop: "1px solid rgba(30,58,138,0.2)" }}
    >
      <div className="flex items-center gap-2">
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}
        >
          <FaHeartbeat className="text-white text-xs" />
        </div>
        <span className="text-slate-500 text-xs font-medium">
          MediAssist AI &mdash; v2.1.0
        </span>
      </div>

      <p className="text-slate-600 text-xs flex items-center gap-1">
        Built with <FaHeart className="text-red-500/70 text-xs" /> for better health
      </p>

      <p className="text-slate-600 text-xs">
        &copy; {new Date().getFullYear()} MediAssist AI. All rights reserved.
      </p>
    </footer>
  );
}

export default DashboardFooter;
