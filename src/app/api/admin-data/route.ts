import { NextResponse } from 'next/server';
import { verifyRole } from '@/lib/tidb';

/**
 * PROTECTED API ROUTE
 * access rules: ONLY users whose email exists in admin_roles table can access
 */
export async function GET(request: Request) {
    // In a real application, you would extract the user's email from the 
    // Session Cookie or Authorization Header (Firebase ID Token)

    // For this demonstration, we'll simulate the check using a query parameter
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
        return NextResponse.json(
            { error: "Authentication required" },
            { status: 401 }
        );
    }

    const roleInfo = await verifyRole(email);

    if (!roleInfo.isAdmin) {
        return NextResponse.json(
            {
                status: "403 Unauthorized",
                message: "This infrastructure data is restricted to authorized personnel."
            },
            { status: 403 }
        );
    }

    // If authorized, return high-security mock infrastructure data
    return NextResponse.json({
        status: "Success",
        authorized_role: roleInfo.role,
        data: {
            grid_status: "Operational",
            active_sensors: 12402,
            emergency_protocols: "Standby",
            last_maintenance: new Date().toISOString(),
            city_zones: [
                { id: "ZONE_A", load: "75%", safety_index: 0.98 },
                { id: "ZONE_B", load: "42%", safety_index: 0.99 },
            ]
        }
    });
}
