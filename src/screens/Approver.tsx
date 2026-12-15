import React, { useState } from "react";
import { FlatList, Image, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Bell, Search, SlidersHorizontal, Calendar, Check, X,
  TrendingUp, TrendingDown, CircleCheck, CircleX,
  ChevronLeft, ChevronRight, Maximize2, BrickWall, Construction, Zap,
} from "lucide-react-native";
import { toast } from "sonner-native";
import { Avatar, Badge, Button, Card, Screen, Sheet, TAB_BAR_H } from "../components/ui";
import { Facts, Header, Photos } from "./Shared";
import { useApp } from "../lib/store";
import { Req, labourIcon } from "../lib/data";
import { age, dayMon, dayShort, greeting } from "../lib/format";

// Demo data shown on the Overview screen (always visible for approver)
const DEMO_PENDING = [
  { id: "d1", project: "Bayview Tower \u2013 Block B", by: "Ahmed Raza", initials: "AR", workers: 6, labour: "Masons", dateLabel: "18 Dec", due: "In 5 days", Icon: BrickWall },
  { id: "d2", project: "Harbour Mall Car Park", by: "Sara Malik", initials: "SM", workers: 4, labour: "Steel fixers", dateLabel: "20 Dec", due: "In 7 days", Icon: Construction },
  { id: "d3", project: "Greenfield Villas", by: "Bilal Shah", initials: "BS", workers: 2, labour: "Electricians", dateLabel: "22 Dec", due: "In 9 days", Icon: Zap },
];

export function Overview({ navigation }: any) {
  const { reqs, notifs, user } = useApp();
  const pend = reqs.filter((r) => r.status === "Pending").sort((a, b) => a.date.localeCompare(b.date));
  const now = new Date();
  const ym = (t: number) => { const x = new Date(t); return x.getFullYear() * 12 + x.getMonth(); };
  const cur = ym(now.getTime());
  const month = now.toLocaleString("en-US", { month: "long" });
  const made = (r: Req) => r.createdAt ?? now.getTime();
  const inMonth = reqs.filter((r) => ym(made(r)) === cur).length;
  const prev = reqs.filter((r) => ym(made(r)) === cur - 1).length;
  const decidedIn = (st: string) => reqs.filter((r) => r.status === st && r.decidedTs && ym(r.decidedTs) === cur).length;
  const ap = decidedIn("Approved"), de = decidedIn("Declined");
  const rate = ap + de ? Math.round((ap / (ap + de)) * 100) : null;
  const trend = prev ? Math.round(((inMonth - prev) / prev) * 100) : null;
  const stats: [string, number, string, string][] = [
    ["Pending", pend.length, "bg-amber-500", "Needs review"],
    ["Approved", ap, "bg-emerald-500", month],
    ["Declined", de, "bg-red-500", month],
  ];
  const hasUnread = notifs.some((n) => n.unread);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: TAB_BAR_H + 16 }}>
        <View className="pt-2 flex-row items-center justify-between mb-1">
          <View>
            <Text className="text-xs text-muted">{greeting(user!.name)}</Text>
            <Text accessibilityRole="header" className="text-[26px] font-bold text-ink">Overview</Text>
          </View>
          <View className="flex-row items-center">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={() => navigation.navigate("Notifications")}
              className="w-10 h-10 rounded-full bg-white border border-line items-center justify-center mr-2"
            >
              <Bell size={20} color="#0F172A" />
              {hasUnread ? <View className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-red-500" /> : null}
            </Pressable>
            <Avatar text={user!.initials} />
          </View>
        </View>

        <View className="flex-row mt-4">
          <Card className="flex-1 p-4 mr-2">
            <Text className="text-xs text-muted">Total requests</Text>
            <View className="flex-row items-center mt-0.5">
              <Text className="text-[32px] font-bold text-ink">{inMonth}</Text>
              {trend !== null ? (
                <View className={`flex-row items-center ml-2 px-2 py-0.5 rounded-full border ${trend >= 0 ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>
                  {trend >= 0 ? <TrendingUp size={12} color="#047857" /> : <TrendingDown size={12} color="#B91C1C" />}
                  <Text className={`text-xs font-semibold ml-1 ${trend >= 0 ? "text-emerald-700" : "text-red-700"}`}>{Math.abs(trend)}%</Text>
                </View>
              ) : null}
            </View>
            <Text className="text-xs text-slate-400 mt-0.5">{month}</Text>
          </Card>
          <Card className="flex-1 p-4">
            <Text className="text-xs text-muted">Approval rate</Text>
            <Text className="text-[32px] font-bold text-ink mt-0.5">{rate === null ? "-" : `${rate}%`}</Text>
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 100, now: rate ?? 0 }}
              className="h-1.5 rounded-full bg-slate-200 mt-2"
            >
              <View className="h-1.5 rounded-full bg-brand" style={{ width: `${rate ?? 0}%` }} />
            </View>
          </Card>
        </View>

        <View className="flex-row mt-3">
          {stats.map(([l, n, d, sub], i) => (
            <Card key={l} className={`flex-1 p-3 ${i < stats.length - 1 ? "mr-2" : ""}`}>
              <View className="flex-row items-center">
                <View className={`w-1.5 h-1.5 rounded-full mr-1.5 ${d}`} />
                <Text className="text-xs text-muted">{l}</Text>
              </View>
              <Text className="text-[26px] font-bold text-ink mt-1">{n}</Text>
              <Text className="text-xs text-slate-400">{sub}</Text>
            </Card>
          ))}
        </View>

        {/* ── Waiting for approval heading ── */}
        <View className="flex-row justify-between items-center mt-6 mb-3">
          <Text className="text-lg font-bold text-ink">Waiting for your approval</Text>
          <Pressable onPress={() => navigation.navigate("All requests")} accessibilityRole="button">
            <Text className="text-sm font-semibold text-brand">View all</Text>
          </Pressable>
        </View>

        {/* ── Demo pending items (always shown for approver) ── */}
        <Card>
          {DEMO_PENDING.map((r, i) => (
            <Pressable
              key={r.id}
              onPress={() => navigation.navigate("ImageApproval")}
              accessibilityRole="button"
              accessibilityLabel={`Review ${r.project}`}
              className={`p-4 flex-row items-center ${i < DEMO_PENDING.length - 1 ? "border-b border-line/60" : ""}`}
            >
              <Avatar text={r.initials} />
              <View className="flex-1 ml-3">
                <Text className="font-bold text-ink" numberOfLines={1}>{r.project}</Text>
                <Text className="text-xs text-muted">{r.by}</Text>
                <View className="flex-row items-center mt-1">
                  <r.Icon size={13} color="#64748B" />
                  <Text className="text-xs text-muted ml-1 mr-3">{r.workers} {r.labour}</Text>
                  <Calendar size={13} color="#64748B" />
                  <Text className="text-xs text-muted ml-1">{r.dateLabel}</Text>
                </View>
              </View>
              <Text className="text-xs font-semibold text-amber-600">{r.due}</Text>
            </Pressable>
          ))}
        </Card>

        {/* ── Project Progress Photos card ── */}
        <View className="flex-row justify-between items-center mt-6 mb-3">
          <Text className="text-lg font-bold text-ink">Project progress photos</Text>
          <Pressable onPress={() => navigation.navigate("ImageApproval")} accessibilityRole="button">
            <Text className="text-sm font-semibold text-brand">View all</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => navigation.navigate("ImageApproval")}
          accessibilityRole="button"
          accessibilityLabel="Review construction progress photos"
          className="rounded-2xl overflow-hidden mb-2"
        >
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80" }}
            style={{ width: "100%", height: 160 }}
            resizeMode="cover"
            accessibilityLabel="Construction site – brick partition walls"
          />
          <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(11,19,37,0.68)", padding: 12 }}>
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>Level 3 – partition walls, east side</Text>
            <Text style={{ color: "#94A3B8", fontSize: 12, marginTop: 2 }}>Added by Ahmed Raza · 13 Dec · 4 photos</Text>
          </View>
          <View style={{ position: "absolute", top: 10, right: 10, backgroundColor: "rgba(37,99,235,0.9)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Text style={{ color: "#fff", fontSize: 12, fontWeight: "600" }}>Tap to review</Text>
          </View>
        </Pressable>

        {pend.length ? (
          <View className="flex-row justify-between items-center mt-6 mb-3">
            <Text className="text-lg font-bold text-ink">Live pending requests</Text>
            {pend.length ? (
              <Pressable onPress={() => navigation.navigate("All requests")} accessibilityRole="button">
                <Text className="text-sm font-semibold text-brand">View all</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {pend.length ? (
          <Card>
            {pend.slice(0, 3).map((r, i, arr) => {
              const I = labourIcon(r.labour);
              const a = age(r.date);
              return (
                <Pressable
                  key={r.id}
                  onPress={() => navigation.navigate("Review", { id: r.id })}
                  accessibilityRole="button"
                  accessibilityLabel={`Review ${r.id}, ${r.project}`}
                  className={`p-4 flex-row ${i < arr.length - 1 ? "border-b border-line/60" : ""}`}
                >
                  <Avatar text={r.initials} />
                  <View className="flex-1 ml-3">
                    <Text className="font-bold text-ink" numberOfLines={1}>{r.project}</Text>
                    <Text className="text-xs text-muted">{r.by}</Text>
                    <View className="flex-row items-center mt-1">
                      <I size={13} color="#64748B" />
                      <Text className="text-xs text-muted ml-1 mr-3">{r.workers} {r.labour}</Text>
                      <Calendar size={13} color="#64748B" />
                      <Text className="text-xs text-muted ml-1">{r.dateLabel}</Text>
                    </View>
                  </View>
                  <Text className={`text-xs font-semibold ${a === "Overdue" ? "text-red-600" : "text-amber-600"}`}>{a}</Text>
                </Pressable>
              );
            })}
          </Card>
        ) : (
          <Card className="p-6 items-center">
            <View className="w-11 h-11 rounded-xl bg-blue-50 items-center justify-center mb-2">
              <Check size={22} color="#2563EB" />
            </View>
            <Text className="font-bold text-ink">You're all caught up</Text>
            <Text className="text-xs text-muted mt-1 text-center">New requests from project managers will appear here.</Text>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

export function AllRequests({ navigation }: any) {
  const { reqs } = useApp();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("All");
  const [f, setF] = useState(false);
  const [st, setSt] = useState<string[]>([]);
  const [lb, setLb] = useState<string[]>([]);
  const tog = (a: string[], s: (v: string[]) => void, v: string) =>
    s(a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
  const list = reqs.filter(
    (r) =>
      (tab === "All" || r.status === tab) &&
      (!st.length || st.includes(r.status)) &&
      (!lb.length || lb.some((l) => r.labour.startsWith(l.replace(/s$/, "")))) &&
      (r.project + r.by).toLowerCase().includes(q.toLowerCase()),
  );
  const Chip = ({ t, on, p }: any) => (
    <Pressable
      onPress={p}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      className={`flex-row items-center px-3 h-9 rounded-full border mr-2 mb-2 ${on ? "bg-blue-50 border-brand" : "bg-white border-line"}`}
    >
      {on ? <Check size={14} color="#2563EB" /> : null}
      <Text className={`text-sm ml-1 ${on ? "text-brand font-medium" : "text-ink"}`}>{t}</Text>
    </Pressable>
  );

  return (
    <Screen>
      <Text accessibilityRole="header" className="text-[26px] font-bold text-ink px-4 pt-2">All requests</Text>
      <View className="flex-row px-4 mt-3">
        <View className="flex-1 h-11 rounded-xl border border-line bg-white flex-row items-center px-3 mr-2">
          <Search size={18} color="#94A3B8" />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search project or manager"
            placeholderTextColor="#94A3B8"
            accessibilityLabel="Search requests"
            className="flex-1 ml-2 text-ink"
          />
        </View>
        <Pressable
          onPress={() => setF(true)}
          accessibilityRole="button"
          accessibilityLabel="Filter requests"
          className="w-11 h-11 rounded-xl border border-line bg-white items-center justify-center"
        >
          <SlidersHorizontal size={18} color="#0F172A" />
        </Pressable>
      </View>

      <View className="flex-row px-4 mt-3 border-b border-line">
        {["All", "Pending", "Approved", "Declined"].map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t }}
            className={`mr-5 pb-2 ${tab === t ? "border-b-2 border-brand" : ""}`}
          >
            <Text className={`font-medium ${tab === t ? "text-brand" : "text-muted"}`}>{t}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        showsVerticalScrollIndicator={false}
        data={list}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_H + 16 }}
        ListEmptyComponent={<Text className="text-center text-muted mt-10">No requests match your filters.</Text>}
        renderItem={({ item: r }) => (
          <Pressable
            onPress={() => navigation.navigate("Review", { id: r.id })}
            accessibilityRole="button"
            accessibilityLabel={`${r.id}, ${r.project}, ${r.status}`}
            className="bg-white rounded-2xl border border-line p-3 mb-2 flex-row items-center"
          >
            <Avatar text={r.initials} />
            <View className="flex-1 ml-3">
              <Text className="font-bold text-ink" numberOfLines={1}>{r.project}</Text>
              <Text className="text-xs text-muted">{r.by} · {r.workers} {r.labour}</Text>
            </View>
            <Badge status={r.status} />
          </Pressable>
        )}
      />

      <Sheet
        visible={f}
        onClose={() => setF(false)}
        title="Filter requests"
        footer={<Button label={`Show ${list.length} request${list.length === 1 ? "" : "s"}`} className="mt-4" onPress={() => setF(false)} />}
      >
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-sm font-medium text-ink">Status</Text>
          <Pressable onPress={() => { setSt([]); setLb([]); }} accessibilityRole="button" accessibilityLabel="Reset filters">
            <Text className="text-brand font-semibold text-sm">Reset</Text>
          </Pressable>
        </View>
        <View className="flex-row flex-wrap mb-2">
          {["Pending", "Approved", "Declined"].map((s) => <Chip key={s} t={s} on={st.includes(s)} p={() => tog(st, setSt, s)} />)}
        </View>
        <Text className="text-sm font-medium text-ink mb-2">Labour type</Text>
        <View className="flex-row flex-wrap">
          {["Masons", "Steel fixers", "Carpenters", "Electricians"].map((s) => <Chip key={s} t={s} on={lb.includes(s)} p={() => tog(lb, setLb, s)} />)}
        </View>
      </Sheet>
    </Screen>
  );
}

const REASONS = ["No workers available on this date", "More detail needed", "Over the project budget", "Other reason"];

export function Review({ route, navigation }: any) {
  const { reqs, decide } = useApp();
  const r = reqs.find((x) => x.id === route.params.id);
  const [mode, setMode] = useState<"" | "approve" | "decline" | "done">("");
  const [note, setNote] = useState("");
  const [why, setWhy] = useState(REASONS[0]);
  const [gal, setGal] = useState<number | null>(null);
  if (!r) return null;
  const first = r.by.split(" ")[0], n = r.photos.length;
  const pending = reqs.filter((x) => x.status === "Pending" && x.id !== r.id);
  const close = () => { setMode(""); setNote(""); };
  const approve = () => { decide(r.id, "Approved", note.trim()); setNote(""); setMode("done"); };
  const decline = () => {
    if (why === "Other reason" && !note.trim()) {
      toast.error("Please add a note for Other reason.");
      return;
    }
    decide(r.id, "Declined", why === "Other reason" ? note.trim() : `${why}${note.trim() ? `. ${note.trim()}` : ""}`);
    setNote(""); setMode(""); toast.success(`Request declined. ${first} has been notified.`); navigation.goBack();
  };
  const step = (d: number) => setGal((g) => (((g ?? 0) + d) % n + n) % n);

  if (mode === "done") return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="items-center mt-20 mb-6">
          <View className="w-20 h-20 rounded-full bg-emerald-100 items-center justify-center">
            <View className="w-14 h-14 rounded-full bg-emerald-500 items-center justify-center">
              <Check size={30} color="#fff" />
            </View>
          </View>
          <Text className="text-2xl font-bold text-ink mt-5">Request approved</Text>
          <Text className="text-center text-muted mt-2 px-6">
            {first} has been notified. {pending.length} request{pending.length === 1 ? " is" : "s are"} still waiting for your review.
          </Text>
        </View>
        <Card className="px-4">
          {[["Request", r.id], ["Workers", `${r.workers} ${r.labour} · ${r.dateLabel}`]].map(([k, v]) => (
            <View key={k} className="flex-row justify-between py-3 border-b border-line/60">
              <Text className="text-muted">{k}</Text>
              <Text className="font-semibold text-ink">{v}</Text>
            </View>
          ))}
          <View className="flex-row justify-between items-center py-3">
            <Text className="text-muted">Status</Text>
            <Badge status="Approved" />
          </View>
        </Card>
        <View className="mt-6">
          {pending.length ? <Button label="Review next request" className="mb-3" onPress={() => navigation.replace("Review", { id: pending[0].id })} /> : null}
          <Button label="Back to overview" variant="ghost" onPress={() => navigation.popToTop()} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header title="Review request" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} className="bg-bg" contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="bg-white px-4 py-3 flex-row items-center">
          <Avatar text={r.initials} />
          <View className="flex-1 ml-3">
            <Text className="font-bold text-ink">{r.by}</Text>
            <Text className="text-xs text-muted">{r.byRole} · {r.submitted}</Text>
          </View>
          <Badge status={r.status} />
        </View>

        {n ? (
          <Pressable
            onPress={() => setGal(0)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${n} photo${n > 1 ? "s" : ""}`}
            className="mx-4 mt-3"
          >
            <Image source={{ uri: r.photos[0] }} className="w-full h-44 rounded-2xl bg-slate-200" />
            <View className="absolute bottom-2.5 right-2.5 bg-black/70 rounded-full px-3 py-1.5 flex-row items-center">
              <Maximize2 size={13} color="#fff" />
              <Text className="text-white text-xs font-semibold ml-1.5">1 / {n}</Text>
            </View>
          </Pressable>
        ) : null}

        <Text className="text-xs text-muted px-4 mt-3">{r.id}</Text>
        <Text className="text-xl font-bold text-ink px-4 mb-3" numberOfLines={2}>{r.project}</Text>
        <Facts r={r} />
        <Text className="text-xs font-semibold text-muted px-4 mt-5 mb-1">REASON</Text>
        <Text className="px-4 text-ink leading-5">{r.reason}</Text>
        {r.status !== "Pending" && r.note ? (
          <Card className="mx-4 mt-4 p-4">
            <Text className="text-xs text-muted">{r.status === "Approved" ? "Approval note" : "Reason for decline"}</Text>
            <Text className="text-ink mt-1">{r.note}</Text>
          </Card>
        ) : null}
        <Photos photos={r.photos} onOpen={setGal} />
      </ScrollView>

      {r.status === "Pending" ? (
        <View className="flex-row p-4 border-t border-line bg-white">
          <Button label="Decline" variant="outline" className="flex-1 mr-3" onPress={() => { setWhy(REASONS[0]); setMode("decline"); }} />
          <Button label="Approve" className="flex-1" onPress={() => setMode("approve")} />
        </View>
      ) : null}

      <Sheet
        visible={mode === "approve"}
        onClose={close}
        title="Approve this request?"
        icon={<View className="w-11 h-11 rounded-full bg-emerald-50 items-center justify-center mb-2"><CircleCheck size={22} color="#059669" /></View>}
        subtitle={`${r.workers} ${r.labour.toLowerCase()} for ${r.project} on ${dayShort(r.date)}. ${first} will be notified right away.`}
      >
        <Text className="text-xs text-muted mb-1">Note for {first} <Text className="text-slate-400">(optional)</Text></Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          multiline
          placeholder="e.g. Crew will report to the site gate at 7:00 AM."
          placeholderTextColor="#94A3B8"
          className="min-h-[76px] rounded-xl border border-line p-3 text-ink"
          textAlignVertical="top"
          accessibilityLabel="Approval note"
        />
        <View className="flex-row mt-4">
          <Button label="Cancel" variant="outline" className="flex-1 mr-3" onPress={close} />
          <Button label="Approve request" className="flex-1" onPress={approve} />
        </View>
      </Sheet>

      <Sheet
        visible={mode === "decline"}
        onClose={close}
        title="Decline this request?"
        icon={<View className="w-11 h-11 rounded-full bg-red-50 items-center justify-center mb-2"><CircleX size={22} color="#DC2626" /></View>}
        subtitle={`Tell ${first} why so they can update and resubmit it.`}
      >
        {REASONS.map((x) => (
          <Pressable
            key={x}
            onPress={() => setWhy(x)}
            accessibilityRole="radio"
            accessibilityState={{ selected: why === x }}
            className="flex-row items-center py-2.5"
          >
            <View className={`w-5 h-5 rounded-full border-2 items-center justify-center mr-3 ${why === x ? "border-brand" : "border-slate-300"}`}>
              {why === x ? <View className="w-2.5 h-2.5 rounded-full bg-brand" /> : null}
            </View>
            <Text className="text-ink">{x}</Text>
          </Pressable>
        ))}
        <TextInput
          value={note}
          onChangeText={setNote}
          multiline
          placeholder={why === "Other reason" ? "Add a note (required)" : "Add a note (optional)"}
          placeholderTextColor="#94A3B8"
          className="min-h-[68px] rounded-xl border border-line p-3 mt-2 text-ink"
          textAlignVertical="top"
          accessibilityLabel="Decline note"
        />
        <View className="flex-row mt-4">
          <Button label="Cancel" variant="outline" className="flex-1 mr-3" onPress={close} />
          <Button label="Decline request" variant="danger" className="flex-1" onPress={decline} />
        </View>
      </Sheet>

      <Modal visible={gal !== null && n > 0} animationType="fade" onRequestClose={() => setGal(null)} statusBarTranslucent>
        <SafeAreaView className="flex-1 bg-[#0B1325]">
          <View className="flex-row items-center px-4 py-3">
            <Pressable onPress={() => setGal(null)} accessibilityRole="button" accessibilityLabel="Close photo viewer" className="w-9 h-9 rounded-full bg-white items-center justify-center">
              <X size={18} color="#0B1325" />
            </Pressable>
            <Text className="flex-1 text-center text-white font-semibold mr-9">{(gal ?? 0) + 1} of {n}</Text>
          </View>
          <View className="flex-1 justify-center">
            {gal !== null && r.photos[gal]
              ? <Image source={{ uri: r.photos[gal] }} resizeMode="contain" className="w-full h-full" accessibilityLabel={`Photo ${gal + 1} of ${n}`} />
              : null}
            {n > 1 ? (
              <>
                <Pressable onPress={() => step(-1)} accessibilityRole="button" accessibilityLabel="Previous photo" className="absolute left-2 w-10 h-10 rounded-full bg-black/60 items-center justify-center">
                  <ChevronLeft size={22} color="#fff" />
                </Pressable>
                <Pressable onPress={() => step(1)} accessibilityRole="button" accessibilityLabel="Next photo" className="absolute right-2 w-10 h-10 rounded-full bg-black/60 items-center justify-center">
                  <ChevronRight size={22} color="#fff" />
                </Pressable>
              </>
            ) : null}
          </View>
          <View className="px-5 pt-3">
            <Text className="text-white font-semibold" numberOfLines={1}>{r.project}</Text>
            <Text className="text-slate-400 text-xs mt-0.5">Added by {r.by} · {dayMon(r.createdAt ?? Date.now())}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}>
            {r.photos.map((u, i) => (
              <Pressable key={u} onPress={() => setGal(i)} accessibilityRole="button" accessibilityLabel={`Photo ${i + 1}`}>
                <Image source={{ uri: u }} className={`w-14 h-14 rounded-lg mx-1 ${gal === i ? "border-2 border-white" : "opacity-60"}`} />
              </Pressable>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
