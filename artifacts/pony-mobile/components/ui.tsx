import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextProps,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts, withAlpha } from "@/constants/theme";
import { useColors } from "@/hooks/useColors";

/** Top inset for custom headers (web preview has no native safe area). */
export function useTopInset(): number {
  const insets = useSafeAreaInsets();
  return Platform.OS === "web" ? 16 : insets.top;
}

export function Serif(props: TextProps) {
  const colors = useColors();
  return (
    <Text
      {...props}
      style={[{ fontFamily: fonts.serifBold, color: colors.foreground }, props.style]}
    />
  );
}

export function Body(props: TextProps) {
  const colors = useColors();
  return (
    <Text
      {...props}
      style={[{ fontFamily: fonts.sans, color: colors.foreground }, props.style]}
    />
  );
}

export function Header({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const colors = useColors();
  const top = useTopInset();
  return (
    <View
      style={[
        styles.header,
        { paddingTop: top + 14, backgroundColor: colors.background, borderBottomColor: colors.border },
      ]}
    >
      <View style={{ flex: 1 }}>
        {subtitle ? (
          <Text style={[styles.eyebrow, { color: colors.secondary }]}>{subtitle}</Text>
        ) : null}
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{title}</Text>
      </View>
      {right ? <View>{right}</View> : null}
    </View>
  );
}

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  const colors = useColors();
  const content = (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius + 4 },
        style,
      ]}
    >
      {children}
    </View>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        {content}
      </Pressable>
    );
  }
  return content;
}

export function Badge({ label, color }: { label: string; color: string }) {
  const colors = useColors();
  return (
    <View style={[styles.badge, { backgroundColor: withAlpha(color, 0.14), borderRadius: colors.radius }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function Avatar({ name, size = 44, color }: { name: string; size?: number; color?: string }) {
  const colors = useColors();
  const bg = color ?? colors.primary;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: withAlpha(bg, 0.14),
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontFamily: fonts.serifBold, fontSize: size * 0.38, color: bg }}>{initials}</Text>
    </View>
  );
}

export function StatCard({
  icon,
  label,
  value,
  tint,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  tint: string;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius + 4 },
      ]}
    >
      <View
        style={[
          styles.statIcon,
          { backgroundColor: withAlpha(tint, 0.14), borderRadius: colors.radius + 2 },
        ]}
      >
        <Feather name={icon} size={18} color={tint} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{children}</Text>;
}

export function LoadingView() {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  message: string;
}) {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.muted,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 14,
        }}
      >
        <Feather name={icon} size={26} color={colors.mutedForeground} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{title}</Text>
      <Text style={[styles.emptyMsg, { color: colors.mutedForeground }]}>{message}</Text>
    </View>
  );
}

export function ErrorView({ onRetry }: { onRetry: () => void }) {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <Feather name="alert-triangle" size={28} color={colors.destructive} />
      <Text style={[styles.emptyTitle, { color: colors.foreground, marginTop: 12 }]}>
        Couldn&apos;t load data
      </Text>
      <Text style={[styles.emptyMsg, { color: colors.mutedForeground }]}>
        Check the yard server is running and try again.
      </Text>
      <Pressable
        onPress={onRetry}
        style={({ pressed }) => [
          styles.retryBtn,
          { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Feather name="refresh-cw" size={15} color={colors.primaryForeground} />
        <Text style={[styles.retryText, { color: colors.primaryForeground }]}>Retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
  },
  eyebrow: {
    fontFamily: fonts.sansSemibold,
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  headerTitle: { fontFamily: fonts.serifBold, fontSize: 30, letterSpacing: -0.5 },
  card: { padding: 16, borderWidth: StyleSheet.hairlineWidth },
  badge: { paddingHorizontal: 9, paddingVertical: 3, alignSelf: "flex-start" },
  badgeText: { fontFamily: fonts.sansSemibold, fontSize: 11.5, letterSpacing: 0.3 },
  statCard: { flex: 1, padding: 14, borderWidth: StyleSheet.hairlineWidth, minWidth: 0 },
  statIcon: { width: 34, height: 34, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  statValue: { fontFamily: fonts.serifBold, fontSize: 24, letterSpacing: -0.5 },
  statLabel: { fontFamily: fonts.sansMedium, fontSize: 12.5, marginTop: 2 },
  sectionTitle: { fontFamily: fonts.serifBold, fontSize: 19, marginBottom: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, minHeight: 220 },
  emptyTitle: { fontFamily: fonts.serifBold, fontSize: 17 },
  emptyMsg: { fontFamily: fonts.sans, fontSize: 14, textAlign: "center", marginTop: 5, lineHeight: 20 },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 18,
  },
  retryText: { fontFamily: fonts.sansSemibold, fontSize: 14 },
});
