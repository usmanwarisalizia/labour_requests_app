import React, { useState } from "react";
import {
  Dimensions, Image, Pressable, ScrollView, Text, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight, CheckCircle2, MapPin, User2, Calendar } from "lucide-react-native";
import { toast } from "sonner-native";
import { Button } from "../components/ui";

// Real Unsplash construction photos
const PHOTOS = [
  {
    uri: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80",
    label: "Brick partition walls – east side",
  },
  {
    uri: "https://images.unsplash.com/photo-1590644365607-5d8c0a5e5e5e?w=800&q=80",
    label: "Scaffolding – Level 3 exterior",
  },
  {
    uri: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&q=80",
    label: "Cement mixer – ground floor",
  },
  {
    uri: "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=800&q=80",
    label: "Construction materials – storage area",
  },
];

const FALLBACK_PHOTOS = [
  {
    uri: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80",
    label: "Brick partition walls – east side",
  },
  {
    uri: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80",
    label: "Scaffolding – Level 3 exterior",
  },
  {
    uri: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&q=80",
    label: "Cement mixer – ground floor",
  },
  {
    uri: "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=800&q=80",
    label: "Construction materials – storage area",
  },
];

const { width: SW } = Dimensions.get("window");

export default function ImageApproval({ navigation }: any) {
  const [active, setActive] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});
  const n = FALLBACK_PHOTOS.length;

  const step = (d: number) => setActive((a) => ((a + d) % n + n) % n);

  const handleConfirm = () => {
    setConfirmed(true);
    toast.success("Photos confirmed. Ahmed Raza has been notified.");
    setTimeout(() => navigation.goBack(), 1200);
  };

  const photo = FALLBACK_PHOTOS[active];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1325" }} edges={["top", "bottom"]}>
      {/* Top bar */}
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 }}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" }}
        >
          <ChevronLeft size={22} color="#fff" />
        </Pressable>
        <Text style={{ flex: 1, textAlign: "center", color: "#fff", fontWeight: "700", fontSize: 16 }}>
          Image Approval
        </Text>
        {/* Counter badge */}
        <View style={{ backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 }}>
          <Text style={{ color: "#fff", fontSize: 13, fontWeight: "600" }}>{active + 1} of {n}</Text>
        </View>
      </View>

      {/* Main image */}
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", position: "relative" }}>
        <Image
          source={{ uri: photo.uri }}
          resizeMode="cover"
          style={{ width: SW, height: SW * 1.05 }}
          accessibilityLabel={photo.label}
        />

        {/* Dark gradient overlay at bottom of image */}
        <View
          style={{
            position: "absolute", bottom: 0, left: 0, right: 0, height: 80,
            backgroundColor: "rgba(11,19,37,0.72)",
          }}
        />

        {/* Prev / Next arrows */}
        {n > 1 ? (
          <>
            <Pressable
              onPress={() => step(-1)}
              accessibilityRole="button"
              accessibilityLabel="Previous photo"
              style={{ position: "absolute", left: 12, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" }}
            >
              <ChevronLeft size={22} color="#fff" />
            </Pressable>
            <Pressable
              onPress={() => step(1)}
              accessibilityRole="button"
              accessibilityLabel="Next photo"
              style={{ position: "absolute", right: 12, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" }}
            >
              <ChevronRight size={22} color="#fff" />
            </Pressable>
          </>
        ) : null}

        {/* Dot indicators */}
        <View style={{ position: "absolute", bottom: 12, flexDirection: "row", alignSelf: "center" }}>
          {FALLBACK_PHOTOS.map((_, i) => (
            <Pressable key={i} onPress={() => setActive(i)} accessibilityRole="button" accessibilityLabel={`Photo ${i + 1}`}>
              <View style={{
                width: i === active ? 20 : 6, height: 6, borderRadius: 3,
                backgroundColor: i === active ? "#2563EB" : "rgba(255,255,255,0.4)",
                marginHorizontal: 3,
              }} />
            </Pressable>
          ))}
        </View>
      </View>

      {/* Bottom panel */}
      <View style={{ backgroundColor: "#0B1325", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 }}>
        {/* Thumbnail strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 14 }}
        >
          {FALLBACK_PHOTOS.map((p, i) => (
            <Pressable
              key={i}
              onPress={() => setActive(i)}
              accessibilityRole="button"
              accessibilityLabel={`Select photo ${i + 1}`}
              style={{
                marginRight: 10,
                borderRadius: 10,
                borderWidth: i === active ? 2 : 1.5,
                borderColor: i === active ? "#2563EB" : "rgba(255,255,255,0.2)",
                overflow: "hidden",
              }}
            >
              <Image
                source={{ uri: p.uri }}
                style={{ width: 64, height: 64, opacity: i === active ? 1 : 0.55 }}
                accessibilityLabel={`Thumbnail ${i + 1}`}
              />
              {i === active ? (
                <View style={{ position: "absolute", top: 4, right: 4, backgroundColor: "#2563EB", borderRadius: 10, padding: 2 }}>
                  <CheckCircle2 size={12} color="#fff" />
                </View>
              ) : null}
            </Pressable>
          ))}
        </ScrollView>

        {/* Project info card */}
        <View style={{ backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 16, padding: 14, marginBottom: 14 }}>
          <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15, marginBottom: 8 }}>
            Level 3 – partition walls, east side
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
            <MapPin size={13} color="#94A3B8" />
            <Text style={{ color: "#94A3B8", fontSize: 12, marginLeft: 5 }}>Bayview Tower – Block B · Clifton, Karachi</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
            <User2 size={13} color="#94A3B8" />
            <Text style={{ color: "#94A3B8", fontSize: 12, marginLeft: 5 }}>Added by Ahmed Raza · 13 Dec</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Calendar size={13} color="#94A3B8" />
            <Text style={{ color: "#94A3B8", fontSize: 12, marginLeft: 5 }}>Required date: 18 Dec · In 5 days</Text>
          </View>

          {/* Photo label */}
          <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)" }}>
            <Text style={{ color: "#CBD5E1", fontSize: 12, fontStyle: "italic" }}>{photo.label}</Text>
          </View>
        </View>

        {/* Confirm button */}
        {confirmed ? (
          <View style={{ height: 48, borderRadius: 14, backgroundColor: "#059669", alignItems: "center", justifyContent: "center", flexDirection: "row" }}>
            <CheckCircle2 size={18} color="#fff" />
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15, marginLeft: 8 }}>Photos Confirmed</Text>
          </View>
        ) : (
          <Pressable
            onPress={handleConfirm}
            accessibilityRole="button"
            accessibilityLabel="Confirm photos"
            style={{ height: 52, borderRadius: 14, backgroundColor: "#2563EB", alignItems: "center", justifyContent: "center", flexDirection: "row" }}
          >
            <CheckCircle2 size={20} color="#fff" />
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16, marginLeft: 10 }}>Confirm Photos</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}
