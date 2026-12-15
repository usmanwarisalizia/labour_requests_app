import { Briefcase, BrickWall, Construction, HardHat, Hammer, Shovel, Wrench, Zap, LucideIcon } from "lucide-react-native";

export type Role = "manager" | "approver";
export type Status = "Pending" | "Approved" | "Declined";
export type User = { name: string; email: string; initials: string; role: Role; roleLabel: string; company: string };
export type Req = {
  id: string; project: string; labour: string; workers: number; date: string; dateLabel: string; reason: string;
  photos: string[]; status: Status; by: string; byEmail: string; byRole: string; initials: string;
  submitted: string; note?: string; decidedAt?: string; createdAt?: number; decidedTs?: number;
};

// Demo accounts. Replace with real authentication before production.
export const USERS: Record<string, User & { password: string }> = {
  "ahmed.raza@alnoorbuild.com": { password: "password1", name: "Ahmed Raza", email: "ahmed.raza@alnoorbuild.com", initials: "AR", role: "manager", roleLabel: "Project manager", company: "Al-Noor Construction" },
  "omar.siddiqui@alnoorbuild.com": { password: "password1", name: "Omar Siddiqui", email: "omar.siddiqui@alnoorbuild.com", initials: "OS", role: "approver", roleLabel: "Approver", company: "Al-Noor Construction" },
};

// Edit these lists to change the projects and labour types.
export const PROJECTS = [
  { name: "Bayview Tower – Block B", place: "Clifton, Karachi" },
  { name: "Bayview Tower – Block A", place: "Clifton, Karachi" },
  { name: "Harbour Mall Car Park", place: "Port Grand, Karachi" },
  { name: "Greenfield Villas", place: "DHA Phase 8, Karachi" },
  { name: "Northside School", place: "North Nazimabad, Karachi" },
];
export const LABOUR: { name: string; desc: string; icon: LucideIcon }[] = [
  { name: "General labourers", desc: "Site cleaning, loading, support", icon: Shovel },
  { name: "Masons", desc: "Brick and block work", icon: BrickWall },
  { name: "Carpenters", desc: "Formwork, framing, fit-out", icon: Hammer },
  { name: "Steel fixers", desc: "Rebar cutting and tying", icon: Construction },
  { name: "Electricians", desc: "First and second fix", icon: Zap },
  { name: "Plumbers", desc: "Pipework and drainage", icon: Wrench },
];
export const labourIcon = (n: string): LucideIcon => LABOUR.find((l) => l.name === n)?.icon ?? HardHat;
export const SUPPORT_EMAIL = "ahmed.raza@alnoorbuild.com";
void Briefcase;
