import React from "react";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Pressable, Text, View, Modal, TextInput, ScrollView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, Search, Check } from "lucide-react-native";
import { Status } from "../lib/data";

// Tab bar height constant used for bottom padding across all scrollable screens
export const TAB_BAR_H = Platform.OS === "web" ? 72 : 80;

export const Screen = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <SafeAreaView className={`flex-1 bg-bg ${className}`} edges={["top"]}>{children}</SafeAreaView>
);

export const Button = ({
  label, onPress, variant = "primary", disabled, className = "",
}: {
  label: string; onPress: () => void; variant?: "primary" | "outline" | "danger" | "ghost";
  disabled?: boolean; className?: string;
}) => {
  const bgMap = { primary: "bg-brand", outline: "bg-white border border-line", danger: "bg-red-600", ghost: "" };
  const textMap = { primary: "text-white", outline: "text-ink", danger: "text-white", ghost: "text-muted" };
  const sc = useSharedValue(1);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return (
    <Animated.View style={[st, { alignSelf: "stretch" }]} className={className}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => { sc.value = withSpring(0.97, { damping: 15 }); }}
        onPressOut={() => { sc.value = withSpring(1, { damping: 15 }); }}
        className={`min-h-[44px] rounded-xl items-center justify-center ${bgMap[variant]} ${disabled ? "opacity-40" : ""}`}
      >
        <Text className={`text-[15px] font-semibold ${textMap[variant]}`}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
};

export const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <View className={`bg-white rounded-2xl border border-line ${className}`}>{children}</View>
);

const BADGE: Record<Status, string[]> = {
  Pending:  ["bg-amber-50 border-amber-200",   "text-amber-700",   "bg-amber-500"],
  Approved: ["bg-emerald-50 border-emerald-200","text-emerald-700", "bg-emerald-500"],
  Declined: ["bg-red-50 border-red-200",        "text-red-700",     "bg-red-500"],
};
export const Badge = ({ status }: { status: Status }) => (
  <View className={`flex-row items-center px-2.5 py-1 rounded-full border ${BADGE[status][0]}`}>
    <View className={`w-1.5 h-1.5 rounded-full mr-1.5 ${BADGE[status][2]}`} />
    <Text className={`text-xs font-semibold ${BADGE[status][1]}`}>{status}</Text>
  </View>
);

export const Avatar = ({ text, size = 40 }: { text: string; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2 }} className="bg-blue-50 items-center justify-center">
    <Text style={{ fontSize: size * 0.28 }} className="text-brand font-semibold">{text}</Text>
  </View>
);

export const Sheet = ({
  visible, onClose, title, subtitle, children, footer, tall, icon,
}: {
  visible: boolean; onClose: () => void; title: string; subtitle?: string;
  children: React.ReactNode; footer?: React.ReactNode; tall?: boolean; icon?: React.ReactNode;
}) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
    <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end", zIndex: 999 }}>
      <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close sheet" />
      <View style={tall ? { maxHeight: "90%" } : undefined} className="bg-white rounded-t-3xl px-5 pt-2 pb-8">
        <View className="self-center w-10 h-1 rounded-full bg-slate-300 mb-3" />
        {icon}
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 pr-3">
            <Text className="text-xl font-bold text-ink">{title}</Text>
            {subtitle ? <Text className="text-sm text-muted mt-0.5">{subtitle}</Text> : null}
          </View>
          <Pressable onPress={onClose} accessibilityLabel="Close" hitSlop={12}>
            <X size={22} color="#334155" />
          </Pressable>
        </View>
        {children}
        {footer}
      </View>
    </View>
  </Modal>
);

export function PickerSheet<T extends { name: string }>({
  visible, onClose, title, subtitle, items, value, onSelect, placeholder, render,
}: {
  visible: boolean; onClose: () => void; title: string; subtitle?: string;
  items: T[]; value: string; onSelect: (n: string) => void; placeholder: string;
  render: (i: T) => React.ReactNode;
}) {
  const [q, setQ] = React.useState("");
  const [sel, setSel] = React.useState(value);
  React.useEffect(() => { if (visible) { setSel(value); setQ(""); } }, [visible, value]);
  const list = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Sheet visible={visible} onClose={onClose} title={title} subtitle={subtitle} tall
      footer={<Button label="Select" className="mt-3" disabled={!sel} onPress={() => { onSelect(sel); onClose(); }} />}>
      <View className="flex-row items-center h-11 rounded-xl border border-line px-3 mb-3 bg-white">
        <Search size={18} color="#94A3B8" />
        <TextInput value={q} onChangeText={setQ} placeholder={placeholder} placeholderTextColor="#94A3B8"
          className="flex-1 ml-2 text-ink" accessibilityLabel={placeholder} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 360 }}>
        {list.map((i) => {
          const on = sel === i.name;
          return (
            <Pressable key={i.name} accessibilityRole="radio" accessibilityState={{ selected: on }}
              onPress={() => setSel(i.name)}
              className={`flex-row items-center p-3 mb-2 rounded-xl border ${on ? "bg-blue-50 border-brand" : "bg-white border-line"}`}>
              <View className="flex-1">{render(i)}</View>
              <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${on ? "border-brand" : "border-slate-300"}`}>
                {on ? <View className="w-3 h-3 rounded-full bg-brand" /> : null}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </Sheet>
  );
}
export { Check };
