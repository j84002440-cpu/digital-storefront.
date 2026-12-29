export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          avatar_url: string | null;
          is_platform_admin: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      stores: {
        Row: {
          id: string;
          owner_id: string;
          store_name: string;
          username: string;
          description: string;
          logo_path: string | null;
          cover_path: string | null;
          social_links: {
            instagram: string;
            tiktok: string;
            youtube: string;
          };
          theme: "botanical" | "editorial" | "studio";
          brand_color: string;
          typography: "sans" | "serif";
          product_layout: "grid" | "list";
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          store_name: string;
          username: string;
          description?: string;
          logo_path?: string | null;
          cover_path?: string | null;
          social_links?: {
            instagram?: string;
            tiktok?: string;
            youtube?: string;
          };
          theme?: "botanical" | "editorial" | "studio";
          brand_color?: string;
          typography?: "sans" | "serif";
          product_layout?: "grid" | "list";
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          store_name?: string;
          username?: string;
          description?: string;
          logo_path?: string | null;
          cover_path?: string | null;
          social_links?: {
            instagram?: string;
            tiktok?: string;
            youtube?: string;
          };
          theme?: "botanical" | "editorial" | "studio";
          brand_color?: string;
          typography?: "sans" | "serif";
          product_layout?: "grid" | "list";
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          store_id: string;
          owner_id: string;
          title: string;
          slug: string;
          description: string;
          category: "ebooks-guides" | "templates" | "wallpapers" | "digital-planners" | "design-resources" | "online-courses";
          price: number;
          currency: "PKR";
          status: "draft" | "published";
          cover_image_path: string | null;
          file_path: string | null;
          file_name: string | null;
          file_size: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          owner_id: string;
          title: string;
          slug: string;
          description?: string;
          category: "ebooks-guides" | "templates" | "wallpapers" | "digital-planners" | "design-resources" | "online-courses";
          price?: number;
          currency?: "PKR";
          status?: "draft" | "published";
          cover_image_path?: string | null;
          file_path?: string | null;
          file_name?: string | null;
          file_size?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          owner_id?: string;
          title?: string;
          slug?: string;
          description?: string;
          category?: "ebooks-guides" | "templates" | "wallpapers" | "digital-planners" | "design-resources" | "online-courses";
          price?: number;
          currency?: "PKR";
          status?: "draft" | "published";
          cover_image_path?: string | null;
          file_path?: string | null;
          file_name?: string | null;
          file_size?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          store_id: string | null;
          store_owner_id: string | null;
          store_name: string;
          store_username: string;
          buyer_id: string | null;
          customer_name: string;
          customer_email: string;
          currency: "PKR";
          subtotal: number;
          amount_minor: number;
          status: "pending" | "paid" | "failed" | "refunded";
          payment_status: "pending" | "paid" | "failed" | "refunded";
          payment_provider: "safepay" | "free";
          provider_tracker_token: string | null;
          settlement_status: "pending" | "paid" | "not_required";
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          store_id?: string | null;
          store_owner_id?: string | null;
          store_name: string;
          store_username: string;
          buyer_id?: string | null;
          customer_name: string;
          customer_email: string;
          currency?: "PKR";
          subtotal: number;
          amount_minor: number;
          status?: "pending" | "paid" | "failed" | "refunded";
          payment_status?: "pending" | "paid" | "failed" | "refunded";
          payment_provider: "safepay" | "free";
          provider_tracker_token?: string | null;
          settlement_status?: "pending" | "paid" | "not_required";
          paid_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          store_id?: string | null;
          store_owner_id?: string | null;
          store_name?: string;
          store_username?: string;
          buyer_id?: string | null;
          customer_name?: string;
          customer_email?: string;
          currency?: "PKR";
          subtotal?: number;
          amount_minor?: number;
          status?: "pending" | "paid" | "failed" | "refunded";
          payment_status?: "pending" | "paid" | "failed" | "refunded";
          payment_provider?: "safepay" | "free";
          provider_tracker_token?: string | null;
          settlement_status?: "pending" | "paid" | "not_required";
          paid_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_title: string;
          product_slug: string;
          category: string;
          quantity: number;
          unit_price: number;
          line_total: number;
          download_file_path: string;
          download_file_name: string;
          download_file_size: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_title: string;
          product_slug: string;
          category: string;
          quantity?: number;
          unit_price: number;
          line_total: number;
          download_file_path: string;
          download_file_name: string;
          download_file_size: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string | null;
          product_title?: string;
          product_slug?: string;
          category?: string;
          quantity?: number;
          unit_price?: number;
          line_total?: number;
          download_file_path?: string;
          download_file_name?: string;
          download_file_size?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      safepay_webhook_events: {
        Row: {
          event_id: string;
          event_type: string;
          tracker_token: string | null;
          order_id: string | null;
          payload: Json;
          received_at: string;
        };
        Insert: {
          event_id: string;
          event_type: string;
          tracker_token?: string | null;
          order_id?: string | null;
          payload: Json;
          received_at?: string;
        };
        Update: {
          event_id?: string;
          event_type?: string;
          tracker_token?: string | null;
          order_id?: string | null;
          payload?: Json;
          received_at?: string;
        };
        Relationships: [];
      };
      creator_payouts: {
        Row: {
          id: string;
          order_id: string;
          store_owner_id: string | null;
          amount: number;
          currency: "PKR";
          payment_reference: string;
          notes: string;
          paid_by: string | null;
          paid_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          store_owner_id?: string | null;
          amount: number;
          currency?: "PKR";
          payment_reference: string;
          notes?: string;
          paid_by?: string | null;
          paid_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          store_owner_id?: string | null;
          amount?: number;
          currency?: "PKR";
          payment_reference?: string;
          notes?: string;
          paid_by?: string | null;
          paid_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      create_checkout_order: {
        Args: {
          p_store_username: string;
          p_buyer_id: string;
          p_customer_name: string;
          p_customer_email: string;
          p_product_ids: string[];
          p_safepay_enabled: boolean;
        };
        Returns: Database["public"]["Tables"]["orders"]["Row"][];
      };
      apply_safepay_webhook: {
        Args: {
          p_event_id: string;
          p_event_type: string;
          p_tracker_token: string | null;
          p_order_number: string | null;
          p_amount_minor: number | null;
          p_currency: string | null;
          p_state: string | null;
          p_payload: Json;
        };
        Returns: undefined;
      };
      record_creator_payout: {
        Args: {
          p_admin_id: string;
          p_order_id: string;
          p_amount: number;
          p_payment_reference: string;
          p_notes: string;
        };
        Returns: Database["public"]["Tables"]["creator_payouts"]["Row"][];
      };
      get_platform_admin_metrics: {
        Args: { p_admin_id: string };
        Returns: {
          total_stores: number;
          total_products: number;
          total_orders: number;
          paid_orders: number;
          gross_paid_volume: number;
          pending_settlements: number;
        }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
