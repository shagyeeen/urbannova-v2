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
                assets (
                    name,
                    location
                )
            `)
            .order('created_at', { ascending: false })
            .limit(10);

        if (error) throw error;
        return NextResponse.json(data || []);
    } catch (err: any) {
        console.error("Failed to fetch admin complaints:", err);
        return NextResponse.json([]);
    }
}

export async function POST(request: Request) {
    try {
        const { complaintId, status } = await request.json();

        if (!complaintId) {
            return NextResponse.json({ error: 'Complaint ID required' }, { status: 400 });
        }

        if (!supabaseUrl || supabaseUrl === 'https://your-supabase-project.supabase.co') {
            return NextResponse.json({ success: true, local_fallback: true });
        }

        const { error: cError } = await supabaseAdmin
            .from('complaints')
            .update({ status: status })
            .eq('id', complaintId);

        if (cError) throw cError;

        const { error: pError } = await supabaseAdmin
            .from('complaint_progress')
            .insert({
                complaint_id: complaintId,
                step_name: `Admin reviewed and dispatched team. Status: ${status}.`
            });
        
        if (pError) console.error("Failed to insert complaint progress:", pError);

        return NextResponse.json({ success: true });
    } catch (err: any) {
        console.error("Failed to update complaint:", err);
        return NextResponse.json({ error: 'Failed to update complaint' }, { status: 500 });
    }
}
