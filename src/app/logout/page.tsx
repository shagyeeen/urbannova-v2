"use client";

import { useEffect } from "react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { motion } from "framer-motion";

export default function LogoutPage() {
    const router = useRouter();

    useEffect(() => {
        const performLogout = async () => {
            try {
                await signOut(auth);
                setTimeout(() => {
                    router.push("/");
                }, 1500);
            } catch (error) {
                console.error("Logout error:", error);
                router.push("/");
            }
        };

        performLogout();
    }, [router]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100/50 space-y-6 overflow-hidden relative">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-slate-200/40 rounded-full blur-[120px]" />
            
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="relative z-10"
            >
                <Loader2 className="w-14 h-14 text-slate-650 animate-spin" />
            </motion.div>
            
            <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col items-center space-y-3 relative z-10"
            >
                <p className="text-slate-800 font-black text-2xl font-outfit tracking-tight uppercase">Terminating Session...</p>
                <p className="text-slate-450 text-xs font-bold font-mono tracking-wider uppercase">Safely signing out from CityOS Network</p>
            </motion.div>
        </div>
    );
}
