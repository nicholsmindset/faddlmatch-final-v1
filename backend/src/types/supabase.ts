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
          email: string
          first_name: string
          last_name: string
          date_of_birth: string
          gender: 'male' | 'female'
          location: string
          subscription_tier: 'niyyah' | 'sabr' | 'tawakkul'
          verification_status: 'pending' | 'verified' | 'rejected'
          is_active: boolean
          stripe_customer_id?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          first_name: string
          last_name: string
          date_of_birth: string
          gender: 'male' | 'female'
          location?: string
          subscription_tier?: 'niyyah' | 'sabr' | 'tawakkul'
          verification_status?: 'pending' | 'verified' | 'rejected'
          is_active?: boolean
          stripe_customer_id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          first_name?: string
          last_name?: string
          date_of_birth?: string
          gender?: 'male' | 'female'
          location?: string
          subscription_tier?: 'niyyah' | 'sabr' | 'tawakkul'
          verification_status?: 'pending' | 'verified' | 'rejected'
          is_active?: boolean
          stripe_customer_id?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          id: string
          user_id: string
          bio?: string
          occupation?: string
          education?: string
          height?: number
          marital_status?: 'never_married' | 'divorced' | 'widowed'
          children?: 'none' | 'have_children' | 'want_children' | 'no_preference'
          religiosity?: 'very_religious' | 'religious' | 'moderate' | 'cultural'
          prayer_frequency?: 'five_times' | 'sometimes' | 'fridays' | 'special_occasions'
          hijabi_preference?: boolean
          seeking_age_min?: number
          seeking_age_max?: number
          seeking_location?: string
          wali_involvement?: boolean
          wali_name?: string
          wali_relationship?: string
          wali_contact?: string
          onboarding_completed?: boolean
          onboarding_step?: number
          is_completed: boolean
          completed_at?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          bio?: string
          occupation?: string
          education?: string
          height?: number
          marital_status?: 'never_married' | 'divorced' | 'widowed'
          children?: 'none' | 'have_children' | 'want_children' | 'no_preference'
          religiosity?: 'very_religious' | 'religious' | 'moderate' | 'cultural'
          prayer_frequency?: 'five_times' | 'sometimes' | 'fridays' | 'special_occasions'
          hijabi_preference?: boolean
          seeking_age_min?: number
          seeking_age_max?: number
          seeking_location?: string
          wali_involvement?: boolean
          wali_name?: string
          wali_relationship?: string
          wali_contact?: string
          onboarding_completed?: boolean
          onboarding_step?: number
          is_completed?: boolean
          completed_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          bio?: string
          occupation?: string
          education?: string
          height?: number
          marital_status?: 'never_married' | 'divorced' | 'widowed'
          children?: 'none' | 'have_children' | 'want_children' | 'no_preference'
          religiosity?: 'very_religious' | 'religious' | 'moderate' | 'cultural'
          prayer_frequency?: 'five_times' | 'sometimes' | 'fridays' | 'special_occasions'
          hijabi_preference?: boolean
          seeking_age_min?: number
          seeking_age_max?: number
          seeking_location?: string
          wali_involvement?: boolean
          wali_name?: string
          wali_relationship?: string
          wali_contact?: string
          onboarding_completed?: boolean
          onboarding_step?: number
          is_completed?: boolean
          completed_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      user_photos: {
        Row: {
          id: string
          user_id: string
          photo_url: string
          is_primary: boolean
          is_blurred: boolean
          upload_timestamp: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          photo_url: string
          is_primary?: boolean
          is_blurred?: boolean
          upload_timestamp?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          photo_url?: string
          is_primary?: boolean
          is_blurred?: boolean
          upload_timestamp?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_photos_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      connection_requests: {
        Row: {
          id: string
          requester_id: string
          target_id: string
          message?: string
          status: 'pending' | 'accepted' | 'declined'
          response_message?: string
          responded_at?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          requester_id: string
          target_id: string
          message?: string
          status?: 'pending' | 'accepted' | 'declined'
          response_message?: string
          responded_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          requester_id?: string
          target_id?: string
          message?: string
          status?: 'pending' | 'accepted' | 'declined'
          response_message?: string
          responded_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "connection_requests_requester_id_fkey"
            columns: ["requester_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_requests_target_id_fkey"
            columns: ["target_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      matches: {
        Row: {
          id: string
          user1_id: string
          user2_id: string
          matched_via?: string
          compatibility_score?: number
          ai_analysis?: Json
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user1_id: string
          user2_id: string
          matched_via?: string
          compatibility_score?: number
          ai_analysis?: Json
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user1_id?: string
          user2_id?: string
          matched_via?: string
          compatibility_score?: number
          ai_analysis?: Json
          is_active?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_user1_id_fkey"
            columns: ["user1_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_user2_id_fkey"
            columns: ["user2_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      conversations: {
        Row: {
          id: string
          user1_id: string
          user2_id: string
          last_message_at?: string
          last_message_preview?: string
          is_archived: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user1_id: string
          user2_id: string
          last_message_at?: string
          last_message_preview?: string
          is_archived?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user1_id?: string
          user2_id?: string
          last_message_at?: string
          last_message_preview?: string
          is_archived?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_user1_id_fkey"
            columns: ["user1_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_user2_id_fkey"
            columns: ["user2_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_id: string
          content: string
          message_type: 'text' | 'image' | 'voice'
          is_read: boolean
          read_at?: string
          sent_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_id: string
          content: string
          message_type?: 'text' | 'image' | 'voice'
          is_read?: boolean
          read_at?: string
          sent_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_id?: string
          content?: string
          message_type?: 'text' | 'image' | 'voice'
          is_read?: boolean
          read_at?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      user_subscriptions: {
        Row: {
          id: string
          user_id: string
          plan_id: 'niyyah' | 'sabr' | 'tawakkul'
          stripe_subscription_id?: string
          stripe_customer_id?: string
          status: 'active' | 'cancelled' | 'expired' | 'past_due'
          current_period_start?: string
          current_period_end?: string
          cancel_at_period_end: boolean
          amount?: number
          currency: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan_id: 'niyyah' | 'sabr' | 'tawakkul'
          stripe_subscription_id?: string
          stripe_customer_id?: string
          status?: 'active' | 'cancelled' | 'expired' | 'past_due'
          current_period_start?: string
          current_period_end?: string
          cancel_at_period_end?: boolean
          amount?: number
          currency?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          plan_id?: 'niyyah' | 'sabr' | 'tawakkul'
          stripe_subscription_id?: string
          stripe_customer_id?: string
          status?: 'active' | 'cancelled' | 'expired' | 'past_due'
          current_period_start?: string
          current_period_end?: string
          cancel_at_period_end?: boolean
          amount?: number
          currency?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      billing_history: {
        Row: {
          id: string
          user_id: string
          amount: number
          currency: string
          description?: string
          status: 'pending' | 'completed' | 'failed' | 'cancelled'
          stripe_payment_intent_id?: string
          stripe_invoice_id?: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          currency?: string
          description?: string
          status?: 'pending' | 'completed' | 'failed' | 'cancelled'
          stripe_payment_intent_id?: string
          stripe_invoice_id?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          currency?: string
          description?: string
          status?: 'pending' | 'completed' | 'failed' | 'cancelled'
          stripe_payment_intent_id?: string
          stripe_invoice_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_history_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      favorites: {
        Row: {
          id: string
          user_id: string
          favorite_user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          favorite_user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          favorite_user_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_favorite_user_id_fkey"
            columns: ["favorite_user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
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
    CompositeTypes: {
      [_ in never]: never
    }
  }
}