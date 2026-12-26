import { Feather } from "@expo/vector-icons";
import React, { useCallback } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  useGetDashboardSummary,
  useGetPopularPonies,
  useGetUpcomingBookings,
} from "@workspace/api-client-react";

import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorView,
  Header,
  LoadingView,
  SectionTitle,
  StatCard,
} from "@/components/ui";
import { fonts, relativeDayLabel, statusColor, withAlpha } from "@/constants/theme";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const colors = useColors();
  const summary = useGetDashboardSummary();
  const upcoming = useGetUpcomingBookings();
  const popular = useGetPopularPonies();

  const refreshing =
    summary.isRefetching || upcoming.isRefetching || popular.isRefetching;

  const onRefresh = useCallback(() => {
    summary.refetch();
    upcoming.refetch();
    popular.refetch();
  }, [summary, upcoming, popular]);

  const isLoading = summary.isLoading || upcoming.isLoading || popular.isLoading;
  const isError = summary.isError || upcoming.isError || popular.isError;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header subtitle="Fox Fell Yard" title="Dashboard" />
      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView onRetry={onRefresh} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
        >
          <View style={styles.statRow}>
            <StatCard
              icon="home"
              label="Ponies"
              value={`${summary.data?.availablePonies ?? 0} / ${summary.data?.totalPonies ?? 0}`}
              tint={colors.secondary}
            />
            <StatCard
              icon="users"
              label="Riders"
              value={String(summary.data?.totalRiders ?? 0)}
              tint={colors.primary}
            />
          </View>
          <View style={styles.statRow}>
            <StatCard
              icon="check-circle"
              label="Rides done"
              value={String(summary.data?.completedRides ?? 0)}
              tint="#3f7d52"
            />
            <StatCard
              icon="users"
              label="Riders"
              value={String(summary.data?.totalRiders ?? 0)}
              tint="#2f6f8f"
            />
          </View>

          <View
            style={[
              styles.poniesBar,
              { backgroundColor: colors.forest, borderRadius: colors.radius + 4 },
            ]}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: withAlpha(colors.secondary, 0.22),
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Feather name="award" size={18} color={colors.secondary} />
              </View>
              <View>
                <Text style={styles.poniesValue}>
                  {summary.data?.availablePonies ?? 0} / {summary.data?.totalPonies ?? 0}
                </Text>
                <Text style={styles.poniesLabel}>Ponies available today</Text>
              </View>
            </View>
          </View>

          <View style={{ marginTop: 26 }}>
            <SectionTitle>Upcoming rides</SectionTitle>
            {upcoming.data && upcoming.data.length > 0 ? (
              <View style={{ gap: 10 }}>
                {upcoming.data.slice(0, 6).map((b) => (
                  <Card key={b.id}>
                    <View style={styles.rowBetween}>
                      <View style={{ flex: 1, gap: 3 }}>
                        <Text style={[styles.itemTitle, { color: colors.foreground }]}>
                          {b.pony.name}
                          <Text style={{ color: colors.mutedForeground, fontFamily: fonts.sans }}>
                            {"  ·  "}
                            {b.rider.name}
                          </Text>
                        </Text>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                          <Feather name="calendar" size={13} color={colors.mutedForeground} />
                          <Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>
                            {relativeDayLabel(b.date)} · {b.timeSlot} · {b.durationMinutes}m
                          </Text>
                        </View>
                      </View>
                      <Badge label={b.status} color={statusColor(b.status)} />
                    </View>
                  </Card>
                ))}
              </View>
            ) : (
              <Card>
                <Text style={{ fontFamily: fonts.sans, color: colors.mutedForeground }}>
                  No upcoming rides booked.
                </Text>
              </Card>
            )}
          </View>

          <View style={{ marginTop: 26 }}>
            <SectionTitle>Popular ponies</SectionTitle>
            {popular.data && popular.data.length > 0 ? (
              <View style={{ gap: 10 }}>
                {popular.data.slice(0, 5).map((p) => (
                  <Card key={p.pony.id}>
                    <View style={styles.rowBetween}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
                        <Avatar name={p.pony.name} color={colors.secondary} />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.itemTitle, { color: colors.foreground }]}>
                            {p.pony.name}
                          </Text>
                          <Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>
                            {p.pony.breed}
                          </Text>
                        </View>
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <Text style={[styles.bigCount, { color: colors.primary }]}>
                          {p.totalBookings}
                        </Text>
                        <Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>
                          bookings
                        </Text>
                      </View>
                    </View>
                  </Card>
                ))}
              </View>
            ) : (
              <EmptyState icon="award" title="No data yet" message="Ride bookings will appear here." />
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 110 },
  statRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  poniesBar: { padding: 16, marginTop: 4 },
  poniesValue: { fontFamily: fonts.serifBold, fontSize: 20, color: "#f9f7f4" },
  poniesLabel: { fontFamily: fonts.sansMedium, fontSize: 13, color: "#c9d4cc", marginTop: 1 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  itemTitle: { fontFamily: fonts.sansSemibold, fontSize: 15.5 },
  itemMeta: { fontFamily: fonts.sans, fontSize: 13 },
  bigCount: { fontFamily: fonts.serifBold, fontSize: 22 },
});
