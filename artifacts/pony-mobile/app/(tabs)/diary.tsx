import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  useListActivities,
  useListBookings,
  useListPonies,
  useListRiders,
} from "@workspace/api-client-react";

import { Badge, Card, ErrorView, Header, LoadingView } from "@/components/ui";
import {
  activityColor,
  fonts,
  formatLongDate,
  formatMonthYear,
  monthGrid,
  statusColor,
  toISODate,
  WEEKDAYS,
  withAlpha,
} from "@/constants/theme";
import { useColors } from "@/hooks/useColors";

export default function DiaryScreen() {
  const colors = useColors();
  const bookings = useListBookings();
  const activities = useListActivities();
  const ponies = useListPonies();
  const riders = useListRiders();

  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selected, setSelected] = useState(toISODate(today));

  const ponyName = useMemo(() => {
    const m = new Map<number, string>();
    (ponies.data ?? []).forEach((p) => m.set(p.id, p.name));
    return m;
  }, [ponies.data]);
  const riderName = useMemo(() => {
    const m = new Map<number, string>();
    (riders.data ?? []).forEach((r) => m.set(r.id, r.name));
    return m;
  }, [riders.data]);

  const byDate = useMemo(() => {
    const map = new Map<string, { bookings: number; activities: string[] }>();
    (bookings.data ?? []).forEach((b) => {
      const e = map.get(b.date) ?? { bookings: 0, activities: [] };
      e.bookings += 1;
      map.set(b.date, e);
    });
    (activities.data ?? []).forEach((a) => {
      const e = map.get(a.date) ?? { bookings: 0, activities: [] };
      e.activities.push(a.activityType);
      map.set(a.date, e);
    });
    return map;
  }, [bookings.data, activities.data]);

  const cells = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor]);

  const selectedBookings = (bookings.data ?? []).filter((b) => b.date === selected);
  const selectedActivities = (activities.data ?? []).filter((a) => a.date === selected);

  const isLoading =
    bookings.isLoading || activities.isLoading || ponies.isLoading || riders.isLoading;
  const isError = bookings.isError || activities.isError;

  const shiftMonth = (delta: number) => {
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const todayISO = toISODate(today);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header subtitle="Yard calendar" title="Diary" />
      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView onRetry={() => { bookings.refetch(); activities.refetch(); }} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Card style={{ padding: 14 }}>
            <View style={styles.monthNav}>
              <Pressable onPress={() => shiftMonth(-1)} hitSlop={12} style={styles.navBtn}>
                <Feather name="chevron-left" size={20} color={colors.foreground} />
              </Pressable>
              <Text style={[styles.monthTitle, { color: colors.foreground }]}>
                {formatMonthYear(cursor.year, cursor.month)}
              </Text>
              <Pressable onPress={() => shiftMonth(1)} hitSlop={12} style={styles.navBtn}>
                <Feather name="chevron-right" size={20} color={colors.foreground} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((w) => (
                <Text key={w} style={[styles.weekday, { color: colors.mutedForeground }]}>
                  {w}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((d, i) => {
                if (!d) return <View key={i} style={styles.cell} />;
                const iso = toISODate(d);
                const entry = byDate.get(iso);
                const isSelected = iso === selected;
                const isToday = iso === todayISO;
                return (
                  <Pressable
                    key={i}
                    style={styles.cell}
                    onPress={() => setSelected(iso)}
                  >
                    <View
                      style={[
                        styles.dayInner,
                        isSelected && { backgroundColor: colors.primary, borderRadius: colors.radius + 2 },
                        !isSelected && isToday && {
                          borderWidth: 1.5,
                          borderColor: colors.secondary,
                          borderRadius: colors.radius + 2,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: isToday || isSelected ? fonts.sansSemibold : fonts.sans,
                          fontSize: 14.5,
                          color: isSelected ? colors.primaryForeground : colors.foreground,
                        }}
                      >
                        {d.getDate()}
                      </Text>
                      <View style={styles.dotRow}>
                        {entry?.bookings ? (
                          <View
                            style={[
                              styles.dot,
                              { backgroundColor: isSelected ? colors.primaryForeground : colors.secondary },
                            ]}
                          />
                        ) : null}
                        {entry?.activities.slice(0, 2).map((t, k) => (
                          <View
                            key={k}
                            style={[
                              styles.dot,
                              { backgroundColor: isSelected ? colors.primaryForeground : activityColor(t) },
                            ]}
                          />
                        ))}
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: colors.secondary }]} />
                <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Bookings</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: "#3f7d52" }]} />
                <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Activities</Text>
              </View>
            </View>
          </Card>

          <Text style={[styles.dayHeading, { color: colors.foreground }]}>{formatLongDate(selected)}</Text>

          {selectedBookings.length === 0 && selectedActivities.length === 0 ? (
            <Card>
              <Text style={{ fontFamily: fonts.sans, color: colors.mutedForeground }}>
                Nothing scheduled for this day.
              </Text>
            </Card>
          ) : (
            <View style={{ gap: 10 }}>
              {selectedBookings.map((b) => (
                <Card key={`b-${b.id}`}>
                  <View style={styles.entryRow}>
                    <View
                      style={[styles.entryIcon, { backgroundColor: withAlpha(colors.secondary, 0.14) }]}
                    >
                      <Feather name="calendar" size={16} color={colors.secondary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.entryTitle, { color: colors.foreground }]}>
                        {ponyName.get(b.ponyId) ?? "Pony"}
                        <Text style={{ color: colors.mutedForeground, fontFamily: fonts.sans }}>
                          {"  ·  "}
                          {riderName.get(b.riderId) ?? "Rider"}
                        </Text>
                      </Text>
                      <Text style={[styles.entryMeta, { color: colors.mutedForeground }]}>
                        Booking · {b.timeSlot} · {b.durationMinutes}m
                      </Text>
                    </View>
                    <Badge label={b.status} color={statusColor(b.status)} />
                  </View>
                </Card>
              ))}
              {selectedActivities.map((a) => {
                const tint = activityColor(a.activityType);
                return (
                  <Card key={`a-${a.id}`}>
                    <View style={styles.entryRow}>
                      <View style={[styles.entryIcon, { backgroundColor: withAlpha(tint, 0.14) }]}>
                        <Feather name="activity" size={16} color={tint} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.entryTitle, { color: colors.foreground }]}>
                          {a.pony?.name ?? "Pony"}
                          <Text style={{ color: colors.mutedForeground, fontFamily: fonts.sans }}>
                            {"  ·  "}
                            {a.rider?.name ?? "Rider"}
                          </Text>
                        </Text>
                        <Text style={[styles.entryMeta, { color: colors.mutedForeground }]}>
                          {a.activityType}
                          {a.durationMinutes ? ` · ${a.durationMinutes}m` : ""}
                        </Text>
                      </View>
                      <Badge label="Activity" color={tint} />
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 110 },
  monthNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  navBtn: { padding: 4 },
  monthTitle: { fontFamily: fonts.serifBold, fontSize: 18 },
  weekRow: { flexDirection: "row", marginBottom: 6 },
  weekday: { flex: 1, textAlign: "center", fontFamily: fonts.sansSemibold, fontSize: 11.5 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 2 },
  dayInner: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3 },
  dotRow: { flexDirection: "row", gap: 2, height: 5, alignItems: "center" },
  dot: { width: 5, height: 5, borderRadius: 2.5 },
  legend: { flexDirection: "row", gap: 18, marginTop: 12, justifyContent: "center" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendText: { fontFamily: fonts.sansMedium, fontSize: 12 },
  dayHeading: { fontFamily: fonts.serifBold, fontSize: 18, marginTop: 24, marginBottom: 12 },
  entryRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  entryIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  entryTitle: { fontFamily: fonts.sansSemibold, fontSize: 15 },
  entryMeta: { fontFamily: fonts.sans, fontSize: 13, marginTop: 2 },
});
