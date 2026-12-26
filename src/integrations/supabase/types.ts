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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          code: string
          created_at: string
          id: string
          mode: string
          name: string
          notes: string
          order_code: string
          phone: string
          slot_date: string
          slot_time: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          mode?: string
          name?: string
          notes?: string
          order_code?: string
          phone?: string
          slot_date: string
          slot_time: string
          status?: string
          user_id?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          mode?: string
          name?: string
          notes?: string
          order_code?: string
          phone?: string
          slot_date?: string
          slot_time?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      order_events: {
        Row: {
          happened_at: string
          id: string
          label: string
          note: string | null
          order_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          happened_at?: string
          id?: string
          label?: string
          note?: string | null
          order_id: string
          position?: number
        }
        Update: {
          happened_at?: string
          id?: string
          label?: string
          note?: string | null
          order_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_lines: {
        Row: {
          color: string
          id: string
          image: string
          line_total: number
          mode: string
          name: string
          order_id: string
          pieces: number
          position: number
          saree_id: string
          unit_price: number
          units: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          id?: string
          image?: string
          line_total?: number
          mode?: string
          name?: string
          order_id: string
          pieces?: number
          position?: number
          saree_id: string
          unit_price?: number
          units?: number
        }
        Update: {
          color?: string
          id?: string
          image?: string
          line_total?: number
          mode?: string
          name?: string
          order_id?: string
          pieces?: number
          position?: number
          saree_id?: string
          unit_price?: number
          units?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_lines_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_returns: {
        Row: {
          code: string
          created_at: string
          id: string
          name: string
          note: string
          order_id: string
          reason: string
          refund: number
          saree_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          created_at?: string
          id?: string
          name?: string
          note?: string
          order_id: string
          reason?: string
          refund?: number
          saree_id?: string
          status?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: string
          note?: string
          order_id?: string
          reason?: string
          refund?: number
          saree_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_returns_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          advance: number
          assigned_employee_id: string | null
          bulk_savings: number
          buyer: NonNullable<Json>
          code: string
          created_at: string
          custom_values: NonNullable<Json>
          gst: number
          id: string
          notifications: Json | null
          packaging: string | null
          packing_slot_date: string | null
          packing_slot_time: string | null
          payment: NonNullable<Json>
          shipping: number
          slot_date: string | null
          slot_mode: string | null
          slot_time: string | null
          status: string
          subtotal: number
          total: number
          tracking: Json | null
          updated_at: string
          user_id: string
          video_packing_fee: number
        }
        ComputedFields: never
        Insert: {
          advance?: number
          assigned_employee_id?: string | null
          bulk_savings?: number
          buyer?: NonNullable<Json>
          code: string
          created_at?: string
          custom_values?: NonNullable<Json>
          gst?: number
          id?: string
          notifications?: Json | null
          packaging?: string | null
          packing_slot_date?: string | null
          packing_slot_time?: string | null
          payment?: NonNullable<Json>
          shipping?: number
          slot_date?: string | null
          slot_mode?: string | null
          slot_time?: string | null
          status?: string
          subtotal?: number
          total?: number
          tracking?: Json | null
          updated_at?: string
          user_id?: string
          video_packing_fee?: number
        }
        Update: {
          advance?: number
          assigned_employee_id?: string | null
          bulk_savings?: number
          buyer?: NonNullable<Json>
          code?: string
          created_at?: string
          custom_values?: NonNullable<Json>
          gst?: number
          id?: string
          notifications?: Json | null
          packaging?: string | null
          packing_slot_date?: string | null
          packing_slot_time?: string | null
          payment?: NonNullable<Json>
          shipping?: number
          slot_date?: string | null
          slot_mode?: string | null
          slot_time?: string | null
          status?: string
          subtotal?: number
          total?: number
          tracking?: Json | null
          updated_at?: string
          user_id?: string
          video_packing_fee?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string
          business: string
          city: string
          contact: string
          created_at: string
          gstin: string
          id: string
          phone: string
          pincode: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          business?: string
          city?: string
          contact?: string
          created_at?: string
          gstin?: string
          id: string
          phone?: string
          pincode?: string
          state?: string
          updated_at?: string
        }
        Update: {
          address?: string
          business?: string
          city?: string
          contact?: string
          created_at?: string
          gstin?: string
          id?: string
          phone?: string
          pincode?: string
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      staff: {
        Row: {
          address: string
          can_host_video: boolean
          city: string
          country: string
          created_at: string
          department: string
          email: string
          employment_type: string
          gender: string
          id: string
          joined: string
          name: string
          notes: string
          phone: string
          pincode: string
          role_title: string
          salary: number
          state: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string
          can_host_video?: boolean
          city?: string
          country?: string
          created_at?: string
          department?: string
          email?: string
          employment_type?: string
          gender?: string
          id?: string
          joined?: string
          name?: string
          notes?: string
          phone?: string
          pincode?: string
          role_title?: string
          salary?: number
          state?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string
          can_host_video?: boolean
          city?: string
          country?: string
          created_at?: string
          department?: string
          email?: string
          employment_type?: string
          gender?: string
          id?: string
          joined?: string
          name?: string
          notes?: string
          phone?: string
          pincode?: string
          role_title?: string
          salary?: number
          state?: string
          status?: string
          updated_at?: string
          user_id?: string | null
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
    }
    Enums: {
      app_role: "admin" | "staff" | "buyer" | "super_admin"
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
      app_role: ["admin", "staff", "buyer", "super_admin"],
    },
  },
} as const
