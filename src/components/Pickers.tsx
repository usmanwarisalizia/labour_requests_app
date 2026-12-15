import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Building2, Search } from "lucide-react-native";
import { Button, Sheet } from "./ui";
import { LABOUR, PROJECTS, Req } from "../lib/data";

const Radio = ({ on }: { on: boolean }) => (
  <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${on ? "border-brand" : "border-slate-300"}`}>{on ? <View className="w-3 h-3 rounded-full bg-brand" /> : null}</View>
);
const SearchBox = ({ value, onChange, placeholder }: { value: string; onChange: (s: string) => void; placeholder: string }) => (
  <View className="flex-row items-center h-12 rounded-xl border border-line px-3 mb-3 bg-white">
    <Search size={18} color="#94A3B8" />
    <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#94A3B8" className="flex-1 ml-2 text-ink" accessibilityLabel={placeholder} />
  </View>
);
const Row = ({ on, onPress, Icon, title, sub }: { on: boolean; onPress: () => void; Icon: any; title: string; sub: string }) => (
  <Pressable accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={onPress} className={`flex-row items-center p-3 mb-2 rounded-2xl border ${on ? "bg-blue-50 border-brand" : "bg-white border-line"}`}>
    <View className="w-10 h-10 rounded-xl bg-blue-50 items-center justify-center mr-3"><Icon size={20} color="#2563EB" /></View>
    <View className="flex-1 pr-2"><Text className="font-semibold text-ink">{title}</Text><Text className="text-xs text-muted mt-0.5">{sub}</Text></View>
    <Radio on={on} />
  </Pressable>
);

export function ProjectPicker({ visible, onClose, value, onSelect, reqs }: { visible: boolean; onClose: () => void; value: string; onSelect: (n: string) => void; reqs: Req[] }) {
  const [q, setQ] = useState(""), [sel, setSel] = useState(value);
  useEffect(() => { if (visible) { setSel(value); setQ(""); } }, [visible, value]);
  const list = useMemo(() => PROJECTS.filter((p) => `${p.name} ${p.place}`.toLowerCase().includes(q.toLowerCase())), [q]);
  const open = (n: string) => reqs.filter((r) => r.project === n && r.status === "Pending").length;
  return (
    <Sheet visible={visible} onClose={onClose} title="Select project" subtitle="Projects assigned to you" tall footer={<Button label="Select" className="mt-3" disabled={!sel} onPress={() => { onSelect(sel); onClose(); }} />}>
      <SearchBox value={q} onChange={setQ} placeholder="Search by project or location" />
      <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 340 }} keyboardShouldPersistTaps="handled">
        {list.map((p) => <Row key={p.name} on={sel === p.name} onPress={() => setSel(p.name)} Icon={Building2} title={p.name} sub={`${p.place}${open(p.name) ? ` · ${open(p.name)} open request${open(p.name) > 1 ? "s" : ""}` : ""}`} />)}
        {list.length === 0 ? <Text className="text-center text-muted my-6">No projects match “{q}”.</Text> : null}
      </ScrollView>
    </Sheet>
  );
}

export function LabourPicker({ visible, onClose, value, onSelect }: { visible: boolean; onClose: () => void; value: string; onSelect: (n: string) => void }) {
  const [q, setQ] = useState(""), [sel, setSel] = useState(value);
  useEffect(() => { if (visible) { setSel(value); setQ(""); } }, [visible, value]);
  const list = LABOUR.filter((l) => `${l.name} ${l.desc}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Sheet visible={visible} onClose={onClose} title="Type of labour" tall footer={<Button label="Select" className="mt-3" disabled={!sel} onPress={() => { onSelect(sel); onClose(); }} />}>
      <SearchBox value={q} onChange={setQ} placeholder="Search labour types" />
      <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }} keyboardShouldPersistTaps="handled">
        {list.map((l) => <Row key={l.name} on={sel === l.name} onPress={() => setSel(l.name)} Icon={l.icon} title={l.name} sub={l.desc} />)}
        {list.length === 0 ? <Text className="text-center text-muted my-6">No labour types match “{q}”.</Text> : null}
      </ScrollView>
    </Sheet>
  );
}
