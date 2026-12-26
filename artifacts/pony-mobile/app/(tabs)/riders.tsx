import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useState } from "react";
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
  Rider,
  useCreateRider,
  useListRiders,
  useUpdateRider,
} from "@workspace/api-client-react";

import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorView,
  Header,
  LoadingView,
} from "@/components/ui";
import { capitalize, fonts, levelColor, withAlpha } from "@/constants/theme";
import { useColors } from "@/hooks/useColors";

const EXPERIENCE_LEVELS = ["beginner", "intermediate", "advanced"] as const;
type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RidersScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const riders = useListRiders();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Rider | null>(null);

  const onRefresh = useCallback(() => {
    riders.refetch();
  }, [riders]);

  const openAdd = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditing(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((rider: Rider) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditing(rider);
    setFormOpen(true);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header
        subtitle="Yard members"
        title="Riders"
        right={
          <Pressable
            onPress={openAdd}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Feather name="plus" size={16} color={colors.primaryForeground} />
            <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>Add</Text>
          </Pressable>
        }
      />
      {riders.isLoading ? (
        <LoadingView />
      ) : riders.isError ? (
        <ErrorView onRetry={onRefresh} />
      ) : riders.data && riders.data.length > 0 ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={riders.isRefetching}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        >
          <View style={{ gap: 10 }}>
            {riders.data.map((r) => {
              const lvl = levelColor(r.experienceLevel);
              return (
                <Card key={r.id} onPress={() => openEdit(r)}>
                  <View style={styles.row}>
                    <Avatar name={r.name} color={lvl} size={50} />
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={styles.rowBetween}>
                        <Text style={[styles.name, { color: colors.foreground }]}>{r.name}</Text>
                        <Badge label={capitalize(r.experienceLevel)} color={lvl} />
                      </View>
                      <View style={styles.inline}>
                        <Feather name="mail" size={13} color={colors.mutedForeground} />
                        <Text style={[styles.meta, { color: colors.mutedForeground }]} numberOfLines={1}>
                          {r.email}
                        </Text>
                      </View>
                      {r.phone ? (
                        <View style={styles.inline}>
                          <Feather name="phone" size={13} color={colors.mutedForeground} />
                          <Text style={[styles.meta, { color: colors.mutedForeground }]}>{r.phone}</Text>
                        </View>
                      ) : null}
                      <View style={styles.statsRow}>
                        <View style={styles.inline}>
                          <Feather name="award" size={13} color={colors.secondary} />
                          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                            {r.totalRides} rides
                          </Text>
                        </View>
                        {r.age != null ? (
                          <View style={styles.inline}>
                            <Feather name="user" size={13} color={colors.mutedForeground} />
                            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                              Age {r.age}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                    <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
                  </View>
                </Card>
              );
            })}
          </View>
        </ScrollView>
      ) : (
        <EmptyState icon="users" title="No riders yet" message="Tap Add to register your first rider." />
      )}

      <RiderFormModal
        visible={formOpen}
        rider={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          queryClient.invalidateQueries();
          setFormOpen(false);
        }}
      />
    </View>
  );
}

function RiderFormModal({
  visible,
  rider,
  onClose,
  onSaved,
}: {
  visible: boolean;
  rider: Rider | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const colors = useColors();
  const create = useCreateRider();
  const update = useUpdateRider();
  const isEdit = rider != null;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [level, setLevel] = useState<ExperienceLevel>("beginner");
  const [age, setAge] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setShowErrors(false);
    setName(rider?.name ?? "");
    setEmail(rider?.email ?? "");
    setPhone(rider?.phone ?? "");
    setLevel((rider?.experienceLevel as ExperienceLevel) ?? "beginner");
    setAge(rider?.age != null ? String(rider.age) : "");
  }, [visible, rider]);

  const nameError = name.trim().length === 0;
  const emailError = !EMAIL_RE.test(email.trim());
  const ageTrimmed = age.trim();
  const ageError = ageTrimmed.length > 0 && !/^\d{1,3}$/.test(ageTrimmed);
  const valid = !nameError && !emailError && !ageError;

  const pending = create.isPending || update.isPending;
  const isError = create.isError || update.isError;

  const submit = () => {
    if (!valid) {
      setShowErrors(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    const ageValue = ageTrimmed.length > 0 ? Number(ageTrimmed) : undefined;
    const onSuccess = () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSaved();
    };

    if (isEdit && rider) {
      update.mutate(
        {
          id: rider.id,
          data: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim() || undefined,
            experienceLevel: level,
            age: ageValue,
          },
        },
        { onSuccess },
      );
    } else {
      create.mutate(
        {
          data: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim() || undefined,
            experienceLevel: level,
            age: ageValue,
          },
        },
        { onSuccess },
      );
    }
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
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>
            {isEdit ? "Edit rider" : "Add rider"}
          </Text>
          <Pressable onPress={submit} disabled={pending} hitSlop={10}>
            <Text
              style={[
                styles.modalSave,
                { color: pending ? colors.mutedForeground : colors.secondary },
              ]}
            >
              {pending ? "Saving…" : "Save"}
            </Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <FieldLabel>Name</FieldLabel>
          <Field
            value={name}
            onChangeText={setName}
            placeholder="Full name"
            invalid={showErrors && nameError}
          />
          {showErrors && nameError ? <FieldError>Name is required.</FieldError> : null}

          <FieldLabel>Email</FieldLabel>
          <Field
            value={email}
            onChangeText={setEmail}
            placeholder="rider@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            invalid={showErrors && emailError}
          />
          {showErrors && emailError ? <FieldError>Enter a valid email address.</FieldError> : null}

          <FieldLabel>Phone</FieldLabel>
          <Field
            value={phone}
            onChangeText={setPhone}
            placeholder="Optional"
            keyboardType="phone-pad"
          />

          <FieldLabel>Experience level</FieldLabel>
          <View style={styles.wrapRow}>
            {EXPERIENCE_LEVELS.map((l) => (
              <Chip
                key={l}
                label={capitalize(l)}
                active={level === l}
                color={levelColor(l)}
                onPress={() => setLevel(l)}
              />
            ))}
          </View>

          <FieldLabel>Age</FieldLabel>
          <Field
            value={age}
            onChangeText={setAge}
            placeholder="Optional"
            keyboardType="number-pad"
            invalid={showErrors && ageError}
          />
          {showErrors && ageError ? <FieldError>Enter a valid age.</FieldError> : null}

          {isError ? (
            <Text style={{ color: colors.destructive, fontFamily: fonts.sansMedium, marginTop: 16 }}>
              Something went wrong saving the rider. Please try again.
            </Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Field({
  invalid,
  ...props
}: React.ComponentProps<typeof TextInput> & { invalid?: boolean }) {
  const colors = useColors();
  return (
    <TextInput
      placeholderTextColor={colors.mutedForeground}
      {...props}
      style={[
        styles.input,
        {
          backgroundColor: colors.card,
          borderColor: invalid ? colors.destructive : colors.border,
          color: colors.foreground,
          borderRadius: colors.radius + 2,
        },
      ]}
    />
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return <Text style={[styles.fieldLabel, { color: colors.foreground }]}>{children}</Text>;
}

function FieldError({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return (
    <Text style={[styles.fieldError, { color: colors.destructive }]}>{children}</Text>
  );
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
  row: { flexDirection: "row", gap: 14, alignItems: "center" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  inline: { flexDirection: "row", alignItems: "center", gap: 6 },
  statsRow: { flexDirection: "row", gap: 16, marginTop: 4 },
  name: { fontFamily: fonts.serifBold, fontSize: 17, flex: 1 },
  meta: { fontFamily: fonts.sans, fontSize: 13.5, flexShrink: 1 },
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
  fieldError: { fontFamily: fonts.sansMedium, fontSize: 12.5, marginTop: 6 },
  wrapRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderWidth: 1 },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    fontFamily: fonts.sans,
    fontSize: 15,
  },
});
