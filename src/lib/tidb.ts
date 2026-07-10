"use server";

import { supabase } from './supabase';

export async function verifyRole(email: string) {
    const mockAdmins: Record<string, string> = {
        'shynewebhosters@gmail.com': 'Superadmin',
        'shynewebh1@gmail.com': 'Supervisor',
        'shyneshalom@gmail.com': 'Worker'
    };

    // 1. Try querying Supabase roles table if active
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-supabase-project.supabase.co') {
        try {
            const { data, error } = await supabase
                .from('admin_roles')
                .select('role')
                .eq('email', email)
                .single();

            if (!error && data) {
                return { isAdmin: true, role: data.role };
            }
        } catch (err) {
            console.error("Supabase role verification error, using fallback logic:", err);
        }
    }

    // 2. Local Fallback for Demo
    if (mockAdmins[email]) {
        return { isAdmin: true, role: mockAdmins[email] };
    }

    return { isAdmin: false, role: null };
}
