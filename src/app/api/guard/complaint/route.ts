import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: Request) {
    try {
        const { title, description, category, severity, asset_id } = await request.json();

        if (!supabaseUrl || supabaseUrl === 'https://your-supabase-project.supabase.co') {
            return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
        }

        // 1. Insert into complaints table
        const complaintId = `COMP-${Date.now()}`;
        const { error: cError } = await supabaseAdmin
            .from('complaints')
            .insert({
                id: complaintId,
                title: title || 'AI-Detected Hazard',
                description: description || 'Visual AI flagged structural vulnerability.',
                category: category || 'Structural Damage',
                severity: severity || 'High',
                status: 'Pending',
                user_email: 'shyneshalom@gmail.com',
                asset_id: asset_id || null
            });

        if (cError) {
            console.error('Supabase Complaint Insertion Error:', cError);
            throw cError;
        }

        // 2. If an asset_id is provided, automatically trigger warning/critical status in database to notify admin!
        if (asset_id) {
            const healthScore = severity?.toLowerCase() === 'high' ? 35 : 70;
            const status = severity?.toLowerCase() === 'high' ? 'Critical' : 'Warning';

            const { error: aError } = await supabaseAdmin
                .from('assets')
                .update({
                    status: status,
                    health_score: healthScore
                })
                .eq('id', asset_id);

            if (aError) {
                console.error('Failed to auto-update asset status on complaint:', aError);
            }
        }

        return NextResponse.json({ success: true, complaintId });
    } catch (err: any) {
        console.error('Failed to file complaint:', err);
        return NextResponse.json({ error: 'Failed to file complaint', details: err.message }, { status: 500 });
    }
}
