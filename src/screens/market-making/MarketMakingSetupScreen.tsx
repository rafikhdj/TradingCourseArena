import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from "@react-navigation/native";
import { type NativeStackNavigationProp } from "@react-navigation/native-stack";
import { type TrainingStackParamList } from "../../navigation/types";
import { Typography } from "../../components/Typography";
import { colors } from "../../theme/colors";
import { type SpreadType, type MarketMakingScenario } from "../../types";
import { useMarketMakingScenarios } from "../../hooks/useMarketMakingScenarios";
import { useMarketMakingProgress } from "../../hooks/useMarketMakingProgress";
import {
  chooseScenario,
  filterScenarios,
  type ScenarioFilter,
} from "../../services/marketMakingModel";
import { useAuth } from "../../hooks/useAuth";
export const MarketMakingSetupScreen = () => {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<TrainingStackParamList, "MarketMakingSetup">
    >();
  const { params } =
    useRoute<RouteProp<TrainingStackParamList, "MarketMakingSetup">>();
  const { user, loading: authLoading } = useAuth();
  const { scenarios, loading, error } = useMarketMakingScenarios();
  const {
    progress,
    mark,
    error: progressError,
    isLoading: progressLoading,
    ready: progressReady,
    syncStatus,
    isSyncing,
    retrySync,
  } = useMarketMakingProgress();
  const [spreadType, setSpread] = useState<SpreadType>(params?.spreadType??"20");
  const [category, setCategory] = useState(params?.category??"all");
  const [status, setStatus] = useState<ScenarioFilter>("all");
  const [search, setSearch] = useState("");
  const [prefer, setPrefer] = useState(params?.preferUnplayed??true);
  const canUseProgress = !!user && progressReady;
  const activeStatus = canUseProgress ? status : "all";
  const visible = filterScenarios(
    scenarios,
    progress,
    category,
    activeStatus,
    search,
  );
  const done = (kind: string) =>
    scenarios.filter(
      (s) =>
        (kind === "all" || s.category === kind) && progress[s.id]?.completed,
    ).length;
  const total = (kind: string) =>
    scenarios.filter((s) => kind === "all" || s.category === kind).length;
  const launch = (scenario: MarketMakingScenario) => {
    const game = {
      scenario,
      spreadType,
      workout: params?.workout,
      ownerUserId: authLoading ? undefined : (user?.id ?? null),
    };
    if (params?.workout) navigation.replace("MarketMakingGame", game);
    else navigation.navigate("MarketMakingGame", game);
  };
  const toggle = (s: MarketMakingScenario) =>
    mark.mutate(
      { id: s.id, completed: !progress[s.id]?.completed },
      {
        onError: () =>
          Alert.alert(
            "Progress not saved",
            "Could not save on this device. Please try again.",
          ),
      },
    );
  const chips = (
    options: { value: string; label: string }[],
    selected: string,
    set: (v: any) => void,
    disabled = false,
  ) => (
    <View style={styles.row}>
      {options.map((o) => (
        <TouchableOpacity
          key={o.value}
          accessibilityRole="button"
          accessibilityState={{ selected: selected === o.value, disabled }}
          disabled={disabled}
          accessibilityLabel={o.label}
          onPress={() => set(o.value)}
          style={[styles.chip, selected === o.value && styles.selected]}
        >
          <Typography
            variant="captionBold"
            color={selected === o.value ? colors.background : colors.text}
          >
            {o.label}
          </Typography>
        </TouchableOpacity>
      ))}
    </View>
  );
  const busy = loading;
  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <FlatList
        data={visible}
        keyExtractor={(s) => s.id}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Typography color={colors.primary}>← Back</Typography>
            </TouchableOpacity>
            <Typography variant="h2" color={colors.primary}>
              Market Making
            </Typography>
            <Typography color={colors.textSecondary}>
              Quote a market, track your position, then calculate P&L. Up to
              five rounds.
            </Typography>
            <Typography variant="caption" color={colors.textSecondary}>
              Yours: you buy at your bid. Mine: you sell at your ask. A market
              containing fair value ends trading.
            </Typography>
            {canUseProgress && (
              <Typography variant="caption" color={colors.correct}>
                Facts: {done("fact")}/{total("fact")} · Guesstimates:{" "}
                {done("guesstimate")}/{total("guesstimate")} · Overall:{" "}
                {done("all")}/{scenarios.length}
              </Typography>
            )}
            {!!progressError && (
              <Typography variant="caption" color={colors.warning}>
                Saved progress could not be loaded. You can still play all
                scenarios.
              </Typography>
            )}
            {user && (progressError || syncStatus === "device") && (
              <View style={styles.row}>
                {!progressError && (
                  <Typography variant="caption" color={colors.textSecondary}>
                    {progressLoading
                      ? "Loading saved progress…"
                      : "Using progress saved on this device."}
                  </Typography>
                )}
                <TouchableOpacity
                  onPress={() => void retrySync()}
                  disabled={isSyncing}
                  accessibilityLabel="Retry progress sync"
                >
                  <Typography variant="caption" color={colors.primary}>
                    {isSyncing ? "Syncing…" : "Retry sync"}
                  </Typography>
                </TouchableOpacity>
              </View>
            )}
            {!user && (
              <Typography variant="caption" color={colors.textSecondary}>
                Sign in to track completed scenarios.
              </Typography>
            )}
            {!!error && (
              <Typography variant="caption" color={colors.warning}>
                {error}
              </Typography>
            )}
            <Typography variant="bodyBold">Maximum spread</Typography>
            {chips(
              [
                { value: "predefined", label: "Predefined" },
                ...["5", "10", "20"].map((v) => ({ value: v, label: v + "%" })),
              ],
              spreadType,
              setSpread,
            )}
            <TextInput
              value={search}
              onChangeText={setSearch}
              accessibilityLabel="Search scenarios"
              placeholder="Search scenarios…"
              placeholderTextColor={colors.textTertiary}
              style={styles.search}
            />
            {chips(
              [
                { value: "all", label: "All types" },
                { value: "fact", label: "Fact" },
                { value: "guesstimate", label: "Guesstimate" },
              ],
              category,
              setCategory,
            )}
            {chips(
              [
                { value: "all", label: "All scenarios" },
                { value: "not_played", label: "Not played" },
                { value: "played", label: "Already played" },
              ],
              activeStatus,
              setStatus,
              !canUseProgress,
            )}
            <View style={styles.row}>
              <Switch
                value={prefer}
                onValueChange={setPrefer}
                accessibilityLabel="Prioritize unplayed scenarios"
              />
              <Typography variant="caption">
                Prioritize unplayed in random selection
              </Typography>
            </View>
            <TouchableOpacity
              disabled={visible.length === 0}
              style={[styles.random, !visible.length && { opacity: 0.5 }]}
              onPress={() => {
                const s = chooseScenario(
                  visible,
                  progress,
                  prefer && canUseProgress,
                );
                if (s) launch(s);
              }}
            >
              <Typography variant="bodyBold" color={colors.background}>
                Play random scenario
              </Typography>
            </TouchableOpacity>
            <Typography variant="caption" color={colors.textTertiary}>
              {visible.length} scenarios match your filters
            </Typography>
          </View>
        }
        ListEmptyComponent={
          busy ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <View style={{ gap: 12 }}>
              <Typography color={colors.textSecondary}>
                {activeStatus === "played" && !search.trim()
                  ? syncStatus === "device"
                    ? "No completed scenarios saved on this device yet."
                    : "No completed scenarios match this category yet."
                  : "No scenarios match these filters."}
              </Typography>
              <TouchableOpacity
                onPress={() => {
                  setStatus("all");
                  setCategory("all");
                  setSearch("");
                }}
                accessibilityLabel="Show all scenarios"
              >
                <Typography color={colors.primary}>
                  Show all scenarios
                </Typography>
              </TouchableOpacity>
            </View>
          )
        }
        renderItem={({ item: s }) => {
          const p = progress[s.id];
          return (
            <View style={styles.card}>
              <TouchableOpacity
                style={{ flex: 1, gap: 5 }}
                onPress={() => launch(s)}
                accessibilityLabel={`Play ${s.title}`}
              >
                <Typography variant="bodyBold">{s.title}</Typography>
                <Typography variant="caption" color={colors.textTertiary}>
                  {s.category === "fact" ? "Fact" : "Guesstimate"}
                  {s.subject ? ` · ${s.subject}` : ""}
                  {s.difficulty ? ` · Level ${s.difficulty}` : ""}
                </Typography>
                {!!p?.attempts && (
                  <Typography variant="caption" color={colors.textSecondary}>
                    {p.attempts} attempts
                    {p.last_completed_at
                      ? ` · Last: ${new Date(p.last_completed_at).toLocaleDateString("en-GB")}`
                      : ""}
                  </Typography>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                disabled={!canUseProgress || mark.isPending}
                onPress={() => toggle(s)}
                style={styles.mark}
                accessibilityLabel={`${p?.completed ? "Mark not completed" : "Mark completed"}: ${s.title}`}
              >
                <Typography
                  variant="caption"
                  color={p?.completed ? colors.correct : colors.textTertiary}
                >
                  {!canUseProgress
                    ? "—"
                    : p?.completed
                      ? "✓ Completed"
                      : "○ Not played"}
                </Typography>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, paddingBottom: 40, gap: 8 },
  header: { gap: 14, marginBottom: 12 },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLight,
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  search: {
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    color: colors.text,
    fontSize: 16,
  },
  random: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLight,
  },
  mark: { paddingVertical: 12, paddingHorizontal: 4 },
});
