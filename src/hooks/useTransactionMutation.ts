import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/config/supabase';
import type { TransactionType } from '@/types/database';

interface CreateTransactionParams {
  customer_id: string;
  type: TransactionType;
  amount: number;
  note?: string;
}

export function useTransactionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreateTransactionParams) => {
      const { data, error } = await supabase
        .from('transactions')
        .insert({
          customer_id: params.customer_id,
          type: params.type,
          amount: params.amount,
          note: params.note || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['debt-summary'] });
      queryClient.invalidateQueries({ queryKey: ['customer', variables.customer_id] });
      queryClient.invalidateQueries({ queryKey: ['transactions', variables.customer_id] });
    },
  });
}
