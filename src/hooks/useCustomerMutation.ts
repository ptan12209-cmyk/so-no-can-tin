import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/config/supabase';

interface CreateCustomerParams {
  full_name: string;
  unit: string;
  phone?: string;
  canteen_id?: string;
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreateCustomerParams) => {
      const { data, error } = await supabase
        .from('customers')
        .insert({
          full_name: params.full_name,
          unit: params.unit,
          phone: params.phone || null,
          canteen_id: params.canteen_id || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debt-summary'] });
      queryClient.invalidateQueries({ queryKey: ['canteens'] });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (customerId: string) => {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', customerId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debt-summary'] });
    },
  });
}

interface UpdateCustomerParams {
  id: string;
  full_name: string;
  unit: string;
  phone?: string;
  canteen_id?: string;
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: UpdateCustomerParams) => {
      const { data, error } = await supabase
        .from('customers')
        .update({
          full_name: params.full_name,
          unit: params.unit,
          phone: params.phone || null,
          canteen_id: params.canteen_id || null,
        })
        .eq('id', params.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['debt-summary'] });
      queryClient.invalidateQueries({ queryKey: ['customer', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['canteens'] });
    },
  });
}

