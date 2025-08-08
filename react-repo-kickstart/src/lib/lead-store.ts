import { create } from 'zustand';
import { supabase } from '@/integrations/supabase/client';

type Lead = {
  name: string;
  email: string;
  industry: string;
  submitted_at: string;
};

type LeadStore = {
  leads: Lead[];
  isLoading: boolean;
  error: string | null;
  addLead: (lead: Lead) => Promise<void>;
  clearError: () => void;
};

export const useLeadStore = create<LeadStore>((set) => ({
  leads: [],
  isLoading: false,
  error: null,

  addLead: async (lead) => {
    set({ isLoading: true, error: null });

    try {
      const { data, error } = await supabase
        .from('leads')
        .insert([lead])
        .select();

      if (error) {
        throw error;
      }

      set((state) => ({
        leads: [...state.leads, ...(data ?? [lead])],
        isLoading: false,
      }));
    } catch (err) {
      console.error('Add lead failed:', err);

      set({
        error: err instanceof Error ? err.message : 'Unknown error occurred',
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
