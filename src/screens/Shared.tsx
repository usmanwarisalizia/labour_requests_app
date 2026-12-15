import React from "react";
import { Image, Pressable, ScrollView, Text, View, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bell, ChevronLeft, MoreVertical, Trash2, Users, Calendar, Check, X as XIcon } from "lucide-react-native";
import { toast } from "sonner-native";
import { Avatar, Badge, Button, Card, Sheet, TAB_BAR_H } from "../components/ui";
import { useApp } from "../lib/store";
import { long, stamp } from "../lib/format";
import { labourIcon } from "../lib/data";

export const Header = ({ title, onBack, right }: any) => (
  <View className="h-12 flex-row items-center px-3 bg-white border-b border-line">
    <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} className="w-9 h-9 items-center justify-center">
      <ChevronLeft size={24} color="#0F172A" />
    </Pressable>
    <Text className="flex-1 text-center font-semibold text-ink text-base">{title}</Text>
    <View className="w-9 h-9 items-center justify-center">
      {right ?? <MoreVertical size={20} color="#0F172A" />}
    </View>
  </View>
);

export const Facts = ({ r }: any) => {
  const LabourIcon = labourIcon(r.labour);
  const rows: [React.ReactNode, string, string][] = [
    [<LabourIcon key="li" size={18} color="#64748B" />, "Labour type", r.labour],
    [<Users key="us" size={18} color="#64748B" />, "Workers", String(r.workers)],
    [<Calendar key="ca" size={18} color="#64748B" />, "Required date", long(r.date)],
  ];
  return (
    <Card className="px-4 mx-4">
      {rows.map(([icon, k, v], idx) => (
        <View key={k} className={`flex-row items-center h-12 ${idx < 2 ? "border-b border-line/60" : ""}`}>
          {icon}
          <Text className="flex-1 ml-3 text-muted">{k}</Text>
          <Text className="font-semibold text-ink">{v}</Text>
        </View>
      ))}
    </Card>
  );
};

export const Photos = ({ photos, onOpen }: { photos: string[]; onOpen?: (i: number) => void }) => {
  const visible = photos.slice(0, 3);
  if (!visible.length) return null;
  return (
    <View className="px-4 mt-5">
      <Text className="text-xs font-semibold text-muted mb-2">PHOTOS · {photos.length}</Text>
      <View className="flex-row">
        {visible.map((u, i) => (
          <Pressable
            key={u}
            onPress={() => onOpen?.(i)}
            accessibilityRole="button"
            accessibilityLabel={`View photo ${i + 1}`}
            className={`flex-1 ${i < visible.length - 1 ? "mr-2" : ""}`}
          >
            <Image source={{ uri: u }} accessibilityLabel={`Photo ${i + 1}`} className="w-full h-24 rounded-lg bg-slate-200" />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export function Details({ route, navigation }: any) {
  const { reqs, user, remove } = useApp();
  const [ask, setAsk] = React.useState(false);
  const r = reqs.find((x) => x.id === route.params.id);
  if (!r) return null;
  const own = r.byEmail === user?.email;
  const done = r.status !== "Pending";
  const steps: [string, string, boolean][] = [
    ["Request submitted", `You · ${r.submitted}`, true],
    ["Waiting for approval", "Omar Siddiqui · Approver", !done],
    ["Decision", done ? `${r.status} · ${r.decidedAt}` : "You will be notified", done],
  ];

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <Header title="Request details" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: own ? 80 : 32 }}>
        <View className="px-4 pt-3 flex-row items-center">
          <Text className="text-xs text-muted mr-2">{r.id}</Text>
          <Badge status={r.status} />
        </View>
        <Text className="text-2xl font-bold text-ink px-4 mt-2" numberOfLines={2}>{r.project}</Text>
        <Text className="text-xs text-muted px-4 mt-1 mb-4">Submitted {r.submitted}</Text>

        {done && r.note ? (
          <Card className={`mx-4 mb-4 p-4 border-l-4 ${r.status === "Approved" ? "border-l-emerald-500" : "border-l-red-500"}`}>
            <View className="flex-row items-center">
              <Avatar text="OS" size={32} />
              <View className="ml-2">
                <Text className="font-semibold text-ink">Omar Siddiqui</Text>
                <Text className="text-xs text-muted">{r.status} · {r.decidedAt}</Text>
              </View>
            </View>
            <Text className="text-xs text-muted mt-3">{r.status === "Approved" ? "Approval note" : "Reason for decline"}</Text>
            <Text className="text-ink mt-1">{r.note}</Text>
          </Card>
        ) : null}

        <Facts r={r} />

        {!done ? (
          <View className="px-4 mt-5">
            <Text className="text-xs font-semibold text-muted mb-3">PROGRESS</Text>
            {steps.map(([t, s, on], i) => (
              <View key={t} className="flex-row mb-4">
                <View className={`w-5 h-5 rounded-full items-center justify-center ${i === 0 ? "bg-brand" : on ? "border-2 border-brand bg-white" : "border border-slate-300 bg-white"}`}>
                  {i === 0 ? <Check size={12} color="#fff" /> : on ? <View className="w-2 h-2 rounded-full bg-brand" /> : null}
                </View>
                <View className="ml-3 flex-1">
                  <Text className={`font-semibold ${on ? "text-ink" : "text-slate-400"}`}>{t}</Text>
                  <Text className="text-xs text-muted">{s}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        <Photos photos={r.photos} />
      </ScrollView>

      {own ? (
        <View className="flex-row p-4 bg-white border-t border-line">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete request"
            onPress={() => setAsk(true)}
            className="w-12 h-11 rounded-xl border border-line items-center justify-center mr-3"
          >
            <Trash2 size={19} color="#DC2626" />
          </Pressable>
          {r.status !== "Approved"
            ? <Button
                label={r.status === "Declined" ? "Edit and resubmit" : "Edit request"}
                variant={r.status === "Declined" ? "primary" : "outline"}
                className="flex-1"
                onPress={() => navigation.navigate("NewRequest", { id: r.id })}
              />
            : <View className="flex-1" />}
        </View>
      ) : null}

      <Sheet
        visible={ask}
        onClose={() => setAsk(false)}
        title="Delete this request?"
        subtitle={`${r.id} · ${r.project} will be removed permanently. This can't be undone.`}
      >
        <View className="flex-row mt-2">
          <Button label="Cancel" variant="outline" className="flex-1 mr-3" onPress={() => setAsk(false)} />
          <Button
            label="Delete request"
            variant="danger"
            className="flex-1"
            onPress={() => { setAsk(false); navigation.goBack(); remove(r.id); toast.success("Request deleted."); }}
          />
        </View>
      </Sheet>
    </SafeAreaView>
  );
}

export function Notifications({ navigation }: any) {
  const { notifs, markAllRead, markRead, user } = useApp();
  const [tab, setTab] = React.useState<"All" | "Unread">("All");
  const mgr = user!.role === "manager";
  const list = tab === "All" ? notifs : notifs.filter((n) => n.unread);
  const unread = notifs.filter((n) => n.unread).length;

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="px-4 pt-2 pb-1 flex-row items-center">
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          className="w-9 h-9 items-center justify-center mr-1"
        >
          <ChevronLeft size={26} color="#0F172A" />
        </Pressable>
        <Text accessibilityRole="header" className="flex-1 text-[26px] font-bold text-ink">Notifications</Text>
        {unread ? (
          <Pressable onPress={markAllRead} accessibilityRole="button" accessibilityLabel="Mark all as read">
            <Text className="text-sm font-semibold text-brand">Mark all read</Text>
          </Pressable>
        ) : null}
      </View>

      <View className="flex-row px-4 mt-2 border-b border-line">
        {(["All", "Unread"] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t }}
            className={`mr-6 pb-2 ${tab === t ? "border-b-2 border-brand" : ""}`}
          >
            <Text className={`font-medium ${tab === t ? "text-brand" : "text-muted"}`}>
              {t}{t === "Unread" && unread > 0 ? `  ${unread}` : ""}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        showsVerticalScrollIndicator={false}
        data={list}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_H + 16, flexGrow: 1 }}
        ListEmptyComponent={
          <View className="items-center mt-20 px-8">
            <View className="w-20 h-20 rounded-full bg-blue-50 items-center justify-center mb-4">
              <Bell size={30} color="#2563EB" />
            </View>
            <Text className="text-lg font-bold text-ink">No notifications yet</Text>
            <Text className="text-center text-muted mt-1">
              {mgr
                ? "You'll be notified here when your request is approved or declined."
                : "New labour requests will show up here."}
            </Text>
          </View>
        }
        renderItem={({ item: n }) => (
          <Pressable
            onPress={() => { markRead(n.id); navigation.navigate(mgr ? "Details" : "Review", { id: n.reqId }); }}
            accessibilityRole="button"
            accessibilityLabel={`${n.a}${n.b}${n.c}`}
            className={`flex-row p-4 mb-2 rounded-2xl border border-line ${n.unread ? "bg-blue-50" : "bg-white"}`}
          >
            <View>
              <Avatar text={n.av} />
              {n.kind !== "new" ? (
                <View className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full items-center justify-center ${n.kind === "approved" ? "bg-emerald-500" : "bg-red-500"}`}>
                  {n.kind === "approved" ? <Check size={10} color="#fff" /> : <XIcon size={10} color="#fff" />}
                </View>
              ) : null}
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-ink">
                <Text className="font-bold">{n.a}</Text>{n.b}<Text className="font-bold">{n.c}</Text>
              </Text>
              <Text className="text-xs text-muted mt-1">{stamp(n.ts)}</Text>
              {n.kind === "new" ? (
                <View className="self-start mt-2 px-4 h-9 rounded-lg border border-line bg-white items-center justify-center">
                  <Text className="font-semibold text-ink">Review</Text>
                </View>
              ) : null}
            </View>
            {n.unread ? <View className="w-2 h-2 rounded-full bg-brand mt-1" /> : null}
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
