import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Req, USERS, User } from "./data";
import { notifyAdmin } from "./formspree";
import { short, stamp } from "./format";

export type Notif = { id: string; to: "manager" | "approver"; email?: string; kind: "new" | "approved" | "declined"; reqId: string; av: string; a: string; b: string; c: string; ts: number; unread: boolean };
export type Draft = { project: string; labour: string; workers: number; date: string; reason: string; photos: string[] };
type Ctx = {
  user: User | null; ready: boolean; reqs: Req[]; notifs: Notif[];
  login: (email: string, pw: string, keep: boolean) => boolean; logout: () => void;
  submit: (d: Draft, editId?: string) => Req;
  decide: (id: string, status: "Approved" | "Declined", note: string) => void;
  markAllRead: () => void; markRead: (id: string) => void; remove: (id: string) => void;
};
const C = createContext<Ctx>(null as never);
export const useApp = () => useContext(C);
const KEY = "lr.db.v2", USER_KEY = "lr.user";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [all, setAll] = useState<Notif[]>([]);
  const [seq, setSeq] = useState(1041);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) { const d = JSON.parse(raw); setReqs(d.reqs ?? []); setAll(d.notifs ?? []); setSeq(d.seq ?? 1041); }
        const em = await AsyncStorage.getItem(USER_KEY);
        if (em && USERS[em]) { const { password: _p, ...u } = USERS[em]; setUser(u); }
      } catch {}
      setReady(true);
    })();
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem(KEY, JSON.stringify({ reqs, notifs: all, seq })).catch(() => {}); }, [reqs, all, seq, ready]);

  const login = useCallback((email: string, pw: string, keep: boolean) => {
    const key = email.trim().toLowerCase(), u = USERS[key];
    if (!u || u.password !== pw.trim()) return false;
    const { password: _p, ...safe } = u; setUser(safe);
    if (keep) AsyncStorage.setItem(USER_KEY, key).catch(() => {});
    return true;
  }, []);
  const logout = useCallback(() => { AsyncStorage.removeItem(USER_KEY).catch(() => {}); setUser(null); }, []);
  const push = (n: Omit<Notif, "id" | "ts" | "unread">) => setAll((p) => [{ ...n, id: `n${Date.now()}${Math.random()}`, ts: Date.now(), unread: true }, ...p]);

  const submit = useCallback((d: Draft, editId?: string) => {
    const u = user!, now = Date.now();
    const base = { project: d.project, labour: d.labour, workers: d.workers, date: d.date, dateLabel: short(d.date), reason: d.reason.trim(), photos: d.photos, status: "Pending" as const, submitted: stamp(now), note: "", decidedAt: "", decidedTs: 0 };
    let req: Req;
    if (editId) {
      req = { ...reqs.find((r) => r.id === editId)!, ...base };
      setReqs((p) => p.map((r) => (r.id === editId ? req : r)));
    } else {
      const next = Math.max(seq, ...reqs.map((x) => Number(x.id.slice(3)) || 0)) + 1;
      req = { id: `LR-${next}`, createdAt: now, by: u.name, byEmail: u.email, byRole: u.roleLabel, initials: u.initials, ...base };
      setSeq(next); setReqs((p) => [req, ...p]);
    }
    push({ to: "approver", kind: "new", reqId: req.id, av: u.initials, a: u.name, b: ` requested ${d.workers} ${d.labour.toLowerCase()} for `, c: d.project });
    void notifyAdmin(`${editId ? "Updated" : "New"} labour request ${req.id}`, { request: req.id, project: d.project, labour_type: d.labour, workers: d.workers, required_date: req.dateLabel, reason: req.reason, photos: d.photos.length, requested_by: u.name, requester_email: u.email });
    return req;
  }, [user, reqs, seq]);

  const decide = useCallback((id: string, status: "Approved" | "Declined", note: string) => {
    const r = reqs.find((x) => x.id === id); if (!r) return;
    setReqs((p) => p.map((x) => (x.id === id ? { ...x, status, note, decidedAt: stamp(Date.now()), decidedTs: Date.now() } : x)));
    push({ to: "manager", email: r.byEmail, kind: status === "Approved" ? "approved" : "declined", reqId: id, av: "OS", a: "Omar Siddiqui", b: ` ${status.toLowerCase()} your request for `, c: r.project });
    void notifyAdmin(`Request ${id} ${status.toLowerCase()}`, { request: id, project: r.project, decision: status, note, decided_by: user?.name ?? "" });
  }, [reqs, user]);

  const remove = useCallback((id: string) => { setReqs((p) => p.filter((r) => r.id !== id)); setAll((p) => p.filter((n) => n.reqId !== id)); }, []);

  const notifs = useMemo(() => all.filter((n) => (user?.role === "manager" ? n.to === "manager" && n.email === user.email : n.to === "approver")), [all, user]);
  const markAllRead = useCallback(() => setAll((p) => p.map((n) => (notifs.some((m) => m.id === n.id) ? { ...n, unread: false } : n))), [notifs]);
  const markRead = useCallback((id: string) => setAll((p) => p.map((n) => (n.id === id ? { ...n, unread: false } : n))), []);

  const value = useMemo(() => ({ user, ready, reqs, notifs, login, logout, submit, decide, markAllRead, markRead, remove }), [user, ready, reqs, notifs, login, logout, submit, decide, markAllRead, markRead, remove]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
