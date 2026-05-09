import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/config/supabase';
import type { CustomerDebtSummary } from '@/types/database';

export function useDebtSummary() {
  return useQuery({
    queryKey: ['debt-summary'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('customer_debt_summary')
        .select('*')
        .order('total_debt', { ascending: false });

      if (error) throw error;
      return data as CustomerDebtSummary[];
    },
  });
}
