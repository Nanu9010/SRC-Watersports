'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { TripSelectionItem, getTodayIST } from '@/lib/pricing'

interface TripContextValue {
  items: TripSelectionItem[]
  addItem: (item: TripSelectionItem) => void
  updateItem: (index: number, patch: Partial<TripSelectionItem>) => void
  removeItem: (index: number) => void
  clearTrip: () => void
  itemCount: number
  isRideIncludedInPackage: (rideTitle: string) => boolean
}

const TripContext = createContext<TripContextValue | null>(null)
const STORAGE_KEY = 'src_trip_selections_v1'

export function TripProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<TripSelectionItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          setItems(parsed)
        }
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated])

  const addItem = (item: TripSelectionItem) => {
    const defaultDate = item.date || getTodayIST()
    setItems((prev) => [...prev, { ...item, date: defaultDate }])
  }

  const updateItem = (index: number, patch: Partial<TripSelectionItem>) => {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)))
  }

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const clearTrip = () => setItems([])

  const isRideIncludedInPackage = (rideTitle: string) => {
    const lower = rideTitle.toLowerCase()
    return items.some(
      (it) =>
        it.kind === 'PACKAGE' &&
        it.inclusions.some((inc) => lower.includes(inc.toLowerCase()) || inc.toLowerCase().includes(lower.replace(' in goa', '').replace(' ride', '')))
    )
  }

  return (
    <TripContext.Provider
      value={{
        items,
        addItem,
        updateItem,
        removeItem,
        clearTrip,
        itemCount: items.length,
        isRideIncludedInPackage,
      }}
    >
      {children}
    </TripContext.Provider>
  )
}

export function useTrip() {
  const ctx = useContext(TripContext)
  if (!ctx) {
    throw new Error('useTrip must be used within TripProvider')
  }
  return ctx
}
