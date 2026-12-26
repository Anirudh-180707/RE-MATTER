import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import initialMaterials from '../data/mockMaterials'

const allowedTransitions = {
  Proposed: 'Accepted',
  Accepted: 'In Transit',
  'In Transit': 'Completed',
}

const transitionActions = {
  Accepted: 'Proposal accepted',
  'In Transit': 'Transfer marked in transit',
  Completed: 'Delivery confirmed',
}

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
            material.id === id && material.canEdit !== false
              ? { ...material, ...updates }
              : material,
          ),
        })),

      deleteMaterial: (id) =>
        set((state) => ({
          materials: state.materials.filter(
            (material) => material.id !== id || material.canEdit === false,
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
            (forecast) => forecast.id !== id || forecast.canEdit === false,
          ),
        })),

      addTransaction: (transaction) =>
        set((state) => {
          const now = new Date().toISOString()
          const isProposal =
            transaction.type === 'material_exchange_proposal'
          const status = transaction.status || 'Proposed'

          return {
            transactions: [
              ...state.transactions,
              {
                ...transaction,
                id: `TX-${Date.now()}`,
                createdAt: now,
                updatedAt: now,
                ...(isProposal
                  ? {
                      status,
                      history: [
                        {
                          status,
                          action: 'Proposal created',
                          timestamp: now,
                        },
                      ],
                    }
                  : {}),
              },
            ],
          }
        }),

      transitionTransaction: (id, nextStatus) => {
        let result = {
          success: false,
          message: 'Transaction not found.',
        }

        set((state) => ({
          transactions: state.transactions.map((transaction) => {
            if (transaction.id !== id) {
              return transaction
            }

            if (transaction.canManage === false || transaction.isLegacy) {
              result = { success: false, message: 'This exchange is shared and read-only for this account.' }
              return transaction
            }

            if (
              transaction.type !== 'material_exchange_proposal' ||
              allowedTransitions[transaction.status] !== nextStatus
            ) {
              result = {
                success: false,
                message: `Invalid transition: ${transaction.status} → ${nextStatus}.`,
              }
              return transaction
            }

            const now = new Date().toISOString()

            // Support proposals created before lifecycle history existed.
            const existingHistory =
              Array.isArray(transaction.history) &&
              transaction.history.length > 0
                ? transaction.history
                : [
                    {
                      status: transaction.status || 'Proposed',
                      action: 'Proposal created',
                      timestamp: transaction.createdAt || now,
                    },
                  ]

            result = {
              success: true,
              message: `Transaction moved to ${nextStatus}.`,
            }

            return {
              ...transaction,
              status: nextStatus,
              updatedAt: now,
              history: [
                ...existingHistory,
                {
                  status: nextStatus,
                  action: transitionActions[nextStatus],
                  timestamp: now,
                },
              ],
            }
          }),
        }))

        return result
      },
    }),
    {
      name: 'rematter-app-storage',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export default useAppStore