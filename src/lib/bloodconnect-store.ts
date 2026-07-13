import { useCallback, useEffect, useState } from "react";

export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
export const BLOOD_GROUPS: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export type Role = "donor" | "recipient" | "admin";
export type Urgency = "critical" | "urgent" | "standard";
export type RequestStatus = "open" | "matched" | "fulfilled" | "cancelled";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  bloodGroup?: BloodGroup;
  city: string;
  phone: string;
  available?: boolean;
  verified?: boolean;
  lastDonation?: string; // ISO
  createdAt: string;
}

export interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: BloodGroup;
  units: number;
  urgency: Urgency;
  hospital: string;
  city: string;
  contact: string;
  notes?: string;
  status: RequestStatus;
  requesterId: string;
  createdAt: string;
  neededBy: string;
}

export interface Donation {
  id: string;
  donorId: string;
  requestId?: string;
  recipientName: string;
  hospital: string;
  city: string;
  date: string;
  units: number;
}

export interface Notification {
  id: string;
  userId: string; // or "*" for broadcast to role
  role?: Role;
  title: string;
  body: string;
  kind: "match" | "status" | "system" | "reminder";
  read: boolean;
  createdAt: string;
}

const K = {
  session: "bc.session.v1",
  users: "bc.users.v1",
  requests: "bc.requests.v1",
  donations: "bc.donations.v1",
  notifs: "bc.notifs.v1",
};

function read<T>(k: string, fb: T): T {
  if (typeof window === "undefined") return fb;
  try { const r = window.localStorage.getItem(k); return r ? JSON.parse(r) as T : fb; } catch { return fb; }
}
function write<T>(k: string, v: T) {
  if (typeof window !== "undefined") window.localStorage.setItem(k, JSON.stringify(v));
}

const iso = (d: Date) => d.toISOString();
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const daysAhead = (n: number, h = 12) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return iso(d); };

function seed() {
  if (read<User[] | null>(K.users, null)) return;
  const users: User[] = [
    { id: "u_donor", name: "Aarav Sharma", email: "donor@demo.app", role: "donor", bloodGroup: "O+", city: "Mumbai", phone: "+91 90000 11111", available: true, verified: true, lastDonation: daysAgo(95), createdAt: daysAgo(300) },
    { id: "u_recipient", name: "Priya Nair", email: "recipient@demo.app", role: "recipient", city: "Mumbai", phone: "+91 90000 22222", createdAt: daysAgo(60) },
    { id: "u_admin", name: "Dr. Mehta", email: "admin@demo.app", role: "admin", city: "Mumbai", phone: "+91 90000 33333", verified: true, createdAt: daysAgo(500) },
    { id: "u_d2", name: "Rohan Verma", email: "rohan@demo.app", role: "donor", bloodGroup: "A+", city: "Pune", phone: "+91 90000 44444", available: true, verified: true, lastDonation: daysAgo(130), createdAt: daysAgo(210) },
    { id: "u_d3", name: "Sara Khan", email: "sara@demo.app", role: "donor", bloodGroup: "B-", city: "Mumbai", phone: "+91 90000 55555", available: false, verified: true, lastDonation: daysAgo(40), createdAt: daysAgo(180) },
    { id: "u_d4", name: "Ishaan Gupta", email: "ishaan@demo.app", role: "donor", bloodGroup: "O-", city: "Delhi", phone: "+91 90000 66666", available: true, verified: false, lastDonation: daysAgo(200), createdAt: daysAgo(90) },
    { id: "u_d5", name: "Meera Iyer", email: "meera@demo.app", role: "donor", bloodGroup: "AB+", city: "Bengaluru", phone: "+91 90000 77777", available: true, verified: true, lastDonation: daysAgo(400), createdAt: daysAgo(410) },
    { id: "u_d6", name: "Vikram Rao", email: "vikram@demo.app", role: "donor", bloodGroup: "O+", city: "Mumbai", phone: "+91 90000 88888", available: true, verified: true, createdAt: daysAgo(30) },
  ];
  const requests: BloodRequest[] = [
    { id: "r1", patientName: "Anjali S.", bloodGroup: "O+", units: 2, urgency: "critical", hospital: "Lilavati Hospital", city: "Mumbai", contact: "+91 98765 00001", status: "open", requesterId: "u_recipient", createdAt: daysAgo(0), neededBy: daysAhead(0, 20), notes: "Surgery scheduled tonight." },
    { id: "r2", patientName: "Kabir M.", bloodGroup: "A+", units: 1, urgency: "urgent", hospital: "Ruby Hall Clinic", city: "Pune", contact: "+91 98765 00002", status: "open", requesterId: "u_recipient", createdAt: daysAgo(1), neededBy: daysAhead(1) },
    { id: "r3", patientName: "N. Rathi", bloodGroup: "B-", units: 3, urgency: "critical", hospital: "AIIMS", city: "Delhi", contact: "+91 98765 00003", status: "matched", requesterId: "u_recipient", createdAt: daysAgo(2), neededBy: daysAhead(0, 8) },
    { id: "r4", patientName: "S. Pillai", bloodGroup: "AB+", units: 1, urgency: "standard", hospital: "Manipal Hospital", city: "Bengaluru", contact: "+91 98765 00004", status: "fulfilled", requesterId: "u_recipient", createdAt: daysAgo(6), neededBy: daysAhead(-2) },
    { id: "r5", patientName: "R. Deshmukh", bloodGroup: "O+", units: 2, urgency: "urgent", hospital: "Kokilaben Hospital", city: "Mumbai", contact: "+91 98765 00005", status: "open", requesterId: "u_recipient", createdAt: daysAgo(0), neededBy: daysAhead(2) },
  ];
  const donations: Donation[] = [
    { id: "d1", donorId: "u_donor", recipientName: "T. Bose", hospital: "Fortis", city: "Mumbai", date: daysAgo(95), units: 1 },
    { id: "d2", donorId: "u_donor", recipientName: "L. Khanna", hospital: "Nanavati", city: "Mumbai", date: daysAgo(220), units: 1 },
    { id: "d3", donorId: "u_donor", recipientName: "M. Shah", hospital: "Hinduja", city: "Mumbai", date: daysAgo(370), units: 2 },
  ];
  const notifs: Notification[] = [
    { id: "n1", userId: "u_donor", title: "Critical O+ needed near you", body: "Lilavati Hospital, Mumbai — 2 units within hours.", kind: "match", read: false, createdAt: daysAgo(0) },
    { id: "n2", userId: "u_donor", title: "Thanks for donating", body: "Your last donation helped save a life at Fortis.", kind: "system", read: true, createdAt: daysAgo(95) },
    { id: "n3", userId: "u_recipient", title: "Request matched", body: "A donor accepted your request for B-.", kind: "status", read: false, createdAt: daysAgo(1) },
    { id: "n4", userId: "u_admin", title: "New donor pending verification", body: "Ishaan Gupta (O-) awaiting document check.", kind: "system", read: false, createdAt: daysAgo(0) },
  ];
  write(K.users, users);
  write(K.requests, requests);
  write(K.donations, donations);
  write(K.notifs, notifs);
}

export function useBloodConnect() {
  const [ready, setReady] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    seed();
    setUsers(read<User[]>(K.users, []));
    setRequests(read<BloodRequest[]>(K.requests, []));
    setDonations(read<Donation[]>(K.donations, []));
    setNotifs(read<Notification[]>(K.notifs, []));
    setSessionId(read<string | null>(K.session, null));
    setReady(true);
  }, []);

  useEffect(() => { if (ready) write(K.users, users); }, [users, ready]);
  useEffect(() => { if (ready) write(K.requests, requests); }, [requests, ready]);
  useEffect(() => { if (ready) write(K.donations, donations); }, [donations, ready]);
  useEffect(() => { if (ready) write(K.notifs, notifs); }, [notifs, ready]);
  useEffect(() => { if (ready) write(K.session, sessionId); }, [sessionId, ready]);

  const currentUser = users.find((u) => u.id === sessionId) ?? null;

  const login = useCallback((email: string) => {
    const u = read<User[]>(K.users, []).find((x) => x.email.toLowerCase() === email.toLowerCase());
    if (!u) return null;
    setSessionId(u.id);
    return u;
  }, []);
  const logout = useCallback(() => setSessionId(null), []);
  const signup = useCallback((data: Omit<User, "id" | "createdAt">) => {
    const u: User = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    setUsers((p) => [u, ...p]);
    setSessionId(u.id);
    return u;
  }, []);
  const updateUser = useCallback((id: string, patch: Partial<User>) => {
    setUsers((p) => p.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  }, []);
  const addRequest = useCallback((data: Omit<BloodRequest, "id" | "createdAt" | "status">) => {
    const r: BloodRequest = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "open" };
    setRequests((p) => [r, ...p]);
    return r;
  }, []);
  const updateRequest = useCallback((id: string, patch: Partial<BloodRequest>) => {
    setRequests((p) => p.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);
  const deleteRequest = useCallback((id: string) => setRequests((p) => p.filter((r) => r.id !== id)), []);
  const addDonation = useCallback((data: Omit<Donation, "id">) => {
    setDonations((p) => [{ ...data, id: crypto.randomUUID() }, ...p]);
  }, []);
  const markNotifRead = useCallback((id: string) => {
    setNotifs((p) => p.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);
  const markAllRead = useCallback((userId: string) => {
    setNotifs((p) => p.map((n) => (n.userId === userId ? { ...n, read: true } : n)));
  }, []);

  return {
    ready, users, requests, donations, notifs, currentUser,
    login, logout, signup, updateUser,
    addRequest, updateRequest, deleteRequest, addDonation,
    markNotifRead, markAllRead,
  };
}

// Blood compatibility: which groups can donate TO the given recipient
export const CAN_DONATE_TO: Record<BloodGroup, BloodGroup[]> = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

export function canDonateTo(donor: BloodGroup, recipient: BloodGroup): boolean {
  return CAN_DONATE_TO[donor]?.includes(recipient) ?? false;
}

export const URGENCY_META: Record<Urgency, { label: string; className: string; dot: string }> = {
  critical: { label: "Critical", className: "bg-primary/10 text-primary border-primary/20", dot: "bg-primary" },
  urgent: { label: "Urgent", className: "bg-warning/15 text-warning-foreground border-warning/30", dot: "bg-warning" },
  standard: { label: "Standard", className: "bg-info/10 text-info border-info/20", dot: "bg-info" },
};

export const STATUS_META: Record<RequestStatus, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-primary/10 text-primary border-primary/20" },
  matched: { label: "Matched", className: "bg-info/10 text-info border-info/20" },
  fulfilled: { label: "Fulfilled", className: "bg-success/15 text-success border-success/30" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground border-border" },
};
