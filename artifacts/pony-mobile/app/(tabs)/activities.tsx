import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import React, { useCallback, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  useCreateActivity,
  useListActivities,
  useListPonies,
  useListRiders,
} from "@workspace/api-client-react";

import {
  Badge,
  Card,
  EmptyState,
  ErrorView,
  Header,
  LoadingView,
} from "@/components/ui";
import {
  ACTIVITY_TYPES,
  ActivityType,
  activityColor,
  fonts,
  formatLongDate,
  relativeDayLabel,
  toISODate,
  withAlpha,
} from "@/constants/theme";
import { useColors } from "@/hooks/useColors";

const DURATIONS = [30, 45, 60, 90];

function recentDays(count: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(toISODate(new Date(Date.now() - i * 86400000)));
  }
  return out;
}

export default function ActivitiesScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const activities = useListActivities();
  const ponies = useListPonies();
  const riders = useListRiders();

  const [modalOpen, setModalOpen] = useState(false);

  const onRefresh = useCallback(() => {
    activities.refetch();
  }, [activities]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header
        subtitle="Training log"
        title="Activities"
        right={
          <Pressable
            onPress={() => setModalOpen(true)}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Feather name="plus" size={16} color={colors.primaryForeground} />
            <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>Log</Text>
          </Pressable>
        }
      />

      {activities.isLoading ? (
        <LoadingView />
      ) : activities.isError ? (
        <ErrorView onRetry={onRefresh} />
      ) : activities.data && activities.data.length > 0 ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={activities.isRefetching}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        >
          <View style={{ gap: 10 }}>
            {activities.data.map((a) => {
              const tint = activityColor(a.activityType);
              return (
                <Card key={a.id}>
                  <View style={styles.row}>
                    <View
                      style={[
                        styles.typeStripe,
                        { backgroundColor: tint, borderRadius: colors.radius },
                      ]}
                    />
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={styles.rowBetween}>
                        <Badge label={a.activityType} color={tint} />
                        <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                          {relativeDayLabel(a.date)}
                        </Text>
                      </View>
                      <Text style={[styles.title, { color: colors.foreground }]}>
                        {a.pony?.name ?? "Pony"}
                        <Text style={{ color: colors.mutedForeground, fontFamily: fonts.sans }}>
                          {"  ·  "}
                          {a.rider?.name ?? "Rider"}
                        </Text>
                      </Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                        {a.durationMinutes ? (
                          <View style={styles.inline}>
                            <Feather name="clock" size={12} color={colors.mutedForeground} />
                            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                              {a.durationMinutes} min
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      {a.notes ? (
                        <Text style={[styles.notes, { color: colors.mutedForeground }]}>{a.notes}</Text>
                      ) : null}
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        </ScrollView>
      ) : (
        <EmptyState
          icon="clipboard"
          title="No activities yet"
          message="Tap Log to record your first training session."
        />
      )}

      <LogActivityModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        ponies={(ponies.data ?? []).map((p) => ({ id: p.id, name: p.name }))}
        riders={(riders.data ?? []).map((r) => ({ id: r.id, name: r.name }))}
        onCreated={() => {
          queryClient.invalidateQueries();
          setModalOpen(false);
        }}
      />
    </View>
  );
}

function LogActivityModal({
  visible,
  onClose,
  ponies,
  riders,
  onCreated,
}: {
  visible: boolean;
  onClose: () => void;
  ponies: { id: number; name: string }[];
  riders: { id: number; name: string }[];
  onCreated: () => void;
}) {
  const colors = useColors();
  const create = useCreateActivity();

  const days = useMemo(() => recentDays(10), []);
  const [date, setDate] = useState(days[0]);
  const [riderId, setRiderId] = useState<number | null>(null);
  const [ponyId, setPonyId] = useState<number | null>(null);
  const [type, setType] = useState<ActivityType>("Hacking");
  const [duration, setDuration] = useState<number>(60);
  const [notes, setNotes] = useState("");

  const valid = riderId != null && ponyId != null;

  const reset = () => {
    setDate(days[0]);
    setRiderId(null);
    setPonyId(null);
    setType("Hacking");
    setDuration(60);
    setNotes("");
  };

  const submit = () => {
    if (!valid) return;
    create.mutate(
      {
        data: {
          riderId: riderId!,
          ponyId: ponyId!,
          date,
          activityType: type,
          durationMinutes: duration,
          notes: notes.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          reset();
          onCreated();
        },
      },
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.background }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
          <Pressable onPress={onClose} hitSlop={10}>
            <Text style={[styles.modalCancel, { color: colors.mutedForeground }]}>Cancel</Text>
          </Pressable>
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>Log activity</Text>
          <Pressable onPress={submit} disabled={!valid || create.isPending} hitSlop={10}>
            <Text
              style={[
                styles.modalSave,
                { color: valid && !create.isPending ? colors.secondary : colors.mutedForeground },
              ]}
            >
              {create.isPending ? "Saving…" : "Save"}
            </Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <FieldLabel>Date</FieldLabel>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {days.map((d) => (
              <Chip key={d} label={relativeDayLabel(d)} active={date === d} onPress={() => setDate(d)} />
            ))}
          </ScrollView>
          <Text style={[styles.dateHint, { color: colors.mutedForeground }]}>{formatLongDate(date)}</Text>

          <FieldLabel>Activity type</FieldLabel>
          <View style={styles.wrapRow}>
            {ACTIVITY_TYPES.map((t) => (
              <Chip
                key={t}
                label={t}
                active={type === t}
                color={activityColor(t)}
                onPress={() => setType(t)}
              />
            ))}
          </View>

          <FieldLabel>Rider</FieldLabel>
          {riders.length === 0 ? (
            <Text style={[styles.dateHint, { color: colors.mutedForeground }]}>No riders found.</Text>
          ) : (
            <View style={styles.wrapRow}>
              {riders.map((r) => (
                <Chip key={r.id} label={r.name} active={riderId === r.id} onPress={() => setRiderId(r.id)} />
              ))}
            </View>
          )}

          <FieldLabel>Pony</FieldLabel>
          {ponies.length === 0 ? (
            <Text style={[styles.dateHint, { color: colors.mutedForeground }]}>No ponies found.</Text>
          ) : (
            <View style={styles.wrapRow}>
              {ponies.map((p) => (
                <Chip key={p.id} label={p.name} active={ponyId === p.id} onPress={() => setPonyId(p.id)} />
              ))}
            </View>
          )}

          <FieldLabel>Duration</FieldLabel>
          <View style={styles.wrapRow}>
            {DURATIONS.map((d) => (
              <Chip key={d} label={`${d} min`} active={duration === d} onPress={() => setDuration(d)} />
            ))}
          </View>

          <FieldLabel>Notes</FieldLabel>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="How did the session go?"
            placeholderTextColor={colors.mutedForeground}
            multiline
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
                borderRadius: colors.radius + 2,
              },
            ]}
          />

          {create.isError ? (
            <Text style={{ color: colors.destructive, fontFamily: fonts.sansMedium, marginTop: 12 }}>
              Something went wrong saving the activity.
            </Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return <Text style={[styles.fieldLabel, { color: colors.foreground }]}>{children}</Text>;
}

function Chip({
  label,
  active,
  onPress,
  color,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  color?: string;
}) {
  const colors = useColors();
  const tint = color ?? colors.primary;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? withAlpha(tint, 0.16) : colors.card,
          borderColor: active ? tint : colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        style={{
          fontFamily: active ? fonts.sansSemibold : fonts.sansMedium,
          fontSize: 13.5,
          color: active ? tint : colors.foreground,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 110 },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { fontFamily: fonts.sansSemibold, fontSize: 14 },
  row: { flexDirection: "row", gap: 12 },
  typeStripe: { width: 4, alignSelf: "stretch" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  inline: { flexDirection: "row", alignItems: "center", gap: 5 },
  title: { fontFamily: fonts.sansSemibold, fontSize: 15.5 },
  meta: { fontFamily: fonts.sans, fontSize: 13 },
  notes: { fontFamily: fonts.sans, fontSize: 13.5, marginTop: 2, lineHeight: 19 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: { fontFamily: fonts.serifBold, fontSize: 18 },
  modalCancel: { fontFamily: fonts.sansMedium, fontSize: 15 },
  modalSave: { fontFamily: fonts.sansBold, fontSize: 15 },
  fieldLabel: { fontFamily: fonts.sansSemibold, fontSize: 13, marginTop: 22, marginBottom: 10 },
  chipRow: { gap: 8, paddingRight: 8 },
  wrapRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderWidth: 1 },
  dateHint: { fontFamily: fonts.sans, fontSize: 13, marginTop: 8 },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    fontFamily: fonts.sans,
    fontSize: 15,
    minHeight: 88,
    textAlignVertical: "top",
  },
});
