'use client'

import { useEffect, useRef } from 'react'
import { useAssetStore } from '@/store/guard/useAssetStore'

export const IntervalProvider = ({ children }: { children: React.ReactNode }) => {
    const updateVisuals = useAssetStore((state) => state.updateVisuals)
    const syncChennaiData = useAssetStore((state) => state.syncChennaiData)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)
    const syncIntervalRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        // First, ensure the database is initialized (one-off for demo)
        fetch('/api/chennai-assets', { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ seed: true })
        })
            .then(() => syncChennaiData())
            .catch(err => console.error('Initial TiDB setup failed:', err));

        updateVisuals() // Initial simulated update
        
        intervalRef.current = setInterval(() => {
            updateVisuals()
        }, 3000)

        // Sync with TiDB every 60 seconds
        syncIntervalRef.current = setInterval(() => {
            syncChennaiData()
        }, 60000)

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current)
            if (syncIntervalRef.current) clearInterval(syncIntervalRef.current)
        }
    }, [updateVisuals, syncChennaiData])

    return <>{children}</>
}
