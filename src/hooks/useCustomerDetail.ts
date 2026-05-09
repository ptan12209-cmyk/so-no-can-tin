import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/config/supabase';
import type { Customer, Transaction } from '@/types/database';

export function useCustomerDetail(customerId: string) {
  const customerQuery = useQuery({
    queryKey: ['customer', customerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', customerId)
        .single();

      if (error) throw error;
      return data as Customer;
    },
    enabled: !!customerId,
  });

  const transactionsQuery = useQuery({
    queryKey: ['transactions', customerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Transaction[];
    },
    enabled: !!customerId,
  });

  return {
    customer: customerQuery.data,
    transactions: transactionsQuery.data ?? [],
    isLoading: customerQuery.isLoading || transactionsQuery.isLoading,
    error: customerQuery.error ?? transactionsQuery.error,
  };
}
