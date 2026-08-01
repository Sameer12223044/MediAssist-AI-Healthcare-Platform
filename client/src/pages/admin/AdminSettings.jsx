import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  FaSave, FaGlobe, FaEnvelope, FaTwitter, FaInstagram, FaLinkedin,
  FaYoutube, FaSearch, FaShieldAlt, FaPalette, FaCheck, FaSpinner,
  FaPhone, FaMapMarkerAlt, FaImage,
} from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminPageHeader, AdminCard, AdminTabs, FormField } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { settingsDB, activityDB } from "../../utils/adminStorage";
import toast from "react-hot-toast";

/* ── Helpers ─────────────────────────────────────────────────── */
const SETTINGS_KEY = "admin_site_settings_v2";

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /**/ }
  return settingsDB.get();
}

function saveSettings(data) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/* ── Stable field components (defined OUTSIDE the page component) */
function TextInput({ label, value, onChange, placeholder, type = "text", required }) {
  const s  = useThemeStyles();
  const fi = {
    base: {
      width: "100%", background: s.input, border: `1px solid ${s.border}`,
      borderRadius: "0.75rem", padding: "0.65rem 0.9rem", fontSize: "0.85rem",
      color: s.text, outline: "none", transition: "border-color 0.2s",
    },
  };
  return (
    <FormField label={label} required={required}>
      <input
        type={type}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        style={fi.base}
        onFocus={e  => { e.target.style.borderColor = "#06b6d4"; }}
        onBlur={e   => { e.target.style.borderColor = s.border; }}
      />
    </FormField>
  );
}

function TextArea({ label, value, onChange, placeholder, rows = 3 }) {
  const s  = useThemeStyles();
  const fi = {
    base: {
      width: "100%", background: s.input, border: `1px solid ${s.border}`,
      borderRadius: "0.75rem", padding: "0.65rem 0.9rem", fontSize: "0.85rem",
      color: s.text, outline: "none", transition: "border-color 0.2s", resize: "none",
    },
  };
  return (
    <FormField label={label}>
      <textarea
        value={value || ""}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        style={fi.base}
        onFocus={e => { e.target.style.borderColor = "#06b6d4"; }}
        onBlur={e  => { e.target.style.borderColor = s.border; }}
      />
    </FormField>
  );
}

function ColorField({ label, value, onChange }) {
  const s  = useThemeStyles();
  const fi = {
    base: {
      width: "100%", background: s.input, border: `1px solid ${s.border}`,
      borderRadius: "0.75rem", padding: "0.65rem 0.9rem", fontSize: "0.85rem",
      color: s.text, outline: "none", transition: "border-color 0.2s",
    },
  };
  return (
    <FormField label={label}>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value || "#06b6d4"}
          onChange={onChange}
          style={{ width: 44, height: 40, borderRadius: "0.5rem", cursor: "pointer", border: `1px solid ${s.border}`, padding: 2, background: "transparent" }}
        />
        <input
          type="text"
          value={value || "#06b6d4"}
          onChange={onChange}
          placeholder="#06b6d4"
          style={{ ...fi.base, flex: 1 }}
          onFocus={e => { e.target.style.borderColor = "#06b6d4"; }}
          onBlur={e  => { e.target.style.borderColor = s.border; }}
        />
      </div>
    </FormField>
  );
}

/* ── Main Page ─────────────────────────────────────────────────── */
function AdminSettings() {
  const s = useThemeStyles();
  const [tab,     setTab]     = useState("general");
  const [form,    setForm]    = useState(loadSettings);
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);

  // Stable field updater — uses functional setState so it never goes stale
  const update = useCallback((key) => (e) => {
    setForm(prev => ({ ...prev, [key]: e.target.value }));
    setSaved(false);
  }, []);

  const handleSave = useCallback(async () => {
    // Validate required fields
    if (!form.siteName?.trim()) {
      toast.error("Site Name is required.");
      setTab("general");
      return;
    }
    if (form.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) {
      toast.error("Contact email is invalid.");
      setTab("contact");
      return;
    }

    setSaving(true);
    // Simulate async persistence (e.g. API call latency)
    await new Promise(r => setTimeout(r, 400));

    const ok = saveSettings(form);

    if (ok) {
      // Re-read to confirm persistence
      const persisted = loadSettings();
      setForm(persisted);
      activityDB.add("Site settings updated");
      setSaved(true);
      toast.success("✅ Settings saved successfully!");
      setTimeout(() => setSaved(false), 3000);
    } else {
      toast.error("❌ Failed to save settings. Check browser storage.");
    }
    setSaving(false);
  }, [form]);

  const TABS = [
    { key: "general",    label: "General",    icon: <FaGlobe />    },
    { key: "contact",    label: "Contact",    icon: <FaEnvelope /> },
    { key: "social",     label: "Social",     icon: <FaTwitter />  },
    { key: "seo",        label: "SEO",        icon: <FaSearch />   },
    { key: "security",   label: "Security",   icon: <FaShieldAlt />},
    { key: "appearance", label: "Appearance", icon: <FaPalette />  },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-3xl">

        <div className="flex items-center justify-between flex-wrap gap-3">
          <AdminPageHeader
            title="Settings"
            subtitle="All changes are saved to localStorage and persist across refreshes"
          />
          {/* Save button at TOP for instant access */}
          <SaveButton saving={saving} saved={saved} onClick={handleSave} />
        </div>

        <AdminTabs tabs={TABS} active={tab} onChange={setTab} />

        {/* ── GENERAL ─────────────────────────────────────────── */}
        {tab === "general" && (
          <AdminCard title="Site Information" subtitle="Basic platform details">
            <div className="space-y-4">
              <TextInput label="Site Name"   value={form.siteName}   onChange={update("siteName")}   placeholder="MediAssist AI"                         required />
              <TextInput label="Tagline"     value={form.tagline}    onChange={update("tagline")}    placeholder="Your AI-Powered Health Companion" />
              <TextInput label="Logo URL"    value={form.logoUrl}    onChange={update("logoUrl")}    placeholder="https://example.com/logo.png" />
              <TextInput label="Favicon URL" value={form.faviconUrl} onChange={update("faviconUrl")} placeholder="https://example.com/favicon.ico" />

              {/* Logo preview */}
              {form.logoUrl && (
                <div className="p-3 rounded-xl flex items-center gap-3" style={{ background: s.row, border: `1px solid ${s.border}` }}>
                  <FaImage style={{ color: s.muted }} />
                  <span className="text-xs font-semibold" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>Logo Preview</span>
                  <img src={form.logoUrl} alt="Logo" className="h-8 object-contain rounded"
                    onError={e => { e.target.style.display = "none"; }} />
                </div>
              )}
            </div>
          </AdminCard>
        )}

        {/* ── CONTACT ─────────────────────────────────────────── */}
        {tab === "contact" && (
          <AdminCard title="Contact Details" subtitle="Public-facing contact information">
            <div className="space-y-4">
              <TextInput label="Contact Email"  value={form.contactEmail}  onChange={update("contactEmail")}  placeholder="admin@mediassist.ai"   type="email" />
              <TextInput label="Phone Number"   value={form.contactPhone}  onChange={update("contactPhone")}  placeholder="+91 98765 00000" />
              <TextArea  label="Office Address" value={form.address}       onChange={update("address")}       placeholder="Connaught Place, New Delhi 110001" rows={3} />
            </div>
          </AdminCard>
        )}

        {/* ── SOCIAL ──────────────────────────────────────────── */}
        {tab === "social" && (
          <AdminCard title="Social Media Links" subtitle="Platform social profiles">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <FaTwitter className="flex-shrink-0 text-lg" style={{ color: "#1da1f2" }} />
                <TextInput label="Twitter / X" value={form.twitter}   onChange={update("twitter")}   placeholder="https://twitter.com/mediassist" />
              </div>
              <div className="flex items-center gap-3">
                <FaInstagram className="flex-shrink-0 text-lg" style={{ color: "#e1306c" }} />
                <TextInput label="Instagram"   value={form.instagram} onChange={update("instagram")} placeholder="https://instagram.com/mediassist" />
              </div>
              <div className="flex items-center gap-3">
                <FaLinkedin className="flex-shrink-0 text-lg" style={{ color: "#0077b5" }} />
                <TextInput label="LinkedIn"    value={form.linkedin}  onChange={update("linkedin")}  placeholder="https://linkedin.com/company/mediassist" />
              </div>
              <div className="flex items-center gap-3">
                <FaYoutube className="flex-shrink-0 text-lg" style={{ color: "#ff0000" }} />
                <TextInput label="YouTube"     value={form.youtube}   onChange={update("youtube")}   placeholder="https://youtube.com/@mediassist" />
              </div>
            </div>
          </AdminCard>
        )}

        {/* ── SEO ─────────────────────────────────────────────── */}
        {tab === "seo" && (
          <AdminCard title="SEO Configuration" subtitle="Search engine optimisation metadata">
            <div className="space-y-4">
              <TextInput label="SEO Page Title"       value={form.seoTitle}       onChange={update("seoTitle")}       placeholder="MediAssist AI — Smart Healthcare" />
              <TextArea  label="Meta Description"     value={form.seoDescription} onChange={update("seoDescription")} placeholder="AI-powered healthcare platform for symptom checking and health management." rows={3} />
              <TextArea  label="Keywords (comma-sep)" value={form.seoKeywords}    onChange={update("seoKeywords")}    placeholder="healthcare, AI doctor, symptom checker, medicine reminder" rows={2} />

              {/* Character counts */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl" style={{ background: s.row, border: `1px solid ${s.border}` }}>
                  <p className="text-xs font-bold mb-0.5" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>Title Length</p>
                  <p className="text-lg font-black" style={{ color: (form.seoTitle?.length || 0) > 60 ? "#ef4444" : "#22c55e" }}>
                    {form.seoTitle?.length || 0} / 60
                  </p>
                </div>
                <div className="p-3 rounded-xl" style={{ background: s.row, border: `1px solid ${s.border}` }}>
                  <p className="text-xs font-bold mb-0.5" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>Description Length</p>
                  <p className="text-lg font-black" style={{ color: (form.seoDescription?.length || 0) > 160 ? "#ef4444" : "#22c55e" }}>
                    {form.seoDescription?.length || 0} / 160
                  </p>
                </div>
              </div>
            </div>
          </AdminCard>
        )}

        {/* ── SECURITY ────────────────────────────────────────── */}
        {tab === "security" && (
          <AdminCard title="Security Settings" subtitle="Authentication and session configuration">
            <div className="space-y-4">
              <FormField label="Session Timeout (minutes)">
                <input
                  type="number"
                  value={form.sessionTimeout || 60}
                  onChange={update("sessionTimeout")}
                  min={15} max={480} step={15}
                  style={{
                    width: "100%", background: s.input, border: `1px solid ${s.border}`,
                    borderRadius: "0.75rem", padding: "0.65rem 0.9rem", fontSize: "0.85rem",
                    color: s.text, outline: "none",
                  }}
                  onFocus={e => { e.target.style.borderColor = "#06b6d4"; }}
                  onBlur={e  => { e.target.style.borderColor = s.border; }}
                />
              </FormField>
              <p className="text-xs" style={{ color: s.isDark ? "#64748b" : s.muted }}>Range: 15 – 480 minutes. Default: 60 minutes.</p>

              {/* Credentials info panel */}
              <div className="p-4 rounded-xl" style={{ background: s.row, border: `1px solid ${s.border}` }}>
                <p className="text-sm font-bold mb-2" style={{ color: s.text }}>Demo Login Credentials</p>
                <div className="space-y-2 text-xs" style={{ color: s.isDark ? "#cbd5e1" : s.subtext }}>
                  {[
                    { role: "Admin",  email: "admin@mediassist.ai",  password: "Admin@123",  color: "#06b6d4" },
                    { role: "Editor", email: "editor@mediassist.ai", password: "Editor@123", color: "#22c55e" },
                  ].map(c => (
                    <div key={c.role} className="flex items-center justify-between p-2 rounded-lg" style={{ background: `${c.color}0c` }}>
                      <span className="font-bold" style={{ color: c.color }}>{c.role}</span>
                      <span>{c.email}</span>
                      <span className="font-mono">{c.password}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </AdminCard>
        )}

        {/* ── APPEARANCE ──────────────────────────────────────── */}
        {tab === "appearance" && (
          <AdminCard title="Appearance" subtitle="Visual customisation options">
            <div className="space-y-4">
              <ColorField
                label="Primary Brand Color"
                value={form.primaryColor}
                onChange={update("primaryColor")}
              />
              {/* Color preview swatch */}
              <div className="p-4 rounded-xl flex items-center gap-4" style={{ background: `${form.primaryColor || "#06b6d4"}15`, border: `1px solid ${form.primaryColor || "#06b6d4"}40` }}>
                <div className="w-10 h-10 rounded-xl flex-shrink-0" style={{ background: form.primaryColor || "#06b6d4" }} />
                <div>
                  <p className="font-bold text-sm" style={{ color: s.text }}>Brand Color Preview</p>
                  <p className="text-xs" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>{form.primaryColor || "#06b6d4"}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl flex items-center justify-between" style={{ background: s.row, border: `1px solid ${s.border}` }}>
                <div>
                  <p className="font-semibold text-sm" style={{ color: s.text }}>Dark / Light Mode</p>
                  <p className="text-xs mt-0.5" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>Toggle using the 🌙 button in the top navigation bar</p>
                </div>
                <div className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: "rgba(6,182,212,0.12)", color: "#06b6d4" }}>Navbar</div>
              </div>
            </div>
          </AdminCard>
        )}

        {/* ── Save button (bottom) ─────────────────────────────── */}
        <div className="flex justify-end pt-2">
          <SaveButton saving={saving} saved={saved} onClick={handleSave} large />
        </div>

      </motion.div>
    </AdminLayout>
  );
}

/* ── Save Button component ───────────────────────────────────── */
function SaveButton({ saving, saved, onClick, large }) {
  const size = large ? "px-8 py-3.5 text-sm" : "px-5 py-2.5 text-xs";
  return (
    <motion.button
      onClick={onClick}
      disabled={saving}
      whileHover={saving ? {} : { scale: 1.02 }}
      whileTap={saving ? {} : { scale: 0.97 }}
      className={`flex items-center gap-2 ${size} rounded-xl font-bold text-white transition-all`}
      style={{
        background: saved
          ? "linear-gradient(135deg,#22c55e,#16a34a)"
          : saving
            ? "rgba(6,182,212,0.4)"
            : "linear-gradient(135deg,#06b6d4,#3b82f6)",
        boxShadow: saved
          ? "0 4px 15px rgba(34,197,94,0.3)"
          : saving
            ? "none"
            : "0 4px 15px rgba(6,182,212,0.3)",
        cursor: saving ? "not-allowed" : "pointer",
        opacity: saving ? 0.8 : 1,
      }}
    >
      {saving ? (
        <><FaSpinner className="animate-spin" /> Saving…</>
      ) : saved ? (
        <><FaCheck /> Saved!</>
      ) : (
        <><FaSave /> Save Settings</>
      )}
    </motion.button>
  );
}

export default AdminSettings;
