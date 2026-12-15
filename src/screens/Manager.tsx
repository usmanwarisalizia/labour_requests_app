import React, { memo, useState } from "react";
import { FlatList, Image, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bell, Building2, Calendar, Check, ChevronDown, FileText, HardHat, Minus, Plus, Upload, X } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { toast } from "sonner-native";
import { Avatar, Badge, Button, Card, Screen, TAB_BAR_H } from "../components/ui";
import { DateSheet } from "../components/Calendar";
import { LabourPicker, ProjectPicker } from "../components/Pickers";
import { LABOUR, PROJECTS, Req, labourIcon } from "../lib/data";
import { greeting, pd, short } from "../lib/format";
import { useApp } from "../lib/store";

const ReqCard = memo(({ r, onPress }: { r: Req; onPress: () => void }) => {
  const I = labourIcon(r.labour);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${r.id} – ${r.project}, ${r.status}`}
      className="bg-white rounded-2xl border border-line p-4 mb-3 active:opacity-80"
    >
      <View className="flex-row justify-between items-center">
        <Text className="text-xs text-muted">{r.id}</Text>
        <Badge status={r.status} />
      </View>
      <Text className="text-base font-bold text-ink mt-1" numberOfLines={1}>{r.project}</Text>
      <View className="flex-row items-center mt-2">
        <I size={14} color="#64748B" />
        <Text className="text-xs text-muted ml-1 mr-4">{r.workers} {r.labour}</Text>
        <Calendar size={14} color="#64748B" />
        <Text className="text-xs text-muted ml-1">{r.dateLabel}</Text>
      </View>
    </Pressable>
  );
});

export function Home({ navigation }: any) {
  const { user, reqs, notifs } = useApp();
  const [tab, setTab] = useState<"All" | "Pending" | "Approved" | "Declined">("All");
  const mine = reqs.filter((r) => r.byEmail === user!.email);
  const count = (s: string) => mine.filter((r) => r.status === s).length;
  const list = tab === "All" ? mine : mine.filter((r) => r.status === tab);
  const dots: Record<string, string> = { Pending: "bg-amber-500", Approved: "bg-emerald-500", Declined: "bg-red-500" };
  const hasUnread = notifs.some((n) => n.unread);

  return (
    <Screen>
      {/* Header */}
      <View className="px-4 pt-2 pb-1 flex-row items-center justify-between">
        <View>
          <Text className="text-xs text-muted">{greeting(user!.name)}</Text>
          <Text accessibilityRole="header" className="text-[26px] font-bold text-ink">My requests</Text>
        </View>
        <View className="flex-row items-center">
          <Pressable
            onPress={() => navigation.navigate("Notifications")}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            className="w-10 h-10 rounded-full bg-white items-center justify-center border border-line mr-2"
          >
            <Bell size={20} color="#0F172A" />
            {hasUnread ? <View className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-red-500" /> : null}
          </Pressable>
          <Avatar text={user!.initials} />
        </View>
      </View>

      {mine.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-24 h-24 rounded-full bg-blue-50 items-center justify-center mb-5">
            <FileText size={36} color="#2563EB" />
          </View>
          <Text className="text-xl font-bold text-ink">No requests yet</Text>
          <Text className="text-center text-muted mt-2 mb-6">
            When you need extra workers on site, create a request. You'll be notified as soon as it's reviewed.
          </Text>
          <Button label="New request" onPress={() => navigation.navigate("NewRequest")} className="w-full" />
        </View>
      ) : (
        <>
          {/* Stat cards */}
          <View className="flex-row px-4 mt-3">
            {(["Pending", "Approved", "Declined"] as const).map((s, i) => (
              <Card key={s} className={`flex-1 p-3 ${i < 2 ? "mr-2" : ""}`}>
                <View className="flex-row items-center">
                  <View className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dots[s]}`} />
                  <Text className="text-xs text-muted">{s}</Text>
                </View>
                <Text className="text-[26px] font-bold text-ink mt-1">{count(s)}</Text>
              </Card>
            ))}
          </View>

          {/* Tabs */}
          <View className="flex-row px-4 mt-4 border-b border-line">
            {(["All", "Pending", "Approved", "Declined"] as const).map((t) => (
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

          {/* List */}
          <FlatList
            showsVerticalScrollIndicator={false}
            data={list}
            keyExtractor={(r) => r.id}
            contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_H + 64 }}
            initialNumToRender={8}
            windowSize={7}
            ListEmptyComponent={
              <Text className="text-center text-muted mt-8">No {tab.toLowerCase()} requests.</Text>
            }
            renderItem={({ item }) => (
              <ReqCard r={item} onPress={() => navigation.navigate("Details", { id: item.id })} />
            )}
          />

          {/* FAB */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New request"
            onPress={() => navigation.navigate("NewRequest")}
            style={{
              position: "absolute",
              right: 16,
              bottom: TAB_BAR_H + 12,
              height: 48,
              paddingHorizontal: 20,
              borderRadius: 999,
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#2563EB",
              shadowColor: "#000",
              shadowOpacity: 0.18,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 4 },
              elevation: 6,
            }}
          >
            <Plus size={18} color="#fff" />
            <Text style={{ color: "#fff", fontSize: 14, fontWeight: "600", marginLeft: 8 }}>New request</Text>
          </Pressable>
        </>
      )}
    </Screen>
  );
}

const Field = ({
  Icon, label, title, sub, placeholder, onPress,
}: {
  Icon: any; label: string; title?: string; sub?: string; placeholder: string; onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={label}
    className="min-h-[52px] rounded-xl border border-line bg-white px-3 py-2 flex-row items-center"
  >
    <View className={`w-9 h-9 rounded-lg items-center justify-center ${title ? "bg-blue-50" : "bg-slate-100"}`}>
      <Icon size={18} color={title ? "#2563EB" : "#94A3B8"} />
    </View>
    <View className="flex-1 ml-3">
      {title
        ? <><Text className="font-semibold text-ink" numberOfLines={1}>{title}</Text>
            {sub ? <Text className="text-xs text-muted" numberOfLines={1}>{sub}</Text> : null}</>
        : <Text className="text-slate-400">{placeholder}</Text>}
    </View>
    <ChevronDown size={18} color="#94A3B8" />
  </Pressable>
);

export function NewRequest({ navigation, route }: any) {
  const { reqs, submit } = useApp();
  const editing: Req | undefined = route?.params?.id ? reqs.find((r) => r.id === route.params.id) : undefined;
  const [project, setProject] = useState(editing?.project ?? "");
  const [labour, setLabour] = useState(editing?.labour ?? "");
  const [n, setN] = useState(editing?.workers ?? 1);
  const [date, setDate] = useState(editing?.date ?? "");
  const [reason, setReason] = useState(editing?.reason ?? "");
  const [photos, setPhotos] = useState<string[]>(editing?.photos ?? []);
  const [open, setOpen] = useState<"" | "p" | "l" | "d">("");
  const ok = !!(project && labour && date && reason.trim().length >= 10);
  const pr = PROJECTS.find((p) => p.name === project);
  const lb = LABOUR.find((l) => l.name === labour);

  const pick = async (camera: boolean) => {
    try {
      const perm = camera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return toast.error("Permission is needed to add photos.");
      const fn = camera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
      const res = await fn({ mediaTypes: ["images"], allowsMultipleSelection: !camera, selectionLimit: 6 - photos.length, quality: 0.6 });
      if (!res.canceled) {
        const saved = await Promise.all(
          res.assets.map(async (a, i) => {
            try {
              if (!FileSystem.documentDirectory) return a.uri;
              const to = `${FileSystem.documentDirectory}lr-${Date.now()}-${i}.jpg`;
              await FileSystem.copyAsync({ from: a.uri, to });
              return to;
            } catch { return a.uri; }
          })
        );
        setPhotos((p) => [...p, ...saved].slice(0, 6));
      }
    } catch { toast.error("Couldn't open photos. Please try again."); }
  };

  const send = () => {
    const r = submit({ project, labour, workers: n, date, reason, photos }, editing?.id);
    navigation.replace("Success", { id: r.id, edited: !!editing });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header bar */}
      <View className="h-12 flex-row items-center px-4 border-b border-line">
        <Pressable onPress={() => navigation.goBack()} accessibilityLabel="Close" hitSlop={10}>
          <X size={22} color="#0F172A" />
        </Pressable>
        <Text className="flex-1 text-center font-semibold text-ink text-base mr-6">
          {editing ? "Edit request" : "New labour request"}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-sm font-semibold text-ink mt-4 mb-1.5">Project</Text>
        <Field Icon={Building2} label="Project" title={pr?.name} sub={pr?.place} placeholder="Select a project" onPress={() => setOpen("p")} />

        <Text className="text-sm font-semibold text-ink mt-4 mb-1.5">Type of labour</Text>
        <Field Icon={lb?.icon ?? HardHat} label="Type of labour" title={lb?.name} sub={lb?.desc} placeholder="Select labour type" onPress={() => setOpen("l")} />

        <View className="flex-row mt-4">
          <View className="flex-1 mr-3">
            <Text className="text-sm font-semibold text-ink mb-1.5">Workers needed</Text>
            <View className="h-[52px] rounded-xl border border-line flex-row items-center justify-between px-2">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Decrease workers"
                onPress={() => setN(Math.max(1, n - 1))}
                className="w-9 h-9 rounded-lg bg-slate-100 items-center justify-center"
              >
                <Minus size={16} color="#0F172A" />
              </Pressable>
              <Text className="font-bold text-ink text-base">{n}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Increase workers"
                onPress={() => setN(Math.min(99, n + 1))}
                className="w-9 h-9 rounded-lg bg-slate-100 items-center justify-center"
              >
                <Plus size={16} color="#0F172A" />
              </Pressable>
            </View>
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-ink mb-1.5">Required date</Text>
            <Pressable
              onPress={() => setOpen("d")}
              accessibilityRole="button"
              accessibilityLabel="Required date"
              className="h-[52px] rounded-xl border border-line px-3 flex-row items-center"
            >
              <Calendar size={18} color="#64748B" />
              <Text className={`ml-2 ${date ? "text-ink" : "text-slate-400"}`}>
                {date ? `${short(date)} ${pd(date).getFullYear()}` : "Select date"}
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="flex-row justify-between mt-4 mb-1.5">
          <Text className="text-sm font-semibold text-ink">Reason for request</Text>
          <Text className="text-xs text-slate-400">{reason.length}/500</Text>
        </View>
        <TextInput
          value={reason}
          onChangeText={setReason}
          maxLength={500}
          multiline
          textAlignVertical="top"
          placeholder="Describe the work and why extra workers are needed"
          placeholderTextColor="#94A3B8"
          accessibilityLabel="Reason for request"
          className="min-h-[104px] rounded-xl border border-line bg-slate-50 p-3 text-ink"
        />

        <View className="flex-row justify-between mt-4 mb-1.5">
          <Text className="text-sm font-semibold text-ink">Photos of the work</Text>
          <Text className="text-xs text-slate-400">Optional · max 6</Text>
        </View>
        <View className="flex-row flex-wrap">
          {photos.map((u, i) => (
            <View key={u} className="w-[72px] h-[72px] mr-2 mb-2">
              <Image source={{ uri: u }} className="w-full h-full rounded-xl bg-slate-200" accessibilityLabel={`Photo ${i + 1}`} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Remove photo"
                onPress={() => setPhotos(photos.filter((x) => x !== u))}
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-ink items-center justify-center"
              >
                <X size={12} color="#fff" />
              </Pressable>
            </View>
          ))}
          {photos.length > 0 && photos.length < 6 ? (
            <Pressable
              onPress={() => pick(false)}
              accessibilityRole="button"
              accessibilityLabel="Add photo"
              className="w-[72px] h-[72px] rounded-xl border border-dashed border-slate-300 items-center justify-center"
            >
              <Plus size={18} color="#64748B" />
              <Text className="text-xs text-muted">Add</Text>
            </Pressable>
          ) : null}
        </View>
        {photos.length === 0 ? (
          <View className="border border-dashed border-slate-300 rounded-xl items-center py-6">
            <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mb-2">
              <Upload size={18} color="#2563EB" />
            </View>
            <Text className="text-sm">
              <Text onPress={() => pick(false)} className="text-brand font-semibold">Upload photos</Text>
              <Text className="text-muted"> or </Text>
              <Text onPress={() => pick(true)} className="text-muted">take a picture</Text>
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Footer buttons */}
      <View className="flex-row px-4 py-3 border-t border-line bg-white">
        <Button label="Cancel" variant="outline" className="w-28 mr-3" onPress={() => navigation.goBack()} />
        <Button
          label={editing ? (editing.status === "Declined" ? "Resubmit request" : "Save changes") : "Submit request"}
          disabled={!ok}
          className="flex-1"
          onPress={send}
        />
      </View>

      <ProjectPicker visible={open === "p"} onClose={() => setOpen("")} value={project} onSelect={setProject} reqs={reqs} />
      <LabourPicker visible={open === "l"} onClose={() => setOpen("")} value={labour} onSelect={setLabour} />
      <DateSheet visible={open === "d"} onClose={() => setOpen("")} value={date} onPick={setDate} />
    </SafeAreaView>
  );
}

export function Success({ route, navigation }: any) {
  const { reqs } = useApp();
  const r = reqs.find((x) => x.id === route.params.id);
  if (!r) return null;
  const Row = ({ k, v }: any) => (
    <View className="flex-row justify-between py-3 border-b border-line/60">
      <Text className="text-muted">{k}</Text>
      <Text className="font-semibold text-ink flex-1 text-right ml-4" numberOfLines={2}>{v}</Text>
    </View>
  );
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="items-center mt-20 mb-6">
          <View className="w-20 h-20 rounded-full bg-emerald-100 items-center justify-center">
            <View className="w-14 h-14 rounded-full bg-emerald-500 items-center justify-center">
              <Check size={30} color="#fff" />
            </View>
          </View>
          <Text accessibilityRole="header" className="text-2xl font-bold text-ink mt-5">
            {route.params.edited ? "Request updated" : "Request submitted"}
          </Text>
          <Text className="text-center text-muted mt-2 px-6">
            Omar Siddiqui will review it. We'll notify you as soon as there's a decision.
          </Text>
        </View>
        <Card className="px-4">
          <Row k="Request" v={r.id} />
          <Row k="Project" v={r.project} />
          <Row k="Workers" v={`${r.workers} ${r.labour} · ${r.dateLabel}`} />
          <View className="flex-row justify-between items-center py-3">
            <Text className="text-muted">Status</Text>
            <Badge status="Pending" />
          </View>
        </Card>
        <View className="mt-6">
          <Button label="View request" onPress={() => navigation.replace("Details", { id: r.id })} className="mb-3" />
          <Button label="Back to my requests" variant="ghost" onPress={() => navigation.popToTop()} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
