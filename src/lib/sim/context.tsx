'use client'
import { createContext, useContext } from 'react'
import { useStore } from 'zustand'
import type { Lang } from '@/lib/url-state'
import type { Device } from '@/lib/url-state'
import type { Sim, SimStore } from './store'

export const SimContext = createContext<SimStore | null>(null)
export const PhoneEnv = createContext<{ lang: Lang; dev: Device; land: boolean }>({ lang: 'ja', dev: 'ios', land: false })

export function useSim<T>(selector: (s: Sim) => T): T {
  const store = useContext(SimContext)
  if (!store) throw new Error('useSim ngoài SimContext')
  return useStore(store, selector)
}

export const usePhoneEnv = () => useContext(PhoneEnv)

/** Hàm của store (set, get, later, showToast) mà không đăng ký vẽ lại; trạng thái mới nhất đọc qua get(). */
export function useSimApi(): Sim {
  const store = useContext(SimContext)
  if (!store) throw new Error('useSimApi ngoài SimContext')
  return store.getState()
}
