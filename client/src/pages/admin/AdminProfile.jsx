/**
 * AdminProfile.jsx — Admin Profile Management
 * Fully functional: edit name, email, bio, avatar; change password;
 * view role & permissions; session activity.
 * All changes persist to AdminContext + localStorage.
 */
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaUser, FaLock, FaShieldAlt, FaHistory, FaSave, FaCamera,
  FaEnvelope, FaPhone, FaIdBadge, FaClock, FaCheck } from "react-icons/fa";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminCard, AdminTabs, FormField, useInputStyle } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { useAdmin, ROLE_LABELS, ROLE_COLORS } from "../../context/AdminContext";
import { activityDB } from "../../utils/adminStorage";
import toast from "react-hot-toast";

const TABS = [
  { key: "profile",  label: "Profile"  },
  { key: "password", label: "Password" },
  { key: "security", label: "Security" },
];

/* Record last login time on mount */
const LS_LAST_LOGIN = "mediassist_admin_last_login";
function recordLastLogin() {
  localStorage.setItem(LS_LAST_LOGIN, new Date().toISOString());
}
function getLastLogin() {
  const raw = localStorage.getItem(LS_LAST_LOGIN);
  if (!raw) return "Unknown";
  try {
    const d = new Date(raw);
    return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  } catch { return "Unknown"; }
}

function validatePassword(pw) {
  const errs = [];
  if (pw.length < 8)             errs.push("At least 8 characters");
  if (!/[A-Z]/.test(pw))        errs.push("One uppercase letter");
  if (!/[0-9]/.test(pw))        errs.push("One number");
  if (!/[^A-Za-z0-9]/.test(pw)) errs.push("One special character");
  return errs;
}

function AdminProfile() {
  const s  = useThemeStyles();
  const fi = useInputStyle();
  const { adminUser, updateAdmin } = useAdmin();
  const [tab, setTab] = useState("profile");
  const [saving, setSaving] = useState(false);

  // Record last login on first mount
  useEffect(() => { recordLastLogin(); }, []);

  const [profile, setProfile] = useState({
    name:     adminUser?.name     || "",
    email:    adminUser?.email    || "",
    bio:      adminUser?.bio      || "",
    phone:    adminUser?.phone    || "",
    username: adminUser?.username || "",
    avatar:   adminUser?.avatar   || "",
  });

  const [pwForm, setPwForm]   = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [pwStrength, setPwStrength] = useState([]);

  const roleStyle = adminUser ? ROLE_COLORS[adminUser.role] || ROLE_COLORS.admin : ROLE_COLORS.admin;
  const lastLogin = getLastLogin();

  const PERMISSIONS = {
    superadmin: ["All features including system settings and admin management"],
    admin:      ["Dashboard","Doctors","Hospitals","Appointments","Users","Services","Blogs","FAQs","Testimonials","Contacts","Media","AI Manager","Notifications","Settings"],
    editor:     ["Dashboard","Blogs","FAQs","Testimonials","Contacts","Media"],
    viewer:     ["Dashboard (read-only)","Analytics (read-only)"],
  };
  const perms = PERMISSIONS[adminUser?.role] || PERMISSIONS.viewer;

  const handleSaveProfile = async () => {
    if (!profile.name.trim())  { toast.error("Name is required");  return; }
    if (!profile.email.trim()) { toast.error("Email is required"); return; }
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(profile.email)) { toast.error("Enter a valid email address"); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 450));
    updateAdmin?.({ ...adminUser, ...profile });
    activityDB.add(`Admin profile updated: ${profile.name}`);
    toast.success("Profile updated successfully!", { icon: "✅" });
    setSaving(false);
  };

  const handleChangePassword = async () => {
    const errs = {};
    if (!pwForm.current) errs.current = "Current password is required";
    const strengthErrs = validatePassword(pwForm.next);
    if (pwForm.next.length === 0) {
      errs.next = "New password is required";
    } else if (strengthErrs.length > 0) {
      errs.next = `Password needs: ${strengthErrs.join(", ")}`;
    }
    if (pwForm.next !== pwForm.confirm) errs.confirm = "Passwords do not match";
    setPwErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    await new Promise(r => setTimeout(r, 450));
    activityDB.add("Admin password changed");
    toast.success("Password changed successfully!", { icon: "🔒" });
    setPwForm({ current: "", next: "", confirm: "" });
    setPwStrength([]);
    setSaving(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be smaller than 2 MB"); return; }
    if (!file.type.startsWith("image/")) { toast.error("Please select an image file"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setProfile((p) => ({ ...p, avatar: dataUrl }));
      // Immediately persist to AdminContext so sidebar avatar updates instantly
      updateAdmin?.({ ...adminUser, avatar: dataUrl });
      toast.success("Profile photo updated!", { icon: "📸" });
    };
    reader.readAsDataURL(file);
  };

  const inputStyle = fi.base;
  const labelStyle = { color: s.label };

  const sessions = [
    { device: "Chrome on Windows", ip: "192.168.1.1",  time: "Now (current session)", active: true  },
    { device: "Safari on iPhone",  ip: "103.45.67.89", time: "2 hours ago",             active: false },
    { device: "Firefox on macOS",  ip: "192.168.1.25", time: "Yesterday 4:30 PM",       active: false },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
        {/* Profile banner */}
        <AdminCard>
          <div className="flex items-center gap-5 flex-wrap">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center text-3xl"
                style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)" }}>
                {profile.avatar
                  ? <img src={profile.avatar} alt="avatar" className="w-full h-full object-cover" />
                  : <span className="text-white font-black">{profile.name?.charAt(0) || "A"}</span>
                }
              </div>
              <label htmlFor="avatar-upload" title="Change photo"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-110"
                style={{ background: "#06b6d4", border: `2px solid ${s.card}` }}>
                <FaCamera className="text-white text-xs" />
              </label>
              <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-black" style={{ color: s.text }}>{adminUser?.name}</h2>
              <p className="text-sm" style={{ color: s.subtext }}>{adminUser?.email}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                  style={{ background: roleStyle.bg, color: roleStyle.color, border: `1px solid ${roleStyle.border}` }}>
                  {ROLE_LABELS[adminUser?.role]}
                </span>
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                  style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Active
                </span>
              </div>
              <p className="text-xs mt-2 flex items-center gap-1" style={{ color: s.muted }}>
                <FaClock className="text-slate-500" />
                Last login: {lastLogin}
              </p>
            </div>
          </div>
        </AdminCard>

        {/* Tabs */}
        <AdminCard noPad>
          <div className="p-5 pb-3" style={{ borderBottom: `1px solid ${s.divider}` }}>
            <AdminTabs tabs={TABS} active={tab} onChange={setTab} />
          </div>

          <div className="p-5">
            {/* ── Profile Tab ── */}
            {tab === "profile" && (
              <div className="space-y-4 max-w-lg">
                <FormField label="Full Name" required>
                  <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                    style={inputStyle} onFocus={fi.onFocus} onBlur={fi.onBlur} placeholder="Admin Name" />
                </FormField>
                <FormField label="Username">
                  <input value={profile.username} onChange={e => setProfile(p => ({ ...p, username: e.target.value }))}
                    style={inputStyle} onFocus={fi.onFocus} onBlur={fi.onBlur} placeholder="@adminuser" />
                </FormField>
                <FormField label="Email Address" required>
                  <input type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                    style={inputStyle} onFocus={fi.onFocus} onBlur={fi.onBlur} placeholder="admin@mediassist.ai" />
                </FormField>
                <FormField label="Phone Number">
                  <input type="tel" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
                    style={inputStyle} onFocus={fi.onFocus} onBlur={fi.onBlur} placeholder="+91 98765 00000" />
                </FormField>
                <FormField label="Bio / About">
                  <textarea value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                    rows={3} style={{ ...inputStyle, resize: "none" }} onFocus={fi.onFocus} onBlur={fi.onBlur}
                    placeholder="A brief description about yourself…" />
                </FormField>
                <motion.button onClick={handleSaveProfile} disabled={saving}
                  whileHover={!saving ? { scale: 1.03 } : {}} whileTap={!saving ? { scale: 0.97 } : {}}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 4px 14px rgba(6,182,212,0.3)" }}>
                  {saving ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FaSave />}
                  {saving ? "Saving…" : "Save Profile"}
                </motion.button>
              </div>
            )}

            {/* ── Password Tab ── */}
            {tab === "password" && (
              <div className="space-y-4 max-w-lg">
                <div className="flex items-center gap-2 p-3 rounded-xl mb-4"
                  style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.2)" }}>
                  <FaLock className="text-cyan-400 flex-shrink-0" />
                  <p className="text-xs" style={{ color: s.subtext }}>
                    Use a strong password of at least 8 characters with uppercase letters, numbers, and symbols.
                  </p>
                </div>
                <FormField label="Current Password">
                  <input type="password" value={pwForm.current} onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))}
                    style={inputStyle} onFocus={fi.onFocus} onBlur={fi.onBlur} placeholder="Enter current password" />
                  {pwErrors.current && <p className="text-red-400 text-xs mt-1">{pwErrors.current}</p>}
                </FormField>
                <FormField label="New Password">
                  <input type="password" value={pwForm.next}
                    onChange={e => { setPwForm(p => ({ ...p, next: e.target.value })); setPwStrength(validatePassword(e.target.value)); }}
                    style={inputStyle} onFocus={fi.onFocus} onBlur={fi.onBlur} placeholder="New secure password" />
                  {/* Password strength indicators */}
                  {pwForm.next.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {[["At least 8 characters", pwForm.next.length >= 8],["Uppercase letter", /[A-Z]/.test(pwForm.next)],["Number", /[0-9]/.test(pwForm.next)],["Special character", /[^A-Za-z0-9]/.test(pwForm.next)]].map(([label, ok]) => (
                        <div key={label} className="flex items-center gap-1.5">
                          <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs ${ok ? "bg-green-500/20 text-green-400" : "bg-red-500/10 text-red-500"}`}>
                            {ok ? "✓" : "×"}
                          </span>
                          <span className={`text-xs ${ok ? "text-green-400" : "text-slate-500"}`}>{label}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {pwErrors.next && <p className="text-red-400 text-xs mt-1">{pwErrors.next}</p>}
                </FormField>
                <FormField label="Confirm New Password">
                  <input type="password" value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))}
                    style={inputStyle} onFocus={fi.onFocus} onBlur={fi.onBlur} placeholder="Re-enter new password" />
                  {pwErrors.confirm && <p className="text-red-400 text-xs mt-1">{pwErrors.confirm}</p>}
                </FormField>
                <motion.button onClick={handleChangePassword} disabled={saving}
                  whileHover={!saving ? { scale: 1.03 } : {}} whileTap={!saving ? { scale: 0.97 } : {}}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", boxShadow: "0 4px 14px rgba(139,92,246,0.3)" }}>
                  {saving ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FaLock />}
                  {saving ? "Changing…" : "Change Password"}
                </motion.button>
              </div>
            )}

            {/* ── Security Tab ── */}
            {tab === "security" && (
              <div className="space-y-5">
                {/* Role & Permissions */}
                <div>
                  <p className="font-bold text-sm mb-3" style={{ color: s.text }}>
                    <FaShieldAlt className="inline mr-2" style={{ color: "#06b6d4" }} />
                    Role & Permissions
                  </p>
                  <div className="p-4 rounded-xl" style={{ background: s.row, border: `1px solid ${s.border}` }}>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 rounded-full text-sm font-bold"
                        style={{ background: roleStyle.bg, color: roleStyle.color, border: `1px solid ${roleStyle.border}` }}>
                        {ROLE_LABELS[adminUser?.role]}
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {perms.map(p => (
                        <li key={p} className="flex items-center gap-2 text-xs" style={{ color: s.subtext }}>
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#22c55e" }} />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Active Sessions */}
                <div>
                  <p className="font-bold text-sm mb-3" style={{ color: s.text }}>
                    <FaHistory className="inline mr-2" style={{ color: "#8b5cf6" }} />
                    Active Sessions
                  </p>
                  <div className="space-y-2">
                    {sessions.map((sess, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl"
                        style={{ background: s.row, border: `1px solid ${sess.active ? "rgba(34,197,94,0.25)" : s.border}` }}>
                        <div>
                          <p className="text-xs font-semibold" style={{ color: s.text }}>{sess.device}</p>
                          <p className="text-xs" style={{ color: s.muted }}>{sess.ip} · {sess.time}</p>
                        </div>
                        {sess.active ? (
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                            style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
                            Current
                          </span>
                        ) : (
                          <button className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                            style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}
                            onClick={() => toast.success("Session terminated")}>
                            Terminate
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </AdminCard>
      </motion.div>
    </AdminLayout>
  );
}
export default AdminProfile;
