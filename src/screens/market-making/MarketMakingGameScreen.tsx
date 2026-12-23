import { WorkoutCompletion } from "../practice/WorkoutCompletion";
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { TrainingStackParamList } from "../../navigation/types";
import { Typography } from "../../components/Typography";
import { RichContent } from "../../components/RichContent";
import { useAuth } from "../../hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import {
  recordMarketCompletion,
  readMarketProgress,
  subscribeMarketProgress,
} from "../../services/marketMakingProgress";
import { marketHintSteps } from "../../services/marketMakingHints";
import {
  initialMarketState,
  submitQuote,
  answerChallenge,
  positionOf,
  pnlOf,
  validPnL,
  parseMarketNumber,
  MAX_MARKET_ROUNDS,
  PNL_DECIMALS,
  roundedPnL,
  type MarketState,
} from "../../services/marketMakingModel";
import { Linking } from "react-native";
import { colors } from "../../theme/colors";
import {
  MarketMakingScenario,
  SpreadType,
  MarketMakingTrade,
  MarketMakingPhase,
  GameMessage,
} from "../../types";

type NavigationProp = NativeStackNavigationProp<
  TrainingStackParamList,
  "MarketMakingGame"
>;
type GameRouteProp = RouteProp<TrainingStackParamList, "MarketMakingGame">;

const MAX_ROUNDS = MAX_MARKET_ROUNDS;

const formatNumber = (n: number): string => {
  if (Number.isInteger(n)) {
    return n.toLocaleString("en-US");
  }
  return n.toLocaleString("en-US", { maximumFractionDigits: 12 });
};
const formatPnL = (n: number) => formatNumber(roundedPnL(n));

const parseNumberInput = parseMarketNumber;

let messageIdCounter = 0;
const nextMessageId = () => `msg_${++messageIdCounter}`;

export const MarketMakingGameScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<GameRouteProp>();
  const { scenario, spreadType, workout } = route.params;

  const maxSpreadPct =
    spreadType === "predefined"
      ? scenario.predefined_spread
      : parseInt(spreadType, 10);

  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const gameUserId = useRef<string | null | undefined>(
    route.params.ownerUserId,
  );
  // useAuth resolves asynchronously on each screen mount. Undefined means
  // unresolved; null means a confirmed guest and must not become another account.
  if (gameUserId.current === undefined && !authLoading)
    gameUserId.current = user?.id ?? null;
  const attemptId = useRef(
    `mm-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`,
  );
  const engine = useRef(initialMarketState());
  const [hintVisible, setHintVisible] = useState(false);
  const [hintStep, setHintStep] = useState(0);
  const hintSteps = marketHintSteps(scenario);
  const [completionStatus, setCompletionStatus] = useState<
    "saving" | "saved" | "device" | "error" | "guest"
  >("saving");
  const [saveRetry, setSaveRetry] = useState(0);

  // Game state
  const [phase, setPhase] = useState<MarketMakingPhase>("AWAITING_MARKET");
  const [round, setRound] = useState(1);
  const [trades, setTrades] = useState<MarketMakingTrade[]>([]);
  const [messages, setMessages] = useState<GameMessage[]>([]);

  // Input state
  const [bidInput, setBidInput] = useState("");
  const [askInput, setAskInput] = useState("");
  const [positionInput, setPositionInput] = useState("");
  const [pnlInput, setPnlInput] = useState("");

  // Technical question results
  const [positionResult, setPositionResult] = useState<{
    correct: boolean;
    expected: number;
  } | null>(null);
  const [pnlResult, setPnlResult] = useState<{
    correct: boolean;
    expected: number;
    breakdown: string;
  } | null>(null);

  const [showHistory, setShowHistory] = useState(false);

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const hintScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    hintScrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [hintStep, hintVisible]);
  const bidInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (phase !== "GAME_OVER") return;
    if (authLoading) return;
    if (!gameUserId.current) {
      setCompletionStatus("guest");
      return;
    }
    if (user?.id !== gameUserId.current) {
      setCompletionStatus("error");
      return;
    }
    let active = true;
    setCompletionStatus("saving");
    recordMarketCompletion(scenario.id, attemptId.current, gameUserId.current)
      .then((result) => {
        queryClient.invalidateQueries({
          queryKey: ["marketMakingProgress", gameUserId.current],
        });
        if (active)
          setCompletionStatus(
            result?.storage === "device" ? "device" : "saved",
          );
      })
      .catch(() => {
        if (active) setCompletionStatus("error");
      });
    const unsubscribe = subscribeMarketProgress(gameUserId.current, () => {
      readMarketProgress(gameUserId.current!)
        .then((snapshot) => {
          if (active)
            setCompletionStatus(
              snapshot.syncStatus === "synced" ? "saved" : "device",
            );
        })
        .catch(() => {
          if (active) setCompletionStatus("error");
        });
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [phase, scenario.id, saveRetry, queryClient, user?.id, authLoading]);

  // Initialize game
  useEffect(() => {
    messageIdCounter = 0;
    addMessage("system", scenario.question, undefined, 0);
    addMessage(
      "system",
      `Please make me a market with a maximum spread of ${maxSpreadPct}%.`,
      undefined,
      1,
    );
    setTimeout(() => bidInputRef.current?.focus(), 300);
  }, []);

  // Auto-scroll on new messages — multiple delays to ensure content is rendered
  useEffect(() => {
    const scrollToBottom = () => {
      if (phase === "GAME_OVER")
        scrollViewRef.current?.scrollTo({ y: 0, animated: false });
      else scrollViewRef.current?.scrollToEnd({ animated: true });
    };
    // Scroll after short delay and again after longer delay (for layout)
    const t1 = setTimeout(scrollToBottom, 150);
    const t2 = setTimeout(scrollToBottom, 400);
    const t3 = setTimeout(scrollToBottom, 800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [messages, phase, positionResult, pnlResult]);

  const addMessage = (
    type: GameMessage["type"],
    text: string,
    highlight?: GameMessage["highlight"],
    msgRound?: number,
  ) => {
    const r = msgRound ?? round;
    setMessages((prev) => [
      ...prev,
      { id: nextMessageId(), type, text, highlight, round: r },
    ]);
  };

  // ========================================
  // Position & PnL calculations
  // ========================================
  const calculatePosition = positionOf;
  const calculatePnL = (list: MarketMakingTrade[]) =>
    pnlOf(list, scenario.real_value);

  const getPnLBreakdown = (tradeList: MarketMakingTrade[]): string => {
    const buys = tradeList.filter((t) => t.userSide === "buy");
    const sells = tradeList.filter((t) => t.userSide === "sell");

    let breakdown = "";

    if (buys.length > 0) {
      breakdown += "Buys:\n";
      let buyTotal = 0;
      buys.forEach((t, i) => {
        const pnl = scenario.real_value - t.tradePrice;
        buyTotal += pnl;
        breakdown += `  Trade ${i + 1}: Bought at ${formatNumber(t.tradePrice)}, real value ${formatNumber(scenario.real_value)} → PnL = ${formatNumber(pnl)}\n`;
      });
      breakdown += `  Total from buys: ${formatNumber(buyTotal)}\n\n`;
    }

    if (sells.length > 0) {
      breakdown += "Sells:\n";
      let sellTotal = 0;
      sells.forEach((t, i) => {
        const pnl = t.tradePrice - scenario.real_value;
        sellTotal += pnl;
        breakdown += `  Trade ${i + 1}: Sold at ${formatNumber(t.tradePrice)}, real value ${formatNumber(scenario.real_value)} → PnL = ${formatNumber(pnl)}\n`;
      });
      breakdown += `  Total from sells: ${formatNumber(sellTotal)}\n\n`;
    }

    breakdown += `Total PnL: ${formatNumber(calculatePnL(tradeList))}`;
    return breakdown;
  };

  // ========================================
  // Market submission
  // ========================================
  const handleSubmitMarket = () => {
    if (engine.current.phase !== "quote") return;
    const bid = parseNumberInput(bidInput);
    const ask = parseNumberInput(askInput);

    if (bid === null || ask === null) {
      Alert.alert(
        "Invalid Input",
        "Please enter valid numbers for Bid and Ask.",
      );
      return;
    }

    if (bid >= ask) {
      Alert.alert("Invalid Market", "Bid must be less than Ask.");
      return;
    }

    if (bid < 0) {
      Alert.alert("Invalid Market", "Bid must be positive.");
      return;
    }

    // Check spread constraint (all rounds)
    const mid = (bid + ask) / 2;
    const spreadPct = ((ask - bid) / mid) * 100;
    if (spreadPct > maxSpreadPct + 1e-10) {
      Alert.alert(
        "Spread Too Wide",
        `Maximum spread is ${maxSpreadPct}%. Your spread is ${spreadPct.toFixed(1)}%. Please tighten your market.`,
      );
      return;
    }

    Keyboard.dismiss();

    // Add user's market to messages
    addMessage(
      "user_market",
      `Bid: ${formatNumber(bid)}  |  Ask: ${formatNumber(ask)}`,
    );

    if (phase !== "AWAITING_MARKET" || engine.current.phase !== "quote") return;
    try {
      applyEngine(
        submitQuote(
          engine.current,
          bid,
          ask,
          scenario.real_value,
          maxSpreadPct,
        ),
      );
    } catch (error) {
      Alert.alert(
        "Invalid Market",
        error instanceof Error ? error.message : "Please check your quote.",
      );
    }
  };

  const applyEngine = (next: MarketState) => {
    const previous = engine.current;
    engine.current = next;
    setTrades(next.trades);
    setRound(next.round);
    if (next.trades.length > previous.trades.length) {
      addMessage(
        "trader",
        next.trades[next.trades.length - 1].action === "mine"
          ? "Mine."
          : "Yours.",
        undefined,
        0,
      );
    }
    if (next.phase === "challenge") {
      setPhase("BLUFF");
      addMessage(
        "trader",
        "Are you sure about your market? Think twice, do you really want to quote it like this?",
        "warning",
      );
    } else if (next.phase === "position") {
      if (next.matchedMarket) {
        addMessage(
          "result",
          `Fair value found! Your interval [${formatNumber(next.matchedMarket.bid)}, ${formatNumber(next.matchedMarket.ask)}] contains the fair value. No trade was executed on this quote.`,
          "correct",
          0,
        );
      } else {
        addMessage(
          "system",
          `The ${MAX_ROUNDS}-round limit has been reached. Your last interval did not contain the fair value.`,
          undefined,
          0,
        );
      }
      finishTrading(next.trades);
    } else {
      setPhase("AWAITING_MARKET");
      if (next.round > previous.round) {
        setShowHistory(false);
        setBidInput("");
        setAskInput("");
        addMessage(
          "system",
          `Please make me a next market with a maximum spread of ${maxSpreadPct}%.`,
          undefined,
          next.round,
        );
      } else {
        addMessage(
          "system",
          "Revise your quote when ready. This is still the same round.",
        );
      }
    }
  };
  const handleBluff = (confirm: boolean) => {
    if (engine.current.phase !== "challenge") return;
    applyEngine(answerChallenge(engine.current, confirm, scenario.real_value));
  };

  // ========================================
  // Finish trading → technical questions
  // ========================================
  const finishTrading = (finalTrades: MarketMakingTrade[]) => {
    setShowHistory(true);
    addMessage(
      "system",
      "Trading has ended. Calculate your net position, including zero if no trades were executed.",
      undefined,
      0,
    );
    setPhase("TECHNICAL_POSITION");
  };

  // ========================================
  // Position question
  // ========================================
  const handleSubmitPosition = () => {
    if (phase !== "TECHNICAL_POSITION") return;
    const userPosition = parseNumberInput(positionInput);
    if (userPosition === null) {
      Alert.alert("Invalid Input", "Please enter a valid number.");
      return;
    }

    Keyboard.dismiss();
    const correctPosition = calculatePosition(trades);
    const isCorrect = userPosition === correctPosition;

    setPositionResult({ correct: isCorrect, expected: correctPosition });

    if (isCorrect) {
      addMessage(
        "result",
        `Your position: ${userPosition}. Correct! ✅`,
        "correct",
        0,
      );
    } else {
      addMessage(
        "result",
        `Your position: ${userPosition}. Incorrect ❌. The correct answer is ${correctPosition}.`,
        "incorrect",
        0,
      );
    }

    addMessage(
      "system",
      `Given that the real value is ${formatNumber(scenario.real_value)} ${scenario.unit}, what will your PnL be?`,
      undefined,
      0,
    );
    setPhase("TECHNICAL_PNL");
  };

  // ========================================
  // PnL question
  // ========================================
  const handleSubmitPnL = () => {
    if (phase !== "TECHNICAL_PNL") return;
    const userPnL = parseNumberInput(pnlInput);
    if (userPnL === null) {
      Alert.alert("Invalid Input", "Please enter a valid number.");
      return;
    }

    Keyboard.dismiss();
    const correctPnL = calculatePnL(trades);
    const isCorrect = validPnL(pnlInput, correctPnL);

    const breakdown = getPnLBreakdown(trades);
    setPnlResult({ correct: isCorrect, expected: correctPnL, breakdown });

    if (isCorrect) {
      addMessage(
        "result",
        `Your PnL: ${formatPnL(userPnL)}. Correct! ✅`,
        "correct",
        0,
      );
    } else {
      addMessage(
        "result",
        `Your PnL: ${formatPnL(userPnL)}. Incorrect ❌. The correct value is ${formatPnL(correctPnL)}.`,
        "incorrect",
        0,
      );
    }

    setShowHistory(false);
    setPhase("GAME_OVER");
  };

  // ========================================
  // Back / Play Again
  // ========================================
  const handlePlayAgain = () => {
    navigation.replace("MarketMakingSetup");
  };

  const handleBackPress = () => {
    if (phase !== "GAME_OVER") {
      Alert.alert("Quit Game?", "You will lose your progress.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Quit",
          style: "destructive",
          onPress: () => navigation.goBack(),
        },
      ]);
    } else {
      navigation.goBack();
    }
  };

  // ========================================
  // Message rendering
  // ========================================
  const renderMessage = (msg: GameMessage) => {
    let bgColor = colors.surfaceLight;
    let textColor = colors.text;
    let prefix = "";

    switch (msg.type) {
      case "system":
        bgColor = colors.surfaceLight;
        textColor = colors.textSecondary;
        prefix = "";
        break;
      case "trader":
        bgColor = colors.primary + "20";
        textColor = colors.text;
        prefix = "🏦 Trader: ";
        break;
      case "user_market":
        bgColor = colors.primary + "40";
        textColor = colors.text;
        prefix = "📊 You: ";
        break;
      case "result":
        bgColor =
          msg.highlight === "correct"
            ? colors.correct + "20"
            : msg.highlight === "incorrect"
              ? colors.incorrect + "20"
              : colors.surfaceLight;
        textColor = colors.text;
        break;
      case "info":
        bgColor = colors.surfaceLight;
        textColor = colors.textSecondary;
        prefix = "ℹ️ ";
        break;
    }

    if (msg.highlight === "warning") {
      bgColor = "#FFA50030";
    }

    return (
      <View
        key={msg.id}
        style={[styles.messageBubble, { backgroundColor: bgColor }]}
      >
        <Typography
          variant={msg.type === "trader" ? "bodyBold" : "body"}
          color={textColor}
        >
          {prefix}
          {msg.text}
        </Typography>
      </View>
    );
  };

  // ========================================
  // Input section (bottom)
  // ========================================
  const renderInputSection = () => {
    switch (phase) {
      case "AWAITING_MARKET":
        return (
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Typography variant="captionBold" color={colors.textTertiary}>
                ROUND {round}/{MAX_ROUNDS} • Max spread: {maxSpreadPct}%
              </Typography>
            </View>
            <View style={styles.bidAskRow}>
              <View style={styles.inputGroup}>
                <Typography variant="caption" color={colors.textSecondary}>
                  Bid (Lower)
                </Typography>
                <TextInput
                  ref={bidInputRef}
                  accessibilityLabel="Market bid"
                  style={styles.numberInput}
                  value={bidInput}
                  onChangeText={setBidInput}
                  placeholder="0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="decimal-pad"
                  returnKeyType="next"
                />
              </View>
              <View style={styles.inputGroup}>
                <Typography variant="caption" color={colors.textSecondary}>
                  Ask (Upper)
                </Typography>
                <TextInput
                  accessibilityLabel="Market ask"
                  style={styles.numberInput}
                  value={askInput}
                  onChangeText={setAskInput}
                  placeholder="0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="decimal-pad"
                  returnKeyType="done"
                  onSubmitEditing={handleSubmitMarket}
                />
              </View>
            </View>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmitMarket}
              activeOpacity={0.7}
            >
              <Typography variant="bodyBold" color={colors.background}>
                Submit Market
              </Typography>
            </TouchableOpacity>
          </View>
        );

      case "BLUFF":
        return (
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Typography variant="captionBold" color={"#FFA500"}>
                ⚠️ CHALLENGE
              </Typography>
            </View>
            <Typography
              variant="body"
              color={colors.textSecondary}
              style={styles.bluffText}
            >
              Your bid: {formatNumber(parseNumberInput(bidInput) || 0)} | Your
              ask: {formatNumber(parseNumberInput(askInput) || 0)}
            </Typography>
            <View style={styles.bluffButtons}>
              <TouchableOpacity
                style={[styles.bluffButton, styles.bluffYes]}
                onPress={() => handleBluff(true)}
                activeOpacity={0.7}
              >
                <Typography variant="bodyBold" color={colors.correct}>
                  Yes, I'm sure
                </Typography>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.bluffButton, styles.bluffNo]}
                onPress={() => handleBluff(false)}
                activeOpacity={0.7}
              >
                <Typography variant="bodyBold" color={colors.incorrect}>
                  No, I want to adjust
                </Typography>
              </TouchableOpacity>
            </View>
          </View>
        );

      case "TECHNICAL_POSITION":
        return (
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Typography variant="captionBold" color={colors.primary}>
                📋 POSITION CHECK
              </Typography>
            </View>
            <Typography
              variant="caption"
              color={colors.textSecondary}
              style={styles.helpText}
            >
              If you are 2 short, write -2. If you are 3 long, write 3.
            </Typography>
            <View style={styles.singleInputRow}>
              <TextInput
                style={styles.numberInputWide}
                value={positionInput}
                onChangeText={setPositionInput}
                placeholder="Your position"
                placeholderTextColor={colors.textTertiary}
                keyboardType="numbers-and-punctuation"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSubmitPosition}
              />
              <TouchableOpacity
                style={styles.submitButtonSmall}
                onPress={handleSubmitPosition}
              >
                <Typography variant="bodyBold" color={colors.background}>
                  Submit
                </Typography>
              </TouchableOpacity>
            </View>
          </View>
        );

      case "TECHNICAL_PNL":
        return (
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Typography variant="captionBold" color={colors.primary}>
                💰 PnL CALCULATION
              </Typography>
            </View>
            <Typography
              variant="caption"
              color={colors.textSecondary}
              style={styles.helpText}
            >
              Real value: {formatNumber(scenario.real_value)} {scenario.unit}.
              Answer to {PNL_DECIMALS} decimal places (comma or point).
            </Typography>
            <View style={styles.singleInputRow}>
              <TextInput
                style={styles.numberInputWide}
                value={pnlInput}
                onChangeText={setPnlInput}
                placeholder="Your PnL"
                placeholderTextColor={colors.textTertiary}
                keyboardType="numbers-and-punctuation"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSubmitPnL}
              />
              <TouchableOpacity
                style={styles.submitButtonSmall}
                onPress={handleSubmitPnL}
              >
                <Typography variant="bodyBold" color={colors.background}>
                  Submit
                </Typography>
              </TouchableOpacity>
            </View>
          </View>
        );

      case "GAME_OVER":
        return (
          <View style={styles.inputSection}>
            <Typography
              variant="caption"
              color={
                completionStatus === "error"
                  ? colors.warning
                  : colors.textSecondary
              }
            >
              {completionStatus === "saved"
                ? "Scenario completed · progress saved"
                : completionStatus === "device"
                  ? "Scenario completed · saved on this device"
                  : completionStatus === "error"
                    ? "Could not save on this device. Please try again with the same account."
                    : completionStatus === "guest"
                      ? "Sign in to save scenario progress."
                      : "Saving scenario progress…"}
            </Typography>
            {completionStatus === "error" && (
              <TouchableOpacity onPress={() => setSaveRetry((v) => v + 1)}>
                <Typography color={colors.primary}>Retry saving</Typography>
              </TouchableOpacity>
            )}
            <View style={styles.gameOverButtons}>
              {workout ? (
                <WorkoutCompletion
                  token={workout}
                  count={1}
                  onBack={() => navigation.popTo("Workouts")}
                />
              ) : (
                <>
                  <TouchableOpacity
                    style={styles.playAgainButton}
                    onPress={handlePlayAgain}
                    activeOpacity={0.7}
                  >
                    <Typography variant="bodyBold" color={colors.background}>
                      Play Again
                    </Typography>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.backToTrainingButton}
                    onPress={() => navigation.navigate("Training")}
                    activeOpacity={0.7}
                  >
                    <Typography variant="bodyBold" color={colors.primary}>
                      Back to Training
                    </Typography>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress}>
            <Typography variant="bodyBold" color={colors.primary}>
              ← Back
            </Typography>
          </TouchableOpacity>
          <Typography
            variant="captionBold"
            color={colors.textSecondary}
            style={{ flex: 1, textAlign: "center", marginHorizontal: 10 }}
            numberOfLines={2}
          >
            {scenario.title}
          </Typography>
          <View style={{ width: 50 }} />
        </View>
        {phase !== "GAME_OVER" && hintSteps.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setHintVisible((v) => !v);
              setHintStep((n) => Math.max(1, n));
            }}
            accessibilityRole="button"
            accessibilityState={{ expanded: hintVisible }}
            accessibilityLabel="Toggle estimation help"
            style={{
              padding: 12,
              marginHorizontal: 16,
              marginTop: 8,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.primary,
              backgroundColor: colors.surfaceLight,
            }}
          >
            <Typography variant="captionBold" color={colors.primary}>
              {hintVisible
                ? "Hide estimation help"
                : `Need help estimating? · ${hintSteps.length} ${hintSteps.length === 1 ? "hint" : "hints"}`}
            </Typography>
          </TouchableOpacity>
        )}
        {phase !== "GAME_OVER" && hintVisible && hintSteps.length > 0 && (
          <View
            style={{
              padding: 12,
              marginHorizontal: 16,
              backgroundColor: colors.surfaceLight,
            }}
          >
            <ScrollView
              ref={hintScrollRef}
              style={{ maxHeight: 160 }}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() =>
                hintScrollRef.current?.scrollTo({ y: 0, animated: false })
              }
            >
              {hintSteps
                .slice(Math.max(0, hintStep - 1), hintStep)
                .map((hint) => (
                  <View key={hintStep} style={{ marginBottom: 10 }}>
                    <Typography variant="captionBold" color={colors.primary}>
                      Hint {hintStep}/{hintSteps.length}
                    </Typography>
                    <RichContent content={hint} />
                  </View>
                ))}
            </ScrollView>
            {hintStep > 1 && (
              <TouchableOpacity
                onPress={() => setHintStep((n) => Math.max(1, n - 1))}
                accessibilityRole="button"
                accessibilityLabel="Previous estimation hint"
                style={{ paddingVertical: 8 }}
              >
                <Typography variant="captionBold" color={colors.primary}>
                  Previous hint
                </Typography>
              </TouchableOpacity>
            )}
            {hintStep < hintSteps.length && (
              <TouchableOpacity
                onPress={() =>
                  setHintStep((n) => Math.min(n + 1, hintSteps.length))
                }
                accessibilityRole="button"
                accessibilityLabel="Reveal next estimation hint"
                style={{ paddingVertical: 12 }}
              >
                <Typography variant="captionBold" color={colors.primary}>
                  Next hint ({hintStep + 1}/{hintSteps.length})
                </Typography>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            if (phase !== "GAME_OVER")
              scrollViewRef.current?.scrollToEnd({ animated: true });
          }}
        >
          {phase !== "GAME_OVER" &&
            (() => {
              const hiddenCount = messages.filter(
                (m) =>
                  m.round !== undefined && m.round !== 0 && m.round < round,
              ).length;
              const hasHiddenMessages = hiddenCount > 0 && round > 1;

              return (
                <>
                  {hasHiddenMessages && (
                    <TouchableOpacity
                      style={styles.historyToggle}
                      onPress={() => setShowHistory(!showHistory)}
                      activeOpacity={0.7}
                    >
                      <Typography variant="captionBold" color={colors.primary}>
                        {showHistory
                          ? "🔽 Hide previous rounds"
                          : `🔒 Show previous rounds (${hiddenCount} messages)`}
                      </Typography>
                    </TouchableOpacity>
                  )}
                  {messages.map((msg) => {
                    const isPreviousRound =
                      msg.round !== undefined &&
                      msg.round !== 0 &&
                      msg.round < round;
                    if (isPreviousRound && !showHistory) return null;
                    return renderMessage(msg);
                  })}
                </>
              );
            })()}
          {phase === "GAME_OVER" && (
            <View
              style={[
                styles.messageBubble,
                { backgroundColor: colors.surfaceLight },
              ]}
            >
              <Typography variant="h3">
                Fair value: {formatNumber(scenario.real_value)} {scenario.unit}
              </Typography>
              {engine.current.matchedMarket && (
                <View accessibilityRole="alert" style={styles.fairValueSuccess}>
                  <Typography variant="bodyBold" color={colors.correct}>
                    ✓ Fair value found!
                  </Typography>
                  <Typography variant="body">
                    Your interval [{formatNumber(engine.current.matchedMarket.bid)}, {formatNumber(engine.current.matchedMarket.ask)}] contains the fair value.
                  </Typography>
                </View>
              )}
              <Typography variant="caption" color={colors.textSecondary}>
                {scenario.category === "guesstimate"
                  ? "Estimation benchmark — assumptions, not an observed statistic."
                  : "Reference fact"}
                {scenario.reference_date
                  ? ` · Reference: ${scenario.reference_date}`
                  : ""}
              </Typography>
              <RichContent
                content={
                  scenario.explanation ||
                  "No educational explanation is available for this legacy scenario yet."
                }
              />
              {scenario.source_url?.startsWith("https://") && (
                <TouchableOpacity
                  onPress={() => Linking.openURL(scenario.source_url!)}
                >
                  <Typography color={colors.primary}>
                    Open reference source
                  </Typography>
                </TouchableOpacity>
              )}
              {pnlResult && (
                <>
                  <Typography variant="bodyBold">P&L breakdown</Typography>
                  <Typography variant="caption" color={colors.textSecondary}>
                    {pnlResult.breakdown}
                  </Typography>
                </>
              )}
              <TouchableOpacity onPress={() => setShowHistory((v) => !v)}>
                <Typography color={colors.primary}>
                  {showHistory
                    ? "Hide trading transcript"
                    : "Show trading transcript"}
                </Typography>
              </TouchableOpacity>
              {showHistory && messages.map(renderMessage)}
            </View>
          )}
        </ScrollView>

        {/* Input area */}
        {renderInputSection()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  fairValueSuccess: {
    backgroundColor: colors.correct + "20",
    borderRadius: 12,
    padding: 12,
    gap: 6,
    marginVertical: 12,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    gap: 8,
    paddingBottom: 16,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 12,
    maxWidth: "100%",
  },
  // Input section
  inputSection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  inputHeader: {
    marginBottom: 8,
  },
  bidAskRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  inputGroup: {
    flex: 1,
    gap: 4,
  },
  numberInput: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 10,
    padding: 14,
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
    borderWidth: 2,
    borderColor: colors.border,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  // Bluff
  bluffText: {
    marginBottom: 12,
    textAlign: "center",
  },
  bluffButtons: {
    gap: 8,
  },
  bluffButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 2,
  },
  bluffYes: {
    borderColor: colors.correct,
    backgroundColor: colors.correct + "15",
  },
  bluffNo: {
    borderColor: colors.incorrect,
    backgroundColor: colors.incorrect + "15",
  },
  // Technical questions
  helpText: {
    marginBottom: 8,
  },
  singleInputRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  numberInputWide: {
    flex: 1,
    backgroundColor: colors.surfaceLight,
    borderRadius: 10,
    padding: 14,
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
    borderWidth: 2,
    borderColor: colors.border,
  },
  submitButtonSmall: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 14,
    paddingHorizontal: 20,
  },
  // Game over
  breakdownCard: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  breakdownTitle: {
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  breakdownText: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    fontSize: 12,
    lineHeight: 18,
  },
  gameOverInfo: {
    marginBottom: 12,
    alignItems: "center",
  },
  gameOverButtons: {
    gap: 8,
  },
  playAgainButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  backToTrainingButton: {
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  historyToggle: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.primary + "15",
    borderWidth: 1,
    borderColor: colors.primary + "30",
    alignItems: "center",
    marginBottom: 4,
  },
});
