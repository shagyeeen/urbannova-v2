'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboardRedirectPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/admin');
    }, [router]);

    return (
        <div className="min-h-screen bg-[#0a0515] flex items-center justify-center">
            <div className="text-white/60 font-mono text-xs uppercase tracking-widest animate-pulse">
                Redirecting to Chennai Command...
            </div>
        </div>
    );
}
