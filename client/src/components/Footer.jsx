import { Link } from "react-router-dom";
import { FaHeartbeat, FaTwitter, FaLinkedin, FaGithub, FaHeart } from "react-icons/fa";

const links = {
  Product: ["Features", "How It Works", "Pricing", "Changelog", "Roadmap"],
  Company: ["About", "Blog", "Careers", "Press", "Contact"],
  Legal: ["Privacy Policy", "Terms of Service", "HIPAA Compliance", "Cookie Policy"],
  Support: ["Documentation", "Help Center", "Community", "Status", "API"],
};

function Footer() {
  return (
    <footer
      className="border-t pt-20 pb-10"
      style={{ borderColor: "rgba(30,58,138,0.3)" }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-5">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                  boxShadow: "0 4px 15px rgba(6,182,212,0.35)",
                }}
              >
                <FaHeartbeat className="text-white text-lg" />
              </div>
              <div>
                <span className="text-white font-black text-xl">
                  Medi
                  <span
                    style={{
                      background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Assist AI
                  </span>
                </span>
              </div>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              The world's most advanced AI healthcare platform. Empowering millions to take
              control of their health with cutting-edge artificial intelligence.
            </p>
            <div className="flex gap-3">
              {[
                { icon: <FaTwitter />, href: "#", label: "Twitter" },
                { icon: <FaLinkedin />, href: "#", label: "LinkedIn" },
                { icon: <FaGithub />, href: "#", label: "GitHub" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all duration-200"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-white font-bold text-sm mb-5 uppercase tracking-wider">
                {category}
              </h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-slate-400 hover:text-white text-sm transition-colors duration-200"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t"
          style={{ borderColor: "rgba(30,58,138,0.2)" }}
        >
          <p className="text-slate-500 text-sm">
            © 2024 MediAssist AI. All rights reserved.
          </p>
          <p className="text-slate-500 text-sm flex items-center gap-1">
            Made with <FaHeart className="text-red-500 text-xs" /> for better health
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
