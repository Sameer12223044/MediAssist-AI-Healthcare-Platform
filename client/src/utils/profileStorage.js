const STORAGE_KEY = "mediassist_user_profiles";

export const EMPTY_PROFILE = {
  phone: "",
  gender: "",
  dob: "",
  location: "",
  bio: "",
  bloodType: "",
  height: "",
  weight: "",
  bmi: "",
  allergies: "",
  conditions: "",
  medicines: "",
  emergencyContact: "",
};

export function getUserProfile(email) {
  if (!email) return { ...EMPTY_PROFILE };
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...EMPTY_PROFILE, ...(all[email.toLowerCase()] || {}) };
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

export function saveUserProfile(email, profileData) {
  if (!email) return;
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    all[email.toLowerCase()] = profileData;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore write failures
  }
}

export function buildFormState(user, savedProfile) {
  const profile = savedProfile || EMPTY_PROFILE;
  return {
    name:     user?.name     || "",
    email:    user?.email    || "",
    phone:    profile.phone  || "",
    gender:   profile.gender || "",
    dob:      profile.dob    || "",
    location: profile.location || "",
    bio:      profile.bio    || "",
  };
}

export function formToProfileData(form) {
  return {
    phone:    (form.phone    || "").trim(),
    gender:   (form.gender   || "").trim(),
    dob:      form.dob || "",
    location: (form.location || "").trim(),
    bio:      (form.bio      || "").trim(),
  };
}

/** Returns rows shown in the Health Information sidebar card. */
export function getHealthDisplayItems(savedProfile) {
  const p = savedProfile || EMPTY_PROFILE;

  const fmt = (val, unit = "") => {
    if (!val || !String(val).trim()) return "--";
    const s = String(val).trim();
    // Don't double-append unit if it's already there
    if (unit && !s.toLowerCase().endsWith(unit.toLowerCase())) return `${s} ${unit}`;
    return s;
  };

  return [
    { label: "Blood Type",        value: fmt(p.bloodType)                    },
    { label: "Height",            value: fmt(p.height, "cm")                 },
    { label: "Weight",            value: fmt(p.weight, "kg")                 },
    { label: "BMI",               value: fmt(p.bmi)                          },
    { label: "Allergies",         value: fmt(p.allergies)                    },
    { label: "Conditions",        value: fmt(p.conditions)                   },
    { label: "Medicines",         value: fmt(p.medicines)                    },
    { label: "Emergency Contact", value: fmt(p.emergencyContact)             },
  ];
}
