import { FaBell, FaSearch } from "react-icons/fa";

function Navbar() {
  const today = new Date();

  const date = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="fixed left-72 right-0 top-0 h-20 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800 z-40">

      <div className="h-full px-8 flex items-center justify-between">

        <div className="relative w-96">

          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            placeholder="Search..."
            className="w-full h-12 rounded-xl bg-slate-900 border border-slate-700 pl-12 pr-4 text-white outline-none focus:border-cyan-400"
          />

        </div>

        <div className="flex items-center gap-6">

          <div className="text-right">

            <h2 className="text-white font-bold">
              Sameer Chauhan
            </h2>

            <p className="text-slate-400 text-sm">
              {date}
            </p>

          </div>

          <button className="relative">

            <FaBell className="text-white text-2xl" />

            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>

          </button>

          <img
            src="https://i.pravatar.cc/150"
            className="w-12 h-12 rounded-full border-2 border-cyan-400"
            alt=""
          />

        </div>

      </div>

    </header>
  );
}

export default Navbar;