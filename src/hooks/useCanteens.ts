import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/config/supabase';
import type { Canteen } from '@/types/database';

export function useCanteens() {
  return useQuery({
    queryKey: ['canteens'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('canteens')
        .select('*')
        .order('name');

      if (error) throw error;
      return data as Canteen[];
    },
  });
}

export function useCreateCanteen() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase
        .from('canteens')
        .insert({ name })
        .select()
        .single();

      if (error) throw error;
      return data as Canteen;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['canteens'] });
    },
  });
}

export function useDeleteCanteen() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (canteenId: string) => {
      const { error } = await supabase
        .from('canteens')
        .delete()
        .eq('id', canteenId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['canteens'] });
      queryClient.invalidateQueries({ queryKey: ['debt-summary'] });
    },
  });
}
