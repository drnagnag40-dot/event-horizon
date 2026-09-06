export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      automation_alerts: {
        Row: {
          acknowledged: boolean
          created_at: string
          details: Json | null
          id: string
          message: string
          severity: string
          source: string
        }
        Insert: {
          acknowledged?: boolean
          created_at?: string
          details?: Json | null
          id?: string
          message: string
          severity?: string
          source: string
        }
        Update: {
          acknowledged?: boolean
          created_at?: string
          details?: Json | null
          id?: string
          message?: string
          severity?: string
          source?: string
        }
        Relationships: []
      }
      automation_runs: {
        Row: {
          created_at: string
          error: string | null
          events_found: number | null
          events_published: number | null
          events_queued: number | null
          finished_at: string | null
          id: string
          jobs_found: number | null
          jobs_published: number | null
          jobs_queued: number | null
          log: Json | null
          started_at: string
          status: string
          trigger: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          events_found?: number | null
          events_published?: number | null
          events_queued?: number | null
          finished_at?: string | null
          id?: string
          jobs_found?: number | null
          jobs_published?: number | null
          jobs_queued?: number | null
          log?: Json | null
          started_at?: string
          status?: string
          trigger?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          events_found?: number | null
          events_published?: number | null
          events_queued?: number | null
          finished_at?: string | null
          id?: string
          jobs_found?: number | null
          jobs_published?: number | null
          jobs_queued?: number | null
          log?: Json | null
          started_at?: string
          status?: string
          trigger?: string
        }
        Relationships: []
      }
      automation_settings: {
        Row: {
          alert_email: string | null
          alerts_enabled: boolean
          blog_automation_enabled: boolean
          cleanup_enabled: boolean
          confidence_threshold: number
          digest_enabled: boolean
          discovery_hour: number
          discovery_minute: number
          discovery_timezone: string
          enabled: boolean
          id: number
          max_per_run: number
          moderation_required: boolean
          sources: Json
          updated_at: string
        }
        Insert: {
          alert_email?: string | null
          alerts_enabled?: boolean
          blog_automation_enabled?: boolean
          cleanup_enabled?: boolean
          confidence_threshold?: number
          digest_enabled?: boolean
          discovery_hour?: number
          discovery_minute?: number
          discovery_timezone?: string
          enabled?: boolean
          id?: number
          max_per_run?: number
          moderation_required?: boolean
          sources?: Json
          updated_at?: string
        }
        Update: {
          alert_email?: string | null
          alerts_enabled?: boolean
          blog_automation_enabled?: boolean
          cleanup_enabled?: boolean
          confidence_threshold?: number
          digest_enabled?: boolean
          discovery_hour?: number
          discovery_minute?: number
          discovery_timezone?: string
          enabled?: boolean
          id?: number
          max_per_run?: number
          moderation_required?: boolean
          sources?: Json
          updated_at?: string
        }
        Relationships: []
      }
      discovered_events: {
        Row: {
          category: string | null
          city: string | null
          confidence: number | null
          country: string | null
          created_at: string
          dedup_key: string | null
          description: string | null
          end_date: string | null
          id: string
          image_url: string | null
          location: string | null
          raw: Json | null
          registration_url: string | null
          source_url: string | null
          start_date: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          city?: string | null
          confidence?: number | null
          country?: string | null
          created_at?: string
          dedup_key?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          raw?: Json | null
          registration_url?: string | null
          source_url?: string | null
          start_date?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          city?: string | null
          confidence?: number | null
          country?: string | null
          created_at?: string
          dedup_key?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          raw?: Json | null
          registration_url?: string | null
          source_url?: string | null
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      discovered_jobs: {
        Row: {
          apply_url: string | null
          category: string | null
          city: string | null
          company: string | null
          confidence: number | null
          country: string | null
          created_at: string
          dedup_key: string | null
          description: string | null
          id: string
          job_type: string | null
          location: string | null
          raw: Json | null
          source_url: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          apply_url?: string | null
          category?: string | null
          city?: string | null
          company?: string | null
          confidence?: number | null
          country?: string | null
          created_at?: string
          dedup_key?: string | null
          description?: string | null
          id?: string
          job_type?: string | null
          location?: string | null
          raw?: Json | null
          source_url?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          apply_url?: string | null
          category?: string | null
          city?: string | null
          company?: string | null
          confidence?: number | null
          country?: string | null
          created_at?: string
          dedup_key?: string | null
          description?: string | null
          id?: string
          job_type?: string | null
          location?: string | null
          raw?: Json | null
          source_url?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      generated_blog_posts: {
        Row: {
          content_md: string
          cover_image_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          published_at: string | null
          slug: string
          source: Json | null
          status: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          content_md: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          slug: string
          source?: Json | null
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          content_md?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          slug?: string
          source?: Json | null
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      internal_config: {
        Row: {
          cron_secret: string
          id: number
          updated_at: string
        }
        Insert: {
          cron_secret?: string
          id?: number
          updated_at?: string
        }
        Update: {
          cron_secret?: string
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_digests: {
        Row: {
          content_html: string | null
          content_md: string
          created_at: string
          event_ids: Json | null
          id: string
          job_ids: Json | null
          period_end: string
          period_start: string
          sent_at: string | null
          status: string
          subject: string
        }
        Insert: {
          content_html?: string | null
          content_md: string
          created_at?: string
          event_ids?: Json | null
          id?: string
          job_ids?: Json | null
          period_end: string
          period_start: string
          sent_at?: string | null
          status?: string
          subject: string
        }
        Update: {
          content_html?: string | null
          content_md?: string
          created_at?: string
          event_ids?: Json | null
          id?: string
          job_ids?: Json | null
          period_end?: string
          period_start?: string
          sent_at?: string | null
          status?: string
          subject?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          event_interests: string[] | null
          first_name: string | null
          geographic_interest: string | null
          id: string
          last_name: string | null
          notification_frequency: string | null
          professional_role: string | null
          status: string
          unsubscribe_token: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          event_interests?: string[] | null
          first_name?: string | null
          geographic_interest?: string | null
          id?: string
          last_name?: string | null
          notification_frequency?: string | null
          professional_role?: string | null
          status?: string
          unsubscribe_token?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          event_interests?: string[] | null
          first_name?: string | null
          geographic_interest?: string | null
          id?: string
          last_name?: string | null
          notification_frequency?: string | null
          professional_role?: string | null
          status?: string
          unsubscribe_token?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_first_admin: { Args: never; Returns: boolean }
      get_discovery_cron_status: { Args: never; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      set_discovery_cron_active: {
        Args: { _active: boolean }
        Returns: boolean
      }
      set_discovery_schedule: {
        Args: { _hour: number; _minute: number; _tz: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
