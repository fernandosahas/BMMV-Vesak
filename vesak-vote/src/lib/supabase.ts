import { createClient } from '@supabase/supabase-js';

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      lanterns: {
        Row: {
          id: string; number: number; title: string; team_name: string;
          description: string; image_url: string | null; is_active: boolean;
          created_at: string; updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['lanterns']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['lanterns']['Insert']>;
      };
      votes: {
        Row: {
          id: string; lantern_id: string; device_id: string; fingerprint: string;
          ip_hash: string; session_token: string; created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['votes']['Row'], 'id' | 'created_at' | 'session_token'>;
        Update: never;
      };
      device_tracking: {
        Row: {
          id: string; device_id: string; fingerprint: string; ip_hash: string;
          total_votes: number; last_voted_at: string | null; is_blocked: boolean;
          block_reason: string | null; created_at: string; updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['device_tracking']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['device_tracking']['Insert']>;
      };
      app_config: {
        Row: { key: string; value: string; updated_at: string };
        Insert: { key: string; value: string };
        Update: { value?: string };
      };
      admin_users: {
        Row: {
          id: string; username: string; password_hash: string;
          created_at: string; last_login: string | null;
        };
        Insert: Omit<Database['public']['Tables']['admin_users']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['admin_users']['Insert']>;
      };
    };
    Views: {
      vote_counts: {
        Row: {
          id: string; number: number; title: string; team_name: string;
          description: string; image_url: string | null; is_active: boolean;
          vote_count: number; rank: number;
        };
      };
    };
  };
}

const supabaseUrl  = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnon);

export const getServiceClient = () =>
  createClient<Database>(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
