// Font families are loaded via useFonts in App.tsx and applied through
// NativeWind className utilities (font-normal, font-medium, font-semibold, font-bold).
// The previous monkey-patch of Text.render is incompatible with React Native 0.76
// new architecture (Fabric) and has been removed.
export const applyFont = () => {};
