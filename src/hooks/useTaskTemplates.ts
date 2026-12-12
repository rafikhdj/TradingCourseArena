import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './useAuth';

export interface TaskTemplate {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export const useTaskTemplates = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const qKey = ['taskTemplates', user?.id];

  const { data: templates = [], isLoading } = useQuery<TaskTemplate[]>({
    queryKey: qKey,
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('task_templates')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as TaskTemplate[];
    },
    enabled: !!user,
    staleTime: 30_000,
  });

  const addMutation = useMutation({
    mutationFn: async (payload: { name: string; color: string }) => {
      if (!user) return;
      const { error } = await supabase.from('task_templates').insert({
        user_id: user.id,
        name: payload.name.trim(),
        color: payload.color,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('task_templates')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qKey }),
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: { id: string; name?: string; color?: string }) => {
      const { error } = await supabase
        .from('task_templates')
        .update({ name: payload.name, color: payload.color })
        .eq('id', payload.id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qKey }),
  });

  return {
    templates,
    isLoading,
    addTemplate: (name: string, color: string) => addMutation.mutate({ name, color }),
    deleteTemplate: (id: string) => deleteMutation.mutate(id),
    updateTemplate: (id: string, name: string, color: string) =>
      updateMutation.mutate({ id, name, color }),
    isAdding: addMutation.isPending,
  };
};
