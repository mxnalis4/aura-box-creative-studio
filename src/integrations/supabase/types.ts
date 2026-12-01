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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: NonNullable<Json>
          entity: string
          entity_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: NonNullable<Json>
          entity: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: NonNullable<Json>
          entity?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      aura_memories: {
        Row: {
          cover_photo: string | null
          created_at: string
          final_message: string | null
          gallery_photos: NonNullable<Json>
          id: string
          memory_title: string
          message: string
          music_artist: string | null
          music_title: string | null
          order_id: string
          photo_captions: NonNullable<Json>
          qr_code_url: string | null
          recipient_name: string
          slug: string
          spotify_url: string | null
          status: string
          surprise_message: string | null
          updated_at: string
          user_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          cover_photo?: string | null
          created_at?: string
          final_message?: string | null
          gallery_photos?: NonNullable<Json>
          id?: string
          memory_title: string
          message: string
          music_artist?: string | null
          music_title?: string | null
          order_id: string
          photo_captions?: NonNullable<Json>
          qr_code_url?: string | null
          recipient_name: string
          slug: string
          spotify_url?: string | null
          status?: string
          surprise_message?: string | null
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          cover_photo?: string | null
          created_at?: string
          final_message?: string | null
          gallery_photos?: NonNullable<Json>
          id?: string
          memory_title?: string
          message?: string
          music_artist?: string | null
          music_title?: string | null
          order_id?: string
          photo_captions?: NonNullable<Json>
          qr_code_url?: string | null
          recipient_name?: string
          slug?: string
          spotify_url?: string | null
          status?: string
          surprise_message?: string | null
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "aura_memories_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      memory_drafts: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          order_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          order_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          order_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          box_type: string
          created_at: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          box_type: string
          created_at?: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          box_type?: string
          created_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string | null
          contents: string | null
          cost_cents: number
          created_at: string
          description: string | null
          gallery: NonNullable<Json>
          height_cm: number
          id: string
          length_cm: number
          main_image: string | null
          name: string
          price_cents: number
          promo_price_cents: number | null
          short_description: string | null
          slug: string
          sort_order: number
          status: string
          stock: number
          updated_at: string
          weight_grams: number
          width_cm: number
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          contents?: string | null
          cost_cents?: number
          created_at?: string
          description?: string | null
          gallery?: NonNullable<Json>
          height_cm?: number
          id?: string
          length_cm?: number
          main_image?: string | null
          name: string
          price_cents?: number
          promo_price_cents?: number | null
          short_description?: string | null
          slug: string
          sort_order?: number
          status?: string
          stock?: number
          updated_at?: string
          weight_grams?: number
          width_cm?: number
        }
        Update: {
          category?: string | null
          contents?: string | null
          cost_cents?: number
          created_at?: string
          description?: string | null
          gallery?: NonNullable<Json>
          height_cm?: number
          id?: string
          length_cm?: number
          main_image?: string | null
          name?: string
          price_cents?: number
          promo_price_cents?: number | null
          short_description?: string | null
          slug?: string
          sort_order?: number
          status?: string
          stock?: number
          updated_at?: string
          weight_grams?: number
          width_cm?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      shipping_options: {
        Row: {
          active: boolean
          created_at: string
          eta: string | null
          id: string
          kind: string
          name: string
          price_cents: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          eta?: string | null
          id?: string
          kind?: string
          name: string
          price_cents?: number
          sort_order?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          eta?: string | null
          id?: string
          kind?: string
          name?: string
          price_cents?: number
          sort_order?: number
        }
        Relationships: []
      }
      shop_order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string | null
          product_name: string
          product_slug: string | null
          quantity: number
          total_cents: number
          unit_cents: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id: string
          product_id?: string | null
          product_name: string
          product_slug?: string | null
          quantity: number
          total_cents: number
          unit_cents: number
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string | null
          product_name?: string
          product_slug?: string | null
          quantity?: number
          total_cents?: number
          unit_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "shop_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "shop_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_orders: {
        Row: {
          address: Json | null
          admin_notes: string | null
          asaas_environment: string | null
          asaas_payment_id: string | null
          created_at: string
          customer_cpf: string
          customer_email: string
          customer_name: string
          customer_phone: string
          discount_cents: number
          gift_message: string | null
          id: string
          installments: number
          number: string
          paid_at: string | null
          payment_method: string
          payment_status: string
          production_status: string
          shipping_cents: number
          shipping_kind: string
          shipping_name: string
          shipping_option_id: string | null
          subtotal_cents: number
          total_cents: number
          tracking_code: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: Json | null
          admin_notes?: string | null
          asaas_environment?: string | null
          asaas_payment_id?: string | null
          created_at?: string
          customer_cpf: string
          customer_email: string
          customer_name: string
          customer_phone: string
          discount_cents?: number
          gift_message?: string | null
          id?: string
          installments?: number
          number?: string
          paid_at?: string | null
          payment_method: string
          payment_status?: string
          production_status?: string
          shipping_cents?: number
          shipping_kind: string
          shipping_name: string
          shipping_option_id?: string | null
          subtotal_cents: number
          total_cents: number
          tracking_code?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: Json | null
          admin_notes?: string | null
          asaas_environment?: string | null
          asaas_payment_id?: string | null
          created_at?: string
          customer_cpf?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string
          discount_cents?: number
          gift_message?: string | null
          id?: string
          installments?: number
          number?: string
          paid_at?: string | null
          payment_method?: string
          payment_status?: string
          production_status?: string
          shipping_cents?: number
          shipping_kind?: string
          shipping_name?: string
          shipping_option_id?: string | null
          subtotal_cents?: number
          total_cents?: number
          tracking_code?: string | null
          updated_at?: string
          user_id?: string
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
        ComputedFields: never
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_memory_view: { Args: { _slug: string }; Returns: undefined }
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
