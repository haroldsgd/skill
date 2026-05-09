import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
})

export const queryKeys = {
  groups: (userId: string) => ['groups', userId] as const,
  group: (groupId: string) => ['group', groupId] as const,
  members: (groupId: string) => ['members', groupId] as const,
  habits: (groupId: string) => ['habits', groupId] as const,
  groupToday: (groupId: string) => ['groupToday', groupId] as const,
  streak: (groupId: string) => ['streak', groupId] as const,
  myHistory: (userId: string, groupId: string) =>
    ['myHistory', userId, groupId] as const,
}
