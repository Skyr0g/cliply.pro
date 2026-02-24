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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      campaigns: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          name: string
          start_date: string | null
          status: string
          tags: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          start_date?: string | null
          status?: string
          tags?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string | null
          status?: string
          tags?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cost_audit_log: {
        Row: {
          action: string
          balance_after: number | null
          balance_before: number | null
          client_ip: string | null
          created_at: string
          credits_amount: number | null
          id: string
          metadata: Json | null
          operation_type: string
          provider: string | null
          reservation_id: string | null
          user_id: string
        }
        Insert: {
          action: string
          balance_after?: number | null
          balance_before?: number | null
          client_ip?: string | null
          created_at?: string
          credits_amount?: number | null
          id?: string
          metadata?: Json | null
          operation_type: string
          provider?: string | null
          reservation_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          balance_after?: number | null
          balance_before?: number | null
          client_ip?: string | null
          created_at?: string
          credits_amount?: number | null
          id?: string
          metadata?: Json | null
          operation_type?: string
          provider?: string | null
          reservation_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cost_audit_log_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "credit_reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_reservations: {
        Row: {
          created_at: string
          credits_reserved: number
          error_message: string | null
          expires_at: string
          final_credits_used: number | null
          id: string
          idempotency_key: string
          operation_type: string
          project_id: string | null
          provider: string | null
          settled_at: string | null
          status: string
          task_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          credits_reserved: number
          error_message?: string | null
          expires_at?: string
          final_credits_used?: number | null
          id?: string
          idempotency_key: string
          operation_type: string
          project_id?: string | null
          provider?: string | null
          settled_at?: string | null
          status?: string
          task_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          credits_reserved?: number
          error_message?: string | null
          expires_at?: string
          final_credits_used?: number | null
          id?: string
          idempotency_key?: string
          operation_type?: string
          project_id?: string | null
          provider?: string | null
          settled_at?: string | null
          status?: string
          task_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          subscription_end: string | null
          subscription_tier: string | null
          transaction_type: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          id?: string
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          subscription_end?: string | null
          subscription_tier?: string | null
          transaction_type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          subscription_end?: string | null
          subscription_tier?: string | null
          transaction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      custom_video_examples: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          prompt: string | null
          script: string | null
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          description: string
          id?: string
          prompt?: string | null
          script?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          prompt?: string | null
          script?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      folders: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      follower_stats: {
        Row: {
          created_at: string
          follower_count: number
          following_count: number | null
          id: string
          posts_count: number | null
          recorded_at: string
          social_account_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          follower_count?: number
          following_count?: number | null
          id?: string
          posts_count?: number | null
          recorded_at?: string
          social_account_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          follower_count?: number
          following_count?: number | null
          id?: string
          posts_count?: number | null
          recorded_at?: string
          social_account_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follower_stats_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follower_stats_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      media_usage_stats: {
        Row: {
          asset_id: string
          asset_type: string
          created_at: string
          id: string
          usage_context: string | null
          user_id: string
        }
        Insert: {
          asset_id: string
          asset_type: string
          created_at?: string
          id?: string
          usage_context?: string | null
          user_id: string
        }
        Update: {
          asset_id?: string
          asset_type?: string
          created_at?: string
          id?: string
          usage_context?: string | null
          user_id?: string
        }
        Relationships: []
      }
      post_statistics: {
        Row: {
          comments: number | null
          created_at: string
          fetched_at: string
          id: string
          likes: number | null
          new_followers: number | null
          reach: number | null
          scheduled_post_id: string
          shares: number | null
          user_id: string
          views: number | null
        }
        Insert: {
          comments?: number | null
          created_at?: string
          fetched_at?: string
          id?: string
          likes?: number | null
          new_followers?: number | null
          reach?: number | null
          scheduled_post_id: string
          shares?: number | null
          user_id: string
          views?: number | null
        }
        Update: {
          comments?: number | null
          created_at?: string
          fetched_at?: string
          id?: string
          likes?: number | null
          new_followers?: number | null
          reach?: number | null
          scheduled_post_id?: string
          shares?: number | null
          user_id?: string
          views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "post_statistics_scheduled_post_id_fkey"
            columns: ["scheduled_post_id"]
            isOneToOne: false
            referencedRelation: "scheduled_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
          welcome_email_sent: boolean
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
          welcome_email_sent?: boolean
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
          welcome_email_sent?: boolean
        }
        Relationships: []
      }
      project_likes: {
        Row: {
          created_at: string
          id: string
          project_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_likes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_reports: {
        Row: {
          created_at: string
          description: string | null
          id: string
          project_id: string
          reason: string
          reporter_id: string
          reviewed_at: string | null
          status: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          project_id: string
          reason: string
          reporter_id: string
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          project_id?: string
          reason?: string
          reporter_id?: string
          reviewed_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_saves: {
        Row: {
          created_at: string
          id: string
          project_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_saves_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          author_name: string | null
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string
          error_message: string | null
          folder_id: string | null
          id: string
          is_public: boolean
          like_count: number
          metadata: Json | null
          moderation_status: string
          name: string
          prompt: string
          result_url: string | null
          save_count: number
          source_image_url: string | null
          status: Database["public"]["Enums"]["generation_status"]
          style_id: string | null
          thumbnail_url: string | null
          updated_at: string
          user_id: string
          view_count: number
        }
        Insert: {
          author_name?: string | null
          content_type: Database["public"]["Enums"]["content_type"]
          created_at?: string
          error_message?: string | null
          folder_id?: string | null
          id?: string
          is_public?: boolean
          like_count?: number
          metadata?: Json | null
          moderation_status?: string
          name: string
          prompt: string
          result_url?: string | null
          save_count?: number
          source_image_url?: string | null
          status?: Database["public"]["Enums"]["generation_status"]
          style_id?: string | null
          thumbnail_url?: string | null
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          author_name?: string | null
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string
          error_message?: string | null
          folder_id?: string | null
          id?: string
          is_public?: boolean
          like_count?: number
          metadata?: Json | null
          moderation_status?: string
          name?: string
          prompt?: string
          result_url?: string | null
          save_count?: number
          source_image_url?: string | null
          status?: Database["public"]["Enums"]["generation_status"]
          style_id?: string | null
          thumbnail_url?: string | null
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "projects_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_style_id_fkey"
            columns: ["style_id"]
            isOneToOne: false
            referencedRelation: "styles"
            referencedColumns: ["id"]
          },
        ]
      }
      publishing_queues: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          time_slots: Json
          timezone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          time_slots?: Json
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          time_slots?: Json
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          client_ip: string | null
          created_at: string
          id: string
          operation_type: string
          request_count: number
          user_id: string
          window_start: string
        }
        Insert: {
          client_ip?: string | null
          created_at?: string
          id?: string
          operation_type: string
          request_count?: number
          user_id: string
          window_start?: string
        }
        Update: {
          client_ip?: string | null
          created_at?: string
          id?: string
          operation_type?: string
          request_count?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      scheduled_posts: {
        Row: {
          campaign_id: string | null
          caption: string | null
          created_at: string
          error_message: string | null
          getlate_post_id: string | null
          id: string
          platform_post_id: string | null
          project_id: string | null
          queue_id: string | null
          scheduled_at: string
          social_account_id: string
          status: Database["public"]["Enums"]["scheduled_post_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          campaign_id?: string | null
          caption?: string | null
          created_at?: string
          error_message?: string | null
          getlate_post_id?: string | null
          id?: string
          platform_post_id?: string | null
          project_id?: string | null
          queue_id?: string | null
          scheduled_at: string
          social_account_id: string
          status?: Database["public"]["Enums"]["scheduled_post_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          campaign_id?: string | null
          caption?: string | null
          created_at?: string
          error_message?: string | null
          getlate_post_id?: string | null
          id?: string
          platform_post_id?: string | null
          project_id?: string | null
          queue_id?: string | null
          scheduled_at?: string
          social_account_id?: string
          status?: Database["public"]["Enums"]["scheduled_post_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_posts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_queue_id_fkey"
            columns: ["queue_id"]
            isOneToOne: false
            referencedRelation: "publishing_queues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      social_accounts: {
        Row: {
          created_at: string
          id: string
          platform: Database["public"]["Enums"]["social_platform"]
          platform_user_id: string
          platform_username: string | null
          profile_id: string | null
          profile_picture_url: string | null
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          platform: Database["public"]["Enums"]["social_platform"]
          platform_user_id: string
          platform_username?: string | null
          profile_id?: string | null
          profile_picture_url?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: Database["public"]["Enums"]["social_platform"]
          platform_user_id?: string
          platform_username?: string | null
          profile_id?: string | null
          profile_picture_url?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_accounts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "social_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      social_profiles: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          getlate_profile_id: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          getlate_profile_id?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          getlate_profile_id?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      styles: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_predefined: boolean
          name: string
          prompt_modifier: string
          thumbnail_url: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id?: string
          is_predefined?: boolean
          name: string
          prompt_modifier: string
          thumbnail_url?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_predefined?: boolean
          name?: string
          prompt_modifier?: string
          thumbnail_url?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      templates: {
        Row: {
          animation_metadata: Json | null
          category: string
          content_type: string
          created_at: string
          creator_id: string | null
          description: string | null
          format: string
          id: string
          is_featured: boolean
          is_premium: boolean
          layout_data: Json
          name: string
          placeholders: Json
          preview_url: string | null
          style: string | null
          tags: string[] | null
          thumbnail_url: string | null
          updated_at: string
          usage_count: number
        }
        Insert: {
          animation_metadata?: Json | null
          category?: string
          content_type?: string
          created_at?: string
          creator_id?: string | null
          description?: string | null
          format?: string
          id?: string
          is_featured?: boolean
          is_premium?: boolean
          layout_data?: Json
          name: string
          placeholders?: Json
          preview_url?: string | null
          style?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string
          usage_count?: number
        }
        Update: {
          animation_metadata?: Json | null
          category?: string
          content_type?: string
          created_at?: string
          creator_id?: string | null
          description?: string | null
          format?: string
          id?: string
          is_featured?: boolean
          is_premium?: boolean
          layout_data?: Json
          name?: string
          placeholders?: Json
          preview_url?: string | null
          style?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string
          usage_count?: number
        }
        Relationships: []
      }
      usage_logs: {
        Row: {
          content_type: string
          created_at: string
          credits_used: number
          id: string
          project_id: string | null
          provider: string
          user_id: string
        }
        Insert: {
          content_type?: string
          created_at?: string
          credits_used: number
          id?: string
          project_id?: string | null
          provider: string
          user_id: string
        }
        Update: {
          content_type?: string
          created_at?: string
          credits_used?: number
          id?: string
          project_id?: string | null
          provider?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_logs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_credits: {
        Row: {
          balance: number
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      video_compositions: {
        Row: {
          audio_url: string | null
          caption_config: Json | null
          created_at: string
          error_message: string | null
          final_video_url: string | null
          id: string
          metadata: Json | null
          project_id: string | null
          script: string
          shotstack_render_id: string | null
          status: string
          title: string
          total_duration: number
          updated_at: string
          user_id: string
          voice_id: string | null
        }
        Insert: {
          audio_url?: string | null
          caption_config?: Json | null
          created_at?: string
          error_message?: string | null
          final_video_url?: string | null
          id?: string
          metadata?: Json | null
          project_id?: string | null
          script: string
          shotstack_render_id?: string | null
          status?: string
          title: string
          total_duration?: number
          updated_at?: string
          user_id: string
          voice_id?: string | null
        }
        Update: {
          audio_url?: string | null
          caption_config?: Json | null
          created_at?: string
          error_message?: string | null
          final_video_url?: string | null
          id?: string
          metadata?: Json | null
          project_id?: string | null
          script?: string
          shotstack_render_id?: string | null
          status?: string
          title?: string
          total_duration?: number
          updated_at?: string
          user_id?: string
          voice_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_compositions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      video_segments: {
        Row: {
          ai_provider: string | null
          ai_task_id: string | null
          composition_id: string
          created_at: string
          duration: number
          id: string
          media_query: string | null
          media_type: string
          media_url: string | null
          metadata: Json | null
          segment_index: number
          status: string
          text: string
          thumbnail_url: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_provider?: string | null
          ai_task_id?: string | null
          composition_id: string
          created_at?: string
          duration?: number
          id?: string
          media_query?: string | null
          media_type?: string
          media_url?: string | null
          metadata?: Json | null
          segment_index: number
          status?: string
          text: string
          thumbnail_url?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_provider?: string | null
          ai_task_id?: string | null
          composition_id?: string
          created_at?: string
          duration?: number
          id?: string
          media_query?: string | null
          media_type?: string
          media_url?: string | null
          metadata?: Json | null
          segment_index?: number
          status?: string
          text?: string
          thumbnail_url?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_segments_composition_id_fkey"
            columns: ["composition_id"]
            isOneToOne: false
            referencedRelation: "video_compositions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      social_accounts_safe: {
        Row: {
          created_at: string | null
          id: string | null
          platform: Database["public"]["Enums"]["social_platform"] | null
          platform_user_id: string | null
          platform_username: string | null
          profile_id: string | null
          profile_picture_url: string | null
          token_expires_at: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string | null
          platform?: Database["public"]["Enums"]["social_platform"] | null
          platform_user_id?: string | null
          platform_username?: string | null
          profile_id?: string | null
          profile_picture_url?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          platform?: Database["public"]["Enums"]["social_platform"] | null
          platform_user_id?: string | null
          platform_username?: string | null
          profile_id?: string | null
          profile_picture_url?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_accounts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "social_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_concurrency_limit: {
        Args: { p_operation_type: string; p_user_id: string }
        Returns: {
          allowed: boolean
          current_count: number
          max_allowed: number
        }[]
      }
      check_rate_limit: {
        Args: {
          p_client_ip: string
          p_operation_type: string
          p_user_id: string
        }
        Returns: {
          allowed: boolean
          remaining: number
          retry_after: number
        }[]
      }
      cleanup_expired_reservations: { Args: never; Returns: number }
      complete_reservation: {
        Args: {
          p_final_credits?: number
          p_reservation_id: string
          p_task_id?: string
        }
        Returns: {
          credits_refunded: number
          message: string
          success: boolean
        }[]
      }
      deduct_credits: {
        Args: {
          p_content_type?: string
          p_cost: number
          p_project_id?: string
          p_provider: string
        }
        Returns: {
          message: string
          new_balance: number
          success: boolean
        }[]
      }
      fail_reservation: {
        Args: { p_error_message?: string; p_reservation_id: string }
        Returns: {
          credits_refunded: number
          message: string
          success: boolean
        }[]
      }
      get_credit_balance: { Args: never; Returns: number }
      is_generation_enabled: {
        Args: { p_operation_type: string }
        Returns: boolean
      }
      reserve_credits: {
        Args: {
          p_client_ip?: string
          p_credits: number
          p_idempotency_key: string
          p_operation_type: string
          p_project_id?: string
          p_provider: string
        }
        Returns: {
          balance_after: number
          message: string
          reservation_id: string
          success: boolean
        }[]
      }
    }
    Enums: {
      content_type: "image" | "video"
      generation_status: "pending" | "processing" | "completed" | "failed"
      scheduled_post_status: "scheduled" | "publishing" | "published" | "failed"
      social_platform: "instagram" | "tiktok" | "facebook"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      content_type: ["image", "video"],
      generation_status: ["pending", "processing", "completed", "failed"],
      scheduled_post_status: ["scheduled", "publishing", "published", "failed"],
      social_platform: ["instagram", "tiktok", "facebook"],
    },
  },
} as const
