import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import initialMaterials from '../data/mockMaterials'

const useAppStore = create(
  persist(
    (set) => ({
      materials: initialMaterials,
      forecasts: [],
      transactions: [],

      addMaterial: (material) =>
        set((state) => ({
          materials: [
            ...state.materials,
            {
              ...material,
              id: `MAT-${Date.now()}`,
            },
          ],
        })),

      updateMaterial: (id, updates) =>
        set((state) => ({
          materials: state.materials.map((material) =>
            material.id === id
              ? { ...material, ...updates }
              : material,
          ),
        })),

      deleteMaterial: (id) =>
        set((state) => ({
          materials: state.materials.filter(
            (material) => material.id !== id,
          ),
        })),

      addForecast: (forecast) =>
        set((state) => ({
          forecasts: [
            ...state.forecasts,
            {
              ...forecast,
              id: `FC-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      deleteForecast: (id) =>
        set((state) => ({
          forecasts: state.forecasts.filter(
            (forecast) => forecast.id !== id,
          ),
        })),

      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [
            ...state.transactions,
            {
              ...transaction,
              id: `TX-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
          ],
        })),
    }),
    {
      name: 'rematter-app-storage',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export default useAppStore
