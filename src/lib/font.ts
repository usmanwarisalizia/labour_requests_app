import React from "react";
import { StyleSheet, Text, TextInput } from "react-native";

// Maps fontWeight to the matching Inter file so Tailwind's font-semibold etc. work with custom fonts.
const FAMILY: Record<string, string> = { "400": "Inter_400Regular", normal: "Inter_400Regular", "500": "Inter_500Medium", "600": "Inter_600SemiBold", "700": "Inter_700Bold", bold: "Inter_700Bold" };

function patch(C: any) {
  const orig = C.render;
  if (!orig || C.__inter) return;
  C.__inter = true;
  C.render = function (...args: any[]) {
    const el = orig.apply(this, args);
    const flat = (StyleSheet.flatten(el.props.style) ?? {}) as any;
    const family = FAMILY[String(flat.fontWeight ?? "400")] ?? "Inter_400Regular";
    return React.cloneElement(el, { style: [{ fontFamily: family }, el.props.style, { fontWeight: "normal" }] });
  };
}
export const applyFont = () => { patch(Text); patch(TextInput); };
