import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { Bell, ChevronRight, CircleHelp, Globe, LogOut, Lock, Mail } from "lucide-react-native";
import { toast } from "sonner-native";
import { Avatar, Card, Screen, TAB_BAR_H } from "../components/ui";
import { useApp } from "../lib/store";
import { registerForPush } from "../lib/notifications";
import { SupportSheet } from "../components/Support";

const Row = ({ icon, label, right, onPress, danger }: any) => (
  <Pressable
    onPress={onPress}
    disabled={!onPress}
    accessibilityRole={onPress ? "button" : undefined}
    accessibilityLabel={label}
    className="flex-row items-center px-4 h-14 border-b border-line/60"
  >
    {icon}
    <Text className={`flex-1 ml-3 text-base ${danger ? "text-red-600 font-medium" : "text-ink"}`}>{label}</Text>
    {right}
  </Pressable>
);

const Group = ({ title, children }: any) => (
  <>
    <Text className="text-xs font-semibold text-muted mt-5 mb-2 px-1">{title}</Text>
    <Card className="overflow-hidden">{children}</Card>
  </>
);

export default function Account() {
  const { user, logout } = useApp();
  const [push, setPush] = useState(true);
  const [mail, setMail] = useState(true);
  const [help, setHelp] = useState(false);
  useEffect(() => { if (push) registerForPush(); }, [push]);
  if (!user) return null;
  const mgr = user.role === "manager";

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: TAB_BAR_H + 16 }}
      >
        <Text accessibilityRole="header" className="text-[26px] font-bold text-ink mb-4">Account</Text>

        {/* Profile card */}
        <Card className="p-4 flex-row items-center">
          <Avatar text={user.initials} size={56} />
          <View className="ml-3 flex-1">
            <Text className="font-bold text-ink text-base">{user.name}</Text>
            <Text className="text-xs text-muted mt-0.5">{user.email}</Text>
            <View className="flex-row items-center mt-1.5">
              <View className="bg-blue-50 px-2 py-0.5 rounded-full">
                <Text className="text-xs font-semibold text-brand">{user.roleLabel}</Text>
              </View>
              <Text className="text-xs text-slate-400 ml-2">{user.company}</Text>
            </View>
          </View>
        </Card>

        <Group title="NOTIFICATIONS">
          <Row
            icon={<Bell size={20} color="#475569" />}
            label="Push notifications"
            right={
              <Switch
                value={push}
                onValueChange={setPush}
                trackColor={{ true: "#2563EB", false: "#CBD5E1" }}
                accessibilityLabel="Toggle push notifications"
              />
            }
          />
          <Row
            icon={<Mail size={20} color="#475569" />}
            label={mgr ? "Email when a request is decided" : "Daily summary email"}
            right={
              <Switch
                value={mail}
                onValueChange={setMail}
                trackColor={{ true: "#2563EB", false: "#CBD5E1" }}
                accessibilityLabel="Toggle email notifications"
              />
            }
          />
        </Group>

        <Group title="PREFERENCES">
          <Row
            icon={<Globe size={20} color="#475569" />}
            label="Language"
            onPress={() => toast("More languages are coming soon.")}
            right={
              <View className="flex-row items-center">
                <Text className="text-muted mr-1">English</Text>
                <ChevronRight size={18} color="#94A3B8" />
              </View>
            }
          />
          <Row
            icon={<Lock size={20} color="#475569" />}
            label="Change password"
            onPress={() => toast("Ask your company admin to change your password.")}
            right={<ChevronRight size={18} color="#94A3B8" />}
          />
        </Group>

        <Group title="SUPPORT">
          <Row
            icon={<CircleHelp size={20} color="#475569" />}
            label="Help centre"
            onPress={() => setHelp(true)}
            right={<ChevronRight size={18} color="#94A3B8" />}
          />
          <Row
            icon={<LogOut size={20} color="#DC2626" />}
            label="Sign out"
            danger
            onPress={logout}
          />
        </Group>

        <Text className="text-center text-xs text-slate-400 mt-6">Labour Requests v1.0 · Build 100</Text>
      </ScrollView>

      <SupportSheet visible={help} onClose={() => setHelp(false)} />
    </Screen>
  );
}
