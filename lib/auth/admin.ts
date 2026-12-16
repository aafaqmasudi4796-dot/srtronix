import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/lib/auth/roles';

export { isAdminUser };

export async function getVerifiedAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !isAdminUser(user)) {
    return { supabase, user: null, isAdmin: false as const };
  }

  return { supabase, user, isAdmin: true as const };
}

export async function requireAdminPage() {
  const { supabase, user, isAdmin } = await getVerifiedAdmin();
  if (!isAdmin || !user) {
    redirect('/admin/login');
  }
  return { supabase, user };
}
