import React, { useState } from "react";
import { Linking, Text, TextInput, View } from "react-native";
import { Mail } from "lucide-react-native";
import { toast } from "sonner-native";
import { Button, Sheet } from "./ui";
import { SUPPORT_EMAIL } from "../lib/data";
import { useApp } from "../lib/store";

export function SupportSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { user } = useApp();
  const [msg, setMsg] = useState("");
  const send = () => {
    if (msg.trim().length < 5) return toast.error("Please describe the problem first.");
    const body = `${msg.trim()}\n\nFrom: ${user?.email ?? "not signed in"}`;
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Labour Requests support")}&body=${encodeURIComponent(body)}`)
      .then(() => { setMsg(""); onClose(); })
      .catch(() => toast.error(`Couldn’t open your email app. Write to ${SUPPORT_EMAIL}.`));
  };
  return (
    <Sheet visible={visible} onClose={onClose} title="Contact support" subtitle="We usually reply within one working day.">
      <Text onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} accessibilityRole="link" className="flex-row text-brand font-semibold mb-3">{SUPPORT_EMAIL}</Text>
      <View className="flex-row items-center mb-1"><Mail size={16} color="#64748B" /><Text className="ml-2 text-sm font-semibold text-ink">How can we help?</Text></View>
      <TextInput value={msg} onChangeText={setMsg} multiline textAlignVertical="top" placeholder="Describe the problem you’re having" placeholderTextColor="#94A3B8" accessibilityLabel="Support message" className="min-h-[100px] rounded-xl border border-line p-3 text-ink mb-4" />
      <Button label="Send message" onPress={send} />
    </Sheet>
  );
}
