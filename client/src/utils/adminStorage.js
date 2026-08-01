/**
 * adminStorage.js — Extended localStorage CRUD layer
 * Covers: Doctors, Hospitals, Blogs, FAQs, Testimonials,
 *         Contacts, Users, Appointments, Services, AI, Notifications, Settings
 */

/* ── helpers ─────────────────────────────────────────────── */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const now = () => new Date().toISOString();

function read(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  } catch { return seed; }
}
function write(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { /**/ }
}

/* ── Generic CRUD factory ────────────────────────────────── */
function makeCRUD(lsKey, seedData) {
  const getAll = () => read(lsKey, seedData);
  const add    = (item) => { const next = [{ id: uid(), createdAt: now(), ...item }, ...getAll()]; write(lsKey, next); return next; };
  const update = (id, changes) => { const next = getAll().map((r) => r.id === id ? { ...r, ...changes, updatedAt: now() } : r); write(lsKey, next); return next; };
  const remove = (id) => { const next = getAll().filter((r) => r.id !== id); write(lsKey, next); return next; };
  const bulkRemove = (ids) => { const next = getAll().filter((r) => !ids.includes(r.id)); write(lsKey, next); return next; };
  return { getAll, add, update, remove, bulkRemove };
}

/* ═══════════════════════════════════════════════════════════
   SEED DATA
═══════════════════════════════════════════════════════════ */

const SEED_DOCTORS = [
  { id: uid(), name: "Dr. Anjali Sharma",  specialty: "Cardiology",   hospital: "AIIMS New Delhi",      city: "New Delhi",  phone: "+91 98100 11111", rating: 4.9, available: true,  photo: "https://i.pravatar.cc/150?img=49", status: "Active",   experience: 12, consultFee: 800, createdAt: now() },
  { id: uid(), name: "Dr. Rajesh Kumar",   specialty: "Neurology",    hospital: "Fortis Hospital",       city: "Bengaluru",  phone: "+91 98100 22222", rating: 4.8, available: true,  photo: "https://i.pravatar.cc/150?img=68", status: "Active",   experience: 15, consultFee: 900, createdAt: now() },
  { id: uid(), name: "Dr. Priya Nair",     specialty: "Dermatology",  hospital: "Apollo Hospitals",      city: "Mumbai",     phone: "+91 98100 33333", rating: 4.7, available: false, photo: "https://i.pravatar.cc/150?img=47", status: "Inactive", experience: 9,  consultFee: 700, createdAt: now() },
  { id: uid(), name: "Dr. Vikram Singh",   specialty: "Orthopedics",  hospital: "Medanta",               city: "Gurugram",   phone: "+91 98100 44444", rating: 4.6, available: true,  photo: "https://i.pravatar.cc/150?img=52", status: "Active",   experience: 18, consultFee: 1000, createdAt: now() },
  { id: uid(), name: "Dr. Sunita Rao",     specialty: "Pediatrics",   hospital: "Narayana Health",       city: "Hyderabad",  phone: "+91 98100 55555", rating: 4.9, available: true,  photo: "https://i.pravatar.cc/150?img=45", status: "Active",   experience: 11, consultFee: 600, createdAt: now() },
  { id: uid(), name: "Dr. Arun Mehta",     specialty: "Oncology",     hospital: "Max Super Speciality",  city: "New Delhi",  phone: "+91 98100 66666", rating: 4.8, available: false, photo: "https://i.pravatar.cc/150?img=60", status: "Active",   experience: 20, consultFee: 1200, createdAt: now() },
];

const SEED_HOSPITALS = [
  { id: uid(), name: "AIIMS New Delhi",          city: "New Delhi",  type: "Government", phone: "+91 11 2659 3308", beds: 2478, rating: 4.9, status: "Active", image: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=400&q=80", createdAt: now() },
  { id: uid(), name: "Apollo Hospitals",         city: "Mumbai",     type: "Private",    phone: "+91 22 6620 0000", beds: 1800, rating: 4.8, status: "Active", image: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=400&q=80", createdAt: now() },
  { id: uid(), name: "Fortis Hospital",          city: "Bengaluru",  type: "Private",    phone: "+91 80 6621 4444", beds: 1200, rating: 4.7, status: "Active", image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400&q=80", createdAt: now() },
  { id: uid(), name: "Medanta — The Medicity",  city: "Gurugram",   type: "Private",    phone: "+91 124 441 4141", beds: 1250, rating: 4.6, status: "Active", image: "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=400&q=80", createdAt: now() },
  { id: uid(), name: "Narayana Health",          city: "Hyderabad",  type: "Private",    phone: "+91 40 3350 0000", beds: 2000, rating: 4.5, status: "Active", image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400&q=80", createdAt: now() },
];

const SEED_BLOGS = [
  { id: uid(), title: "Understanding AI in Modern Healthcare",     author: "Dr. Anjali Sharma", category: "AI & Tech",    status: "Published", views: 3420, image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&q=80", publishedAt: "2024-06-15", createdAt: now() },
  { id: uid(), title: "Top 10 Heart-Healthy Foods for Indians",   author: "Dr. Rajesh Kumar",  category: "Nutrition",    status: "Published", views: 5811, image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&q=80", publishedAt: "2024-07-01", createdAt: now() },
  { id: uid(), title: "Managing Diabetes with Smart Technology",  author: "Dr. Sunita Rao",    category: "Diabetes",     status: "Draft",     views: 0,    image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=400&q=80", publishedAt: null, createdAt: now() },
  { id: uid(), title: "Telemedicine: Future of Consultations",    author: "Admin",             category: "Telemedicine", status: "Published", views: 2109, image: "https://images.unsplash.com/photo-1576669801775-ff43c5ab079d?w=400&q=80", publishedAt: "2024-07-10", createdAt: now() },
  { id: uid(), title: "Mental Health in the Post-COVID Era",      author: "Dr. Priya Nair",    category: "Mental Health",status: "Draft",     views: 0,    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&q=80", publishedAt: null, createdAt: now() },
];

const SEED_FAQS = [
  { id: uid(), question: "Is MediAssist AI a replacement for a real doctor?", answer: "No. MediAssist AI is designed to assist and educate, not replace professional medical care.",  category: "General",  order: 1, status: "Active", createdAt: now() },
  { id: uid(), question: "How accurate is the AI symptom checker?",           answer: "Our AI achieves 94%+ accuracy, validated against clinical datasets.",                            category: "AI",       order: 2, status: "Active", createdAt: now() },
  { id: uid(), question: "Is my health data secure?",                         answer: "Yes. All data is encrypted with AES-256 and stored in HIPAA-compliant servers.",                category: "Security", order: 3, status: "Active", createdAt: now() },
  { id: uid(), question: "Can I share reports with my doctor?",               answer: "Yes. Generate PDF reports and share them directly via email or WhatsApp.",                      category: "Reports",  order: 4, status: "Active", createdAt: now() },
  { id: uid(), question: "Does MediAssist work offline?",                     answer: "Core features require internet. Saved records are accessible offline.",                          category: "General",  order: 5, status: "Active", createdAt: now() },
];

const SEED_TESTIMONIALS = [
  { id: uid(), name: "Priya Sharma",    role: "Healthcare Administrator", rating: 5, text: "MediAssist AI reduced unnecessary ER visits by 30% across our clinic network.", avatar: "https://i.pravatar.cc/80?img=47", status: "Published", createdAt: now() },
  { id: uid(), name: "Rahul Verma",     role: "Software Engineer, 32",    rating: 5, text: "Smart reminders transformed my daily health routine. My doctor is impressed!",   avatar: "https://i.pravatar.cc/80?img=68", status: "Published", createdAt: now() },
  { id: uid(), name: "Dr. Meena Iyer", role: "General Practitioner",     rating: 5, text: "When patients come with their MediAssist history, I diagnose faster.",           avatar: "https://i.pravatar.cc/80?img=45", status: "Published", createdAt: now() },
  { id: uid(), name: "Suresh Babu",    role: "Retired Teacher, 67",      rating: 4, text: "I was skeptical but MediAssist is easy to use. It's like a doctor in my phone!", avatar: "https://i.pravatar.cc/80?img=60", status: "Pending",   createdAt: now() },
];

const SEED_CONTACTS = [
  { id: uid(), name: "Amit Patel",  email: "amit@example.com",  subject: "Partnership Inquiry", message: "We'd like to integrate MediAssist into our hospital system.",  read: false, replied: false, createdAt: now() },
  { id: uid(), name: "Sara Khan",   email: "sara@example.com",  subject: "Billing Issue",       message: "I was charged twice for my premium subscription.",              read: true,  replied: true,  createdAt: now() },
  { id: uid(), name: "Dr. Lal",    email: "lal@clinic.in",     subject: "Feature Request",     message: "Can you add a prescription management module?",                 read: false, replied: false, createdAt: now() },
  { id: uid(), name: "Neha Gupta", email: "neha@mail.com",     subject: "Account Deletion",    message: "Please delete my account and all associated data.",             read: true,  replied: false, createdAt: now() },
];

const SEED_USERS = [
  { id: uid(), name: "Rohan Sharma",  email: "rohan@example.com",  role: "user",    status: "Active",    avatar: "https://i.pravatar.cc/60?img=12", joinedAt: "2024-01-15", lastLogin: "2024-07-20", createdAt: now() },
  { id: uid(), name: "Ananya Singh",  email: "ananya@example.com", role: "user",    status: "Active",    avatar: "https://i.pravatar.cc/60?img=35", joinedAt: "2024-02-20", lastLogin: "2024-07-19", createdAt: now() },
  { id: uid(), name: "Kiran Rao",     email: "kiran@example.com",  role: "user",    status: "Suspended", avatar: "https://i.pravatar.cc/60?img=27", joinedAt: "2024-03-10", lastLogin: "2024-06-01", createdAt: now() },
  { id: uid(), name: "Pooja Mehta",   email: "pooja@example.com",  role: "premium", status: "Active",    avatar: "https://i.pravatar.cc/60?img=44", joinedAt: "2024-04-05", lastLogin: "2024-07-21", createdAt: now() },
  { id: uid(), name: "Aditya Kumar",  email: "aditya@example.com", role: "premium", status: "Active",    avatar: "https://i.pravatar.cc/60?img=57", joinedAt: "2024-05-12", lastLogin: "2024-07-18", createdAt: now() },
  { id: uid(), name: "Sneha Patel",   email: "sneha@example.com",  role: "user",    status: "Active",    avatar: "https://i.pravatar.cc/60?img=41", joinedAt: "2024-06-01", lastLogin: "2024-07-15", createdAt: now() },
];

const SEED_APPOINTMENTS = [
  { id: uid(), patientName: "Rohan Sharma",  doctor: "Dr. Anjali Sharma", department: "Cardiology",  date: "2024-07-22", time: "10:00 AM", status: "Confirmed",  type: "In-Person", notes: "",                       createdAt: now() },
  { id: uid(), patientName: "Ananya Singh",  doctor: "Dr. Sunita Rao",   department: "Pediatrics",  date: "2024-07-22", time: "11:30 AM", status: "Pending",    type: "Online",    notes: "Child has fever",          createdAt: now() },
  { id: uid(), patientName: "Pooja Mehta",   doctor: "Dr. Rajesh Kumar",  department: "Neurology",   date: "2024-07-23", time: "09:00 AM", status: "Confirmed",  type: "Online",    notes: "Follow-up",               createdAt: now() },
  { id: uid(), patientName: "Aditya Kumar",  doctor: "Dr. Priya Nair",   department: "Dermatology", date: "2024-07-23", time: "03:00 PM", status: "Completed",  type: "In-Person", notes: "Skin rash consultation",   createdAt: now() },
  { id: uid(), patientName: "Kiran Rao",     doctor: "Dr. Vikram Singh",  department: "Orthopedics", date: "2024-07-20", time: "02:00 PM", status: "Cancelled",  type: "In-Person", notes: "Patient cancelled",        createdAt: now() },
  { id: uid(), patientName: "Sneha Patel",   doctor: "Dr. Arun Mehta",   department: "Oncology",    date: "2024-07-24", time: "04:00 PM", status: "Pending",    type: "Online",    notes: "",                         createdAt: now() },
];

const SEED_SERVICES = [
  { id: uid(), name: "AI Symptom Checker",    description: "Analyze symptoms using advanced AI and get instant health insights.", icon: "🤖", color: "#06b6d4", status: "Active", usageCount: 48320, createdAt: now() },
  { id: uid(), name: "Doctor Consultation",   description: "Book online or in-person consultations with certified doctors.",      icon: "👨‍⚕️", color: "#8b5cf6", status: "Active", usageCount: 23100, createdAt: now() },
  { id: uid(), name: "Medicine Reminder",     description: "Smart reminders for medications, doses, and refills.",               icon: "💊", color: "#22c55e", status: "Active", usageCount: 19800, createdAt: now() },
  { id: uid(), name: "Health Reports",        description: "Generate detailed PDF health reports to share with doctors.",        icon: "📋", color: "#f97316", status: "Active", usageCount: 15600, createdAt: now() },
  { id: uid(), name: "Emergency SOS",         description: "One-tap emergency alert with GPS location to nearest hospital.",     icon: "🚨", color: "#ef4444", status: "Active", usageCount: 3200,  createdAt: now() },
  { id: uid(), name: "Lab Test Booking",      description: "Book diagnostic lab tests at home or at partner labs.",             icon: "🧪", color: "#3b82f6", status: "Draft",  usageCount: 0,     createdAt: now() },
];

const SEED_AI = [
  { id: uid(), type: "prompt",    title: "Symptom Analysis Prompt",       content: "Analyze the following symptoms and provide a preliminary assessment: {symptoms}. Include possible conditions, severity level, and recommendations.",     category: "Diagnosis",  status: "Active", createdAt: now() },
  { id: uid(), type: "prompt",    title: "Medicine Interaction Checker",   content: "Check for drug interactions between: {medicines}. List all known interactions, severity, and alternative recommendations.",                              category: "Medicine",   status: "Active", createdAt: now() },
  { id: uid(), type: "knowledge", title: "Diabetes Management Guidelines", content: "Type 2 Diabetes management involves diet control, regular exercise, blood sugar monitoring, and medication adherence. HbA1c should be below 7%.",        category: "Diabetes",   status: "Active", createdAt: now() },
  { id: uid(), type: "knowledge", title: "Heart Disease Risk Factors",     content: "Key risk factors for heart disease include hypertension, high cholesterol, diabetes, smoking, obesity, and family history.",                             category: "Cardiology", status: "Active", createdAt: now() },
  { id: uid(), type: "response",  title: "Default Greeting Response",      content: "Hello! I'm MediAssist AI, your personal health companion. I can help you analyze symptoms, find doctors, and manage medications. How can I help?",       category: "General",    status: "Active", createdAt: now() },
];

const SEED_NOTIFICATIONS = [
  { id: uid(), type: "message",     title: "New Contact Message",   body: "Amit Patel sent a partnership inquiry.",       read: false, link: "/admin/contacts",    createdAt: now() },
  { id: uid(), type: "appointment", title: "New Appointment",       body: "Rohan Sharma booked with Dr. Anjali Sharma.",  read: false, link: "/admin/appointments",createdAt: now() },
  { id: uid(), type: "user",        title: "New User Registration", body: "Sneha Patel joined MediAssist AI.",            read: true,  link: "/admin/users",        createdAt: now() },
  { id: uid(), type: "system",      title: "System Update",         body: "Admin panel updated to v2.0 successfully.",   read: true,  link: "/admin/dashboard",    createdAt: now() },
];

/* ── CRUD Instances ─────────────────────────────────────────── */
export const doctorsDB      = makeCRUD("admin_doctors",      SEED_DOCTORS);
export const hospitalsDB    = makeCRUD("admin_hospitals",    SEED_HOSPITALS);
export const blogsDB        = makeCRUD("admin_blogs",        SEED_BLOGS);
export const faqsDB         = makeCRUD("admin_faqs",         SEED_FAQS);
export const testimonialsDB = makeCRUD("admin_testimonials", SEED_TESTIMONIALS);
export const contactsDB     = makeCRUD("admin_contacts",     SEED_CONTACTS);
export const usersDB        = makeCRUD("admin_users",        SEED_USERS);
export const appointmentsDB = makeCRUD("admin_appointments", SEED_APPOINTMENTS);
export const servicesDB     = makeCRUD("admin_services",     SEED_SERVICES);
export const aiDB           = makeCRUD("admin_ai",           SEED_AI);
export const notificationsDB= makeCRUD("admin_notifications",SEED_NOTIFICATIONS);

/* ── Settings ───────────────────────────────────────────────── */
const SETTINGS_KEY = "admin_site_settings_v2";
const DEFAULT_SETTINGS = {
  siteName: "MediAssist AI", tagline: "Your AI-Powered Health Companion",
  contactEmail: "admin@mediassist.ai", contactPhone: "+91 98765 00000",
  address: "Connaught Place, New Delhi 110001",
  twitter: "", instagram: "", linkedin: "", youtube: "",
  logoUrl: "", faviconUrl: "",
  seoTitle: "MediAssist AI — Smart Healthcare Platform",
  seoDescription: "AI-powered healthcare platform for symptom checking, doctor booking, and health management.",
  seoKeywords: "healthcare, AI doctor, symptom checker, medicine reminder",
  primaryColor: "#06b6d4",
  sessionTimeout: 60,
};
export const settingsDB = {
  get:  ()    => read(SETTINGS_KEY, DEFAULT_SETTINGS),
  save: (obj) => write(SETTINGS_KEY, { ...DEFAULT_SETTINGS, ...obj }),
};

/* ── Activity Log ───────────────────────────────────────────── */
const ACTIVITY_KEY = "admin_activity_log";
export const activityDB = {
  getAll: () => {
    try { return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]"); } catch { return []; }
  },
  add: (message, type = "info") => {
    try {
      const log = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]");
      log.unshift({ id: `act-${Date.now()}`, message, type, createdAt: new Date().toISOString() });
      localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log.slice(0, 300)));
    } catch { /**/ }
  },
  clear: () => localStorage.removeItem(ACTIVITY_KEY),
};

/* ── Analytics Seed (for charts) ───────────────────────────── */
export function getAnalytics() {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return {
    monthlyVisitors: months.map((m) => ({ month: m, visitors: Math.floor(3000 + Math.random() * 8000) })),
    appointmentsByDept: [
      { dept: "Cardiology",  count: 42 }, { dept: "Neurology", count: 28 },
      { dept: "Pediatrics",  count: 35 }, { dept: "Orthopedics",count: 19 },
      { dept: "Dermatology", count: 23 }, { dept: "Oncology",   count: 14 },
    ],
    userGrowth: months.map((m, i) => ({ month: m, users: 800 + i * 420 + Math.floor(Math.random() * 200) })),
    deviceBreakdown: [{ label: "Mobile", value: 58 }, { label: "Desktop", value: 32 }, { label: "Tablet", value: 10 }],
  };
}
