import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./useAuth";
import {
  readMarketProgress,
  setMarketCompletion,
  subscribeMarketProgress,
  syncMarketProgress,
} from "../services/marketMakingProgress";

export function useMarketMakingProgress() {
  const { user } = useAuth();
  const userId = user?.id;
  const client = useQueryClient();
  const currentUser = useRef(userId);
  currentUser.current = userId;
  const [isSyncing, setSyncing] = useState(false);
  const key = ["marketMakingProgress", userId];
  const query = useQuery({
    queryKey: key,
    enabled: !!userId,
    retry: false,
    queryFn: () => readMarketProgress(userId!),
  });
  useEffect(() => {
    if (!userId) return;
    return subscribeMarketProgress(userId, () => {
      void client.invalidateQueries({
        queryKey: ["marketMakingProgress", userId],
      });
    });
  }, [userId, client]);
  const retrySync = useCallback(async () => {
    if (!userId) return;
    setSyncing(true);
    try {
      await syncMarketProgress(userId);
    } catch {
      /* Local read failures are reported by the query. */
    } finally {
      await client.invalidateQueries({
        queryKey: ["marketMakingProgress", userId],
      });
      if (currentUser.current === userId) setSyncing(false);
    }
  }, [userId, client]);
  useFocusEffect(
    useCallback(() => {
      void retrySync();
      const timer = setInterval(() => {
        if (AppState.currentState === "active") void retrySync();
      }, 60000);
      return () => clearInterval(timer);
    }, [retrySync]),
  );
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") void retrySync();
    });
    return () => listener.remove();
  }, [retrySync]);
  const mark = useMutation({
    mutationFn: async ({
      id,
      completed,
    }: {
      id: string;
      completed: boolean;
    }) => {
      if (!userId) throw Error("Sign in to save progress.");
      await setMarketCompletion(id, completed, userId);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  return {
    ...query,
    progress: query.data?.progress ?? {},
    ready: !!query.data && !query.error,
    syncStatus: query.data?.syncStatus ?? "device",
    pendingCount: query.data?.pendingCount ?? 0,
    isSyncing,
    retrySync,
    mark,
  };
}
