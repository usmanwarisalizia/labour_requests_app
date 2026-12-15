import React, { useState } from "react";
import { Pressable, Text, TextInput, View, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Eye, EyeOff, HardHat, Check } from "lucide-react-native";
import { toast } from "sonner-native";
import { Button } from "../components/ui";
import { useApp } from "../lib/store";
import { SupportSheet } from "../components/Support";

export default function Login() {
  const { login } = useApp();
  const [email, setEmail] = useState("ahmed.raza@alnoorbuild.com");
  const [pw, setPw] = useState("password1");
  const [show, setShow] = useState(false);
  const [keep, setKeep] = useState(true);
  const [help, setHelp] = useState(false);
  const submit = () => { if (!login(email, pw, keep)) toast.error("Incorrect email or password. Check your details and try again."); };
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="px-5 pt-6 pb-6 flex-grow" keyboardShouldPersistTaps="handled">
          <View className="flex-row items-center mb-8">
            <View className="w-9 h-9 rounded-lg bg-brand items-center justify-center mr-2"><HardHat size={20} color="#fff" /></View>
            <Text className="font-semibold text-ink text-base">Labour Requests</Text>
          </View>
          <Text accessibilityRole="header" className="text-[26px] font-bold text-ink">Welcome back</Text>
          <Text className="text-muted mt-1 mb-6">Sign in to request workers and track approvals for your sites.</Text>
          <Text className="text-sm font-medium text-ink mb-1.5">Work email</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" accessibilityLabel="Work email"
            className="h-12 rounded-xl border border-line bg-white px-3 text-ink mb-4" />
          <Text className="text-sm font-medium text-ink mb-1.5">Password</Text>
          <View className="h-12 rounded-xl border border-line bg-white px-3 flex-row items-center mb-4">
            <TextInput value={pw} onChangeText={setPw} secureTextEntry={!show} autoComplete="password" textContentType="password" accessibilityLabel="Password" className="flex-1 text-ink" />
            <Pressable onPress={() => setShow(!show)} accessibilityLabel={show ? "Hide password" : "Show password"} hitSlop={10}>
              {show ? <EyeOff size={20} color="#94A3B8" /> : <Eye size={20} color="#94A3B8" />}
            </Pressable>
          </View>
          <View className="flex-row items-center justify-between mb-6">
            <Pressable onPress={() => setKeep(!keep)} accessibilityRole="checkbox" accessibilityState={{ checked: keep }} className="flex-row items-center">
              <View className={`w-5 h-5 rounded items-center justify-center mr-2 ${keep ? "bg-brand" : "bg-white border border-line"}`}>{keep ? <Check size={14} color="#fff" /> : null}</View>
              <Text className="text-sm text-ink">Keep me signed in</Text>
            </Pressable>
            <Pressable onPress={() => toast("Ask your company admin to reset your password.")}><Text className="text-sm font-semibold text-brand">Forgot password?</Text></Pressable>
          </View>
          <Button label="Sign in" onPress={submit} />
          <View className="flex-1" />
          <Text className="text-center text-xs text-slate-400 mt-10">Accounts are created by your company admin.</Text>
          <Text className="text-center text-xs text-slate-400 mt-1">Trouble signing in? <Text className="font-semibold text-brand" onPress={() => setHelp(true)}>Contact support</Text></Text>
        </ScrollView>
      </KeyboardAvoidingView>
      <SupportSheet visible={help} onClose={() => setHelp(false)} />
    </SafeAreaView>
  );
}
