-- =============================================================================
-- SRTRONIX Backend Migration & RLS Security Setup
-- Safe & idempotent: reuses existing categories, products, and enquiries tables.
-- =============================================================================

-- 1. Safely add product_id (matching products.id type) & quantity to enquiries
DO $$
DECLARE
  v_product_id_type text;
BEGIN
  SELECT format_type(a.atttypid, a.atttypmod)
  INTO v_product_id_type
  FROM pg_attribute a
  JOIN pg_class c ON c.oid = a.attrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname = 'products'
    AND a.attname = 'id'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'enquiries'
      AND column_name = 'product_id'
  ) THEN
    EXECUTE format(
      'ALTER TABLE public.enquiries ADD COLUMN product_id %s REFERENCES public.products(id) ON DELETE SET NULL',
      COALESCE(v_product_id_type, 'uuid')
    );
  END IF;
END $$;

ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS quantity integer;

-- Helpful query indexes for admin dashboard & catalog lookups
CREATE INDEX IF NOT EXISTS idx_products_category_active
  ON public.products (category_id, is_active);

CREATE INDEX IF NOT EXISTS idx_enquiries_type_status_created
  ON public.enquiries (enquiry_type, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_enquiries_product_id
  ON public.enquiries (product_id);

-- 2. Admin role helper (checks JWT app_metadata.role = 'admin')
CREATE OR REPLACE FUNCTION public.is_srtronix_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- 3. Schema, sequence & column-level privileges
--    Critically revokes public SELECT on products.price for anon callers.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;

REVOKE ALL ON public.products FROM anon, authenticated;
GRANT SELECT (
  id,
  category_id,
  name,
  slug,
  description,
  stock_quantity,
  image_url,
  is_active,
  created_at,
  updated_at
) ON public.products TO anon;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;

GRANT SELECT (
  id,
  category_id,
  name,
  slug,
  description,
  stock_quantity,
  image_url,
  is_active,
  created_at,
  updated_at
) ON public.products TO authenticated;

REVOKE ALL ON public.enquiries FROM anon;
GRANT INSERT ON public.enquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.enquiries TO authenticated;

-- 4. Enable Row Level Security (RLS) on existing tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- CATEGORIES RLS
DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
CREATE POLICY "Public can view categories"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert categories" ON public.categories;
CREATE POLICY "Admins can insert categories"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can update categories" ON public.categories;
CREATE POLICY "Admins can update categories"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING (public.is_srtronix_admin())
  WITH CHECK (public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can delete categories" ON public.categories;
CREATE POLICY "Admins can delete categories"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING (public.is_srtronix_admin());

-- PRODUCTS RLS
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
  ON public.products
  FOR SELECT
  TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "Admins can view all products" ON public.products;
CREATE POLICY "Admins can view all products"
  ON public.products
  FOR SELECT
  TO authenticated
  USING (is_active = true OR public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (public.is_srtronix_admin())
  WITH CHECK (public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (public.is_srtronix_admin());

-- ENQUIRIES RLS
DROP POLICY IF EXISTS "Public can submit enquiries" ON public.enquiries;
CREATE POLICY "Public can submit enquiries"
  ON public.enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND enquiry_type IN ('general', 'quotation')
    AND length(trim(customer_name)) >= 2
    AND length(trim(email)) >= 5
    AND length(trim(message)) >= 5
  );

DROP POLICY IF EXISTS "Admins can view enquiries" ON public.enquiries;
CREATE POLICY "Admins can view enquiries"
  ON public.enquiries
  FOR SELECT
  TO authenticated
  USING (public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can update enquiries" ON public.enquiries;
CREATE POLICY "Admins can update enquiries"
  ON public.enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_srtronix_admin())
  WITH CHECK (public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can delete enquiries" ON public.enquiries;
CREATE POLICY "Admins can delete enquiries"
  ON public.enquiries
  FOR DELETE
  TO authenticated
  USING (public.is_srtronix_admin());

-- 5. Storage bucket for product images
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
CREATE POLICY "Admins can upload product images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
CREATE POLICY "Admins can update product images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images' AND public.is_srtronix_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_srtronix_admin());

DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Admins can delete product images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images' AND public.is_srtronix_admin());
