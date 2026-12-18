import type { PracticeData } from "./practice";
export type Role = "doctor" | "patient";
export type Session = { id: string; name: string; login: string; role: Role; patientId?: string; joinedAt: string };
export type DoctorProfile = { name: string; specialty: string; qualification: string; registration: string; hospital: string; address: string; phone: string; email: string; logo: string; signature: string };
export type Section = "complaints" | "vitals" | "diagnosis" | "medicines" | "advice";
export const sectionNames: Record<Section, string> = { complaints: "Presenting complaints", vitals: "Vitals", diagnosis: "Diagnosis", medicines: "Medicines", advice: "Advice & follow-up" };
export type Template = { id: string; name: string; layout: "signature" | "hospital" | "minimal" | "sidebar"; accent: string; font: "grotesk" | "serif" | "sans"; fontSize: number; headerSize: number; margin: number; align: "left" | "center"; paper: "a4" | "letter"; showLogo: boolean; showBorder: boolean; showSignature: boolean; showPatientId: boolean; watermark: string; footer: string; sections: Section[] };
export type Medicine = { id: string; name: string; dose: string; frequency: string; duration: string; instruction: string };
export type Patient = { id: string; name: string; age: string; gender: string; email: string; phone: string; createdAt: string; dob?: string; address?: string; bloodGroup?: string; emergencyContact?: string; consent?: string };
export type Delivery = { type: "email" | "patient"; recipient: string; at: string };
export type Prescription = { id: string; doctorId: string; patient: Patient; date: string; complaints: string; diagnosis: string; vitals: { bp: string; pulse: string; temperature: string; weight: string }; medicines: Medicine[]; advice: string; followUp: string; notes: string; status: "draft" | "saved"; createdAt: string; updatedAt: string; doctor: DoctorProfile; template: Template; deliveries: Delivery[]; demo?: boolean; appointmentId?: string };
export type Workspace = { version: 1; session: Session | null; accounts?: Record<string, { name: string; joinedAt: string }>; practice?: PracticeData; profile: DoctorProfile; templates: Template[]; defaultTemplate: string; prescriptions: Prescription[]; patients: Patient[]; joinedAt: string; preferences: { autosave: boolean; shareById: boolean } };
export const STORAGE_KEY = "doctors.workspace.v1";
export const uid = () => crypto.randomUUID();
export function dateInput(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
export function formatDate(value: string, options?: Intl.DateTimeFormatOptions) { return new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString("en-GB", options || { day: "numeric", month: "short", year: "numeric" }); }
export const initials = (name: string) => name.replace(/^dr\.?\s*/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0]).join("").toUpperCase() || "DR";
export const baseTemplate: Template = { id: "signature", name: "The signature", layout: "signature", accent: "#ffd80c", font: "grotesk", fontSize: 12, headerSize: 25, margin: 18, align: "left", paper: "a4", showLogo: true, showBorder: false, showSignature: true, showPatientId: true, watermark: "", footer: "Wishing you good health. Please bring this prescription to your next visit.", sections: ["complaints", "vitals", "diagnosis", "medicines", "advice"] };
export const defaultProfile: DoctorProfile = { name: "Dr. Amelia Reed", specialty: "Family Medicine", qualification: "MBBS, MD", registration: "DEMO-2026", hospital: "The Care Clinic", address: "24 Wellness Avenue, Suite 201", phone: "+880 1700 000000", email: "doctor@example.com", logo: "", signature: "Amelia Reed" };

export function seedWorkspace(): Workspace {
  const today = new Date();
  const joinedAt = new Date(today.getTime() - 90 * 86400000).toISOString();
  const patients = [
    ["1042", "Alex Morgan", "32", "Male", "alex@example.com"],
    ["2085", "Jamie Parker", "28", "Female", "jamie@example.com"],
    ["3160", "Sam Rivera", "45", "Other", "sam@example.com"],
    ["4271", "Taylor Quinn", "36", "Female", "taylor@example.com"],
    ["5382", "Robin Ellis", "51", "Male", "robin@example.com"],
  ].map(([id, name, age, gender, email]) => ({ id, name, age, gender, email, phone: "", createdAt: joinedAt }));
  const prescriptions: Prescription[] = [0, 0, 1, 3, 5, 12, 28, 45].map((days, i) => {
    const timestamp = new Date(today.getTime() - days * 86400000).toISOString();
    const patient = patients[i % patients.length];
    return { id: `RX-DEMO-${String(i + 1).padStart(3, "0")}`, doctorId: "demo", patient: { ...patient }, date: dateInput(new Date(timestamp)), complaints: "Example consultation notes for this demonstration.", diagnosis: ["Routine follow-up", "Wellness consultation", "Review visit"][i % 3], vitals: { bp: "", pulse: "", temperature: "", weight: "" }, medicines: [{ id: `medicine-${i}`, name: "Example medication", dose: "As prescribed", frequency: "As discussed", duration: "Per consultation", instruction: "Demonstration content only" }], advice: "Replace this example with your own clinical advice.", followUp: "", notes: "", status: i === 1 || i === 4 ? "draft" : "saved", createdAt: timestamp, updatedAt: timestamp, doctor: { ...defaultProfile }, template: { ...baseTemplate }, deliveries: i !== 1 && i !== 4 ? [{ type: "patient", recipient: patient.id, at: timestamp }] : [], demo: true };
  });
  return { version: 1, session: null, profile: { ...defaultProfile }, templates: [{ ...baseTemplate }, { ...baseTemplate, id: "hospital", name: "The hospital", layout: "hospital", accent: "#245c52", showBorder: true }, { ...baseTemplate, id: "minimal", name: "The minimal", layout: "minimal", accent: "#111111", font: "serif", showLogo: false }, { ...baseTemplate, id: "sidebar", name: "The practice", layout: "sidebar", accent: "#385c9b" }], defaultTemplate: "signature", prescriptions, patients, joinedAt, preferences: { autosave: true, shareById: true } };
}

export function blankPrescription(state: Workspace): Prescription {
  const now = new Date().toISOString();
  return { id: `RX-${dateInput().replaceAll("-", "")}-${uid().slice(0, 4).toUpperCase()}`, doctorId: state.session?.id || "demo", patient: { id: "", name: "", age: "", gender: "", email: "", phone: "", createdAt: now }, date: dateInput(), complaints: "", diagnosis: "", vitals: { bp: "", pulse: "", temperature: "", weight: "" }, medicines: [{ id: uid(), name: "", dose: "", frequency: "", duration: "", instruction: "" }], advice: "", followUp: "", notes: "", status: "draft", createdAt: now, updatedAt: now, doctor: { ...state.profile }, template: structuredClone(state.templates.find(t => t.id === state.defaultTemplate) || baseTemplate), deliveries: [] };
}

export function demoPatientId(login: string) { return /^\d{4}$/.test(login) ? login : String(1000 + (Array.from(login.toLowerCase()).reduce((n, c) => ((n * 31) + c.charCodeAt(0)) >>> 0, 0) % 9000)); }
export function ownPrescriptions(state: Workspace) { return state.prescriptions.filter(p => p.doctorId === state.session?.id || p.demo); }
export function patientCopies(state: Workspace, id: string) { return state.prescriptions.filter(p => p.status === "saved" && p.deliveries.some(d => d.type === "patient" && d.recipient === id)); }
export function downloadJson(filename: string, value: unknown) { const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" })); const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
