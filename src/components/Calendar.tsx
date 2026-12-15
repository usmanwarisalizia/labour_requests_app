import React, { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Button, Sheet } from "./ui";
import { iso, long, pd, today } from "../lib/format";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DOW = ["Mo","Tu","We","Th","Fr","Sa","Su"];
const addDays = (n: number) => { const d = today(); d.setDate(d.getDate() + n); return iso(d); };

export function DateSheet({ visible, onClose, value, onPick }: { visible: boolean; onClose: () => void; value: string; onPick: (d: string) => void }) {
  const [sel, setSel] = useState(value);
  const base = value ? pd(value) : today();
  const [m, setM] = useState({ y: base.getFullYear(), mo: base.getMonth() });
  useEffect(() => { if (visible) { setSel(value); const b = value ? pd(value) : today(); setM({ y: b.getFullYear(), mo: b.getMonth() }); } }, [visible, value]);
  const T = today(), first = (new Date(m.y, m.mo, 1).getDay() + 6) % 7, days = new Date(m.y, m.mo + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const quick: [string, number][] = [["Tomorrow", 1], ["In 3 days", 3], ["In 5 days", 5], ["Next week", 7]];
  const go = (s: string) => { setSel(s); const d = pd(s); setM({ y: d.getFullYear(), mo: d.getMonth() }); };
  const step = (n: number) => { const d = new Date(m.y, m.mo + n, 1); setM({ y: d.getFullYear(), mo: d.getMonth() }); };
  return (
    <Sheet visible={visible} onClose={onClose} title="Required date" subtitle="When should the workers arrive?">
      <View className="flex-row flex-wrap mb-2">
        {quick.map(([l, n]) => (
          <Pressable key={l} onPress={() => go(addDays(n))} className={`px-3 h-9 mr-2 mb-2 rounded-full border items-center justify-center ${sel === addDays(n) ? "border-brand bg-blue-50" : "border-line"}`}>
            <Text className={`text-xs font-medium ${sel === addDays(n) ? "text-brand" : "text-ink"}`}>{l}</Text>
          </Pressable>
        ))}
      </View>
      <View className="flex-row items-center justify-between mb-2">
        <Pressable accessibilityLabel="Previous month" hitSlop={10} onPress={() => step(-1)}><ChevronLeft size={22} color="#0F172A" /></Pressable>
        <Text className="font-semibold text-ink">{MONTHS[m.mo]} {m.y}</Text>
        <Pressable accessibilityLabel="Next month" hitSlop={10} onPress={() => step(1)}><ChevronRight size={22} color="#0F172A" /></Pressable>
      </View>
      <View className="flex-row mb-1">{DOW.map((d) => <Text key={d} className="flex-1 text-center text-xs text-muted">{d}</Text>)}</View>
      <View className="flex-row flex-wrap">
        {cells.map((c, i) => {
          if (!c) return <View key={i} style={{ width: "14.285%" }} className="h-10" />;
          const d = new Date(m.y, m.mo, c), s = iso(d), past = d < T, on = s === sel;
          return (
            <View key={i} style={{ width: "14.285%" }} className="h-10 items-center justify-center">
              <Pressable disabled={past} onPress={() => setSel(s)} accessibilityLabel={long(s)} className={`w-9 h-9 rounded-full items-center justify-center ${on ? "bg-brand" : s === iso(T) ? "border border-brand" : ""}`}>
                <Text className={`text-sm ${on ? "text-white font-semibold" : past ? "text-slate-300" : "text-ink"}`}>{c}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
      <View className="flex-row items-center mt-3">
        <View className="flex-1"><Text className="text-xs text-muted">Selected</Text><Text className="font-semibold text-ink">{sel ? long(sel) : "None"}</Text></View>
        <Button label="Confirm" className="px-8" disabled={!sel} onPress={() => { onPick(sel); onClose(); }} />
      </View>
    </Sheet>
  );
}
