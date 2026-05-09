export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          email: string
          avatar_url: string | null
          push_token: string | null
          created_at: string
        }
        Insert: {
          id: string
          name: string
          email: string
          avatar_url?: string | null
          push_token?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          email?: string
          avatar_url?: string | null
          push_token?: string | null
        }
      }
      groups: {
        Row: {
          id: string
          name: string
          description: string | null
          invite_code: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          invite_code?: string
          created_at?: string
        }
        Update: {
          name?: string
          description?: string | null
          invite_code?: string
        }
      }
      group_members: {
        Row: {
          id: string
          group_id: string
          user_id: string
          role: 'admin' | 'member'
          joined_at: string
        }
        Insert: {
          id?: string
          group_id: string
          user_id: string
          role?: 'admin' | 'member'
          joined_at?: string
        }
        Update: {
          role?: 'admin' | 'member'
        }
      }
      habits: {
        Row: {
          id: string
          group_id: string
          created_by: string
          name: string
          icon: string
          color: string
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          group_id: string
          created_by: string
          name: string
          icon?: string
          color?: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          name?: string
          icon?: string
          color?: string
          is_active?: boolean
        }
      }
      habit_logs: {
        Row: {
          id: string
          habit_id: string
          user_id: string
          log_date: string
          status: 'completed' | 'missed'
          completed_at: string | null
        }
        Insert: {
          id?: string
          habit_id: string
          user_id: string
          log_date: string
          status?: 'completed' | 'missed'
          completed_at?: string | null
        }
        Update: {
          status?: 'completed' | 'missed'
          completed_at?: string | null
        }
      }
      group_streaks: {
        Row: {
          id: string
          group_id: string
          current_streak: number
          longest_streak: number
          last_success_date: string | null
          streak_broken_date: string | null
          broken_by_user_id: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          group_id: string
          current_streak?: number
          longest_streak?: number
          last_success_date?: string | null
          streak_broken_date?: string | null
          broken_by_user_id?: string | null
          updated_at?: string
        }
        Update: {
          current_streak?: number
          longest_streak?: number
          last_success_date?: string | null
          streak_broken_date?: string | null
          broken_by_user_id?: string | null
          updated_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          group_id: string | null
          user_id: string
          type:
            | 'daily_reminder'
            | 'streak_broken'
            | 'group_completed'
            | 'member_joined'
          message: string
          is_read: boolean
          scheduled_at: string
          sent_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          group_id?: string | null
          user_id: string
          type:
            | 'daily_reminder'
            | 'streak_broken'
            | 'group_completed'
            | 'member_joined'
          message: string
          is_read?: boolean
          scheduled_at: string
          sent_at?: string | null
          created_at?: string
        }
        Update: {
          is_read?: boolean
          sent_at?: string | null
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
