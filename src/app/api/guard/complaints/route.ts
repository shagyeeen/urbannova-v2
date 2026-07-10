import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export async function GET() {
    try {
        if (!supabaseUrl || supabaseUrl === 'https://your-supabase-project.supabase.co') {
            return NextResponse.json([]);
        }

        const { data, error } = await supabaseAdmin
            .from('complaints')
            .select(`
                *,
                complaint_progress (
                    step_name,
                    timestamp
                )
            `)
            .eq('user_email', 'shyneshalom@gmail.com')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return NextResponse.json(data || []);
    } catch (err: any) {
        console.error("Failed to fetch citizen complaints:", err);
        return NextResponse.json([]);
    }
}
