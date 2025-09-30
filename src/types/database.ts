export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          role: 'user' | 'admin'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          role?: 'user' | 'admin'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          role?: 'user' | 'admin'
          created_at?: string
          updated_at?: string
        }
      }
      fragments: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string
          type: 'text' | 'voice' | 'image' | 'file'
          tags: string[] | null
          metadata: Record<string, any> | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          content: string
          type: 'text' | 'voice' | 'image' | 'file'
          tags?: string[] | null
          metadata?: Record<string, any> | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          content?: string
          type?: 'text' | 'voice' | 'image' | 'file'
          tags?: string[] | null
          metadata?: Record<string, any> | null
          created_at?: string
          updated_at?: string
        }
      }
      invitations: {
        Row: {
          id: string
          code: string
          email: string | null
          role: 'user' | 'admin'
          used: boolean
          used_by: string | null
          used_at: string | null
          expires_at: string
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          email?: string | null
          role?: 'user' | 'admin'
          used?: boolean
          used_by?: string | null
          used_at?: string | null
          expires_at: string
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          email?: string | null
          role?: 'user' | 'admin'
          used?: boolean
          used_by?: string | null
          used_at?: string | null
          expires_at?: string
          created_by?: string
          created_at?: string
        }
      }
      prompt_templates: {
        Row: {
          id: string
          name: string
          content: string
          style: string
          granularity: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          content: string
          style: string
          granularity: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          content?: string
          style?: string
          granularity?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      ai_models: {
        Row: {
          id: string
          name: string
          provider: string
          model_id: string
          api_endpoint: string
          default_params: Record<string, any>
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          provider: string
          model_id: string
          api_endpoint: string
          default_params: Record<string, any>
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          provider?: string
          model_id?: string
          api_endpoint?: string
          default_params?: Record<string, any>
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      outline_generations: {
        Row: {
          id: string
          user_id: string
          topic: string
          template_id: string
          model_id: string
          generated_outline: string
          fragment_ids: string[] | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          topic: string
          template_id: string
          model_id: string
          generated_outline: string
          fragment_ids?: string[] | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          topic?: string
          template_id?: string
          model_id?: string
          generated_outline?: string
          fragment_ids?: string[] | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']