export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface ProductRow {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number | null;
  stock_quantity: number | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type PublicProductRow = Omit<ProductRow, 'price'>;

export type EnquiryType = 'general' | 'quotation';
export type EnquiryStatus = 'new' | 'contacted' | 'completed';

export interface EnquiryRow {
  id: string;
  customer_name: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  subject: string | null;
  message: string;
  enquiry_type: EnquiryType;
  status: EnquiryStatus;
  product_id: string | null;
  quantity: number | null;
  created_at: string;
}
