import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { todosApi } from './api'
import { CreateTodoInput, UpdateTodoInput } from './types'

const TODOS_KEY = ['todos']

export function useTodos() {
  return useQuery({
    queryKey: TODOS_KEY,
    queryFn: todosApi.getAll,
  })
}

export function useCreateTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateTodoInput) => todosApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TODOS_KEY })
    },
  })
}

export function useUpdateTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTodoInput }) =>
      todosApi.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TODOS_KEY })
    },
  })
}

export function useDeleteTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => todosApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TODOS_KEY })
    },
  })
}
