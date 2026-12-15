const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const pd = (s: string) => { const [a, b, c] = s.split("-").map(Number); return new Date(a, b - 1, c); };
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
export const short = (s: string) => { const d = pd(s); return `${d.getDate()} ${MON[d.getMonth()]}`; };
const wd = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short" });
export const long = (s: string) => { const d = pd(s); return `${wd(d)}, ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
export const dayShort = (s: string) => { const d = pd(s); return `${wd(d)}, ${d.getDate()} ${MON[d.getMonth()]}`; };
export const dayMon = (ts: number) => { const d = new Date(ts); return `${d.getDate()} ${MON[d.getMonth()]}`; };
export const stamp = (ts: number) => {
  const d = new Date(ts), n = new Date();
  const h = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return d.toDateString() === n.toDateString() ? `Today, ${h}` : `${d.getDate()} ${MON[d.getMonth()]}, ${h}`;
};
export const age = (s: string) => {
  const n = Math.round((pd(s).getTime() - today().getTime()) / 864e5);
  return n < 0 ? "Overdue" : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`;
};
export const greeting = (name: string) => {
  const h = new Date().getHours();
  return `${h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"}, ${name.split(" ")[0]}`;
};
