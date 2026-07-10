import type { Metadata } from "next";
import { Sidebar } from "@/components/guard/layout/Sidebar";
import { ParticleBackground } from "@/components/guard/visuals/ParticleBackground";
import { IntervalProvider } from "@/components/guard/providers/IntervalProvider";
import { EmergencyOverlay } from "@/components/guard/visuals/EmergencyOverlay";
import { AIChatBot } from "@/components/guard/ai/AIChatBot";

export const metadata: Metadata = {
  title: "UrbanGuard AI | Urban Health Platform",
  description: "Next-gen AI visual infrastructure monitoring and hazard detection.",
};

export default function GuardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <IntervalProvider>
      <ParticleBackground />
      <EmergencyOverlay />
      <Sidebar />
      <main className="flex-1 ml-64 p-8 relative min-h-screen">
        <div className="max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
      <AIChatBot />
    </IntervalProvider>
  );
}
