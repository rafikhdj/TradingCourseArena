import { useQuery } from '@tanstack/react-query';
import { getMentalMathStats, getMentalMathAttemptsBySession } from '../services/mentalMathAttemptsService';
import { MentalMathStatRow } from '../types';

export const useMentalMathStats = (userId: string | undefined) => {
  return useQuery<MentalMathStatRow[]>({
    queryKey: ['mentalMathAttempts', 'stats', userId],
    queryFn: async () => {
      if (!userId) throw new Error('User ID required');
      const { data, error } = await getMentalMathStats(userId);
      if (error) throw error;
      return data || [];
    },
    enabled: !!userId,
    staleTime: 30000,
  });
};

export const useMentalMathSessionGraph = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['mentalMathAttempts', 'graph', userId],
    queryFn: async () => {
      if (!userId) throw new Error('User ID required');
      const { data, error } = await getMentalMathAttemptsBySession(userId);
      if (error) throw error;
      return data || [];
    },
    enabled: !!userId,
    staleTime: 30000,
  });
};
