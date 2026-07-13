import {
  FaHome,
  FaRobot,
  FaPills,
  FaChartLine,
  FaUser,
  FaSignOutAlt,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";

const menuItems = [
  {
    title: "Dashboard",
    icon: <FaHome />,
    path: "/dashboard",
  },
  {
    title: "AI Checker",
    icon: <FaRobot />,
    path: "/symptom-checker",
  },
  {
    title: "Medicine Reminder",
    icon: <FaPills />,
    path: "/reminder",
  },
  {
    title: "Health Reports",
    icon: <FaChartLine />,
    path: "/reports",
  },
  {
    title: "Profile",
    icon: <FaUser />,
    path: "/profile",
  },
];

function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 h-screen w-72 bg-slate-950 border-r border-slate-800 flex flex-col">

      {/* Logo */}

      <div className="px-8 py-8 border-b border-slate-800">

        <h1 className="text-4xl font-black text-white">

          MediAssist

          <span className="text-cyan-400"> AI</span>

        </h1>

        <p className="text-slate-400 mt-2">
          AI Healthcare Platform
        </p>

      </div>

      {/* Navigation */}

      <nav className="flex-1 px-5 py-8">

        <div className="space-y-2">

          {menuItems.map((item) => (

            <NavLink
              key={item.title}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300
                ${
                  isActive
                    ? "bg-cyan-500 text-white shadow-lg"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >

              <span className="text-xl">

                {item.icon}

              </span>

              <span className="font-semibold">

                {item.title}

              </span>

            </NavLink>

          ))}

        </div>

      </nav>

      {/* Logout */}

      <div className="p-5 border-t border-slate-800">

        <button
          className="w-full flex items-center justify-center gap-3 bg-red-500 hover:bg-red-600 text-white py-4 rounded-2xl font-semibold transition"
        >

          <FaSignOutAlt />

          Logout

        </button>

      </div>

    </aside>
  );
}

export default Sidebar;