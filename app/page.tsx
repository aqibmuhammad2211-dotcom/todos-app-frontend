'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTodos, useCreateTodo, useUpdateTodo, useDeleteTodo } from '@/lib/hooks'
import { getToken, removeToken } from '@/lib/auth'
import { Todo } from '@/lib/types'

export default function Home() {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  // Guard: redirect to /login if no token
  useEffect(() => {
    if (!getToken()) {
      router.replace('/login')
    } else {
      setReady(true)
    }
  }, [router])

  const { data: todos, isLoading, isError } = useTodos()
  const createTodo = useCreateTodo()
  const updateTodo = useUpdateTodo()
  const deleteTodo = useDeleteTodo()

  const [newTitle, setNewTitle] = useState('')
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [editTitle, setEditTitle] = useState('')

  function handleLogout() {
    removeToken()
    router.push('/login')
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    createTodo.mutate({ title }, { onSuccess: () => setNewTitle('') })
  }

  function startEdit(todo: Todo) {
    setEditingTodo(todo)
    setEditTitle(todo.title)
  }

  function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!editingTodo) return
    const title = editTitle.trim()
    if (!title) return
    updateTodo.mutate(
      { id: editingTodo._id, input: { title } },
      { onSuccess: () => setEditingTodo(null) }
    )
  }

  function handleToggle(todo: Todo) {
    updateTodo.mutate({ id: todo._id, input: { completed: !todo.completed } })
  }

  function handleDelete(id: string) {
    deleteTodo.mutate(id)
  }

  if (!ready) return null

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Todo App</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-red-500 border border-gray-300 hover:border-red-400 px-3 py-1.5 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Create form */}
        <form onSubmit={handleCreate} className="flex gap-2 mb-8">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a new todo..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={createTodo.isPending || !newTitle.trim()}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {createTodo.isPending ? 'Adding...' : 'Add'}
          </button>
        </form>

        {/* States */}
        {isLoading && (
          <p className="text-center text-gray-500">Loading todos...</p>
        )}
        {isError && (
          <p className="text-center text-red-500">Failed to load todos. Check your connection.</p>
        )}

        {todos && todos.length === 0 && (
          <p className="text-center text-gray-400">No todos yet. Add one above!</p>
        )}

        {/* Todo list */}
        <ul className="space-y-3">
          {todos?.map((todo) => (
            <li
              key={todo._id}
              className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center gap-3 shadow-sm"
            >
              {editingTodo?._id === todo._id ? (
                <form onSubmit={handleUpdate} className="flex flex-1 gap-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    autoFocus
                    className="flex-1 border border-gray-300 rounded px-3 py-1 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <button
                    type="submit"
                    disabled={updateTodo.isPending || !editTitle.trim()}
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50 transition-colors text-sm"
                  >
                    {updateTodo.isPending ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTodo(null)}
                    className="bg-gray-200 text-gray-700 px-3 py-1 rounded hover:bg-gray-300 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggle(todo)}
                    className="w-5 h-5 accent-blue-600 cursor-pointer shrink-0"
                  />
                  <span
                    className={`flex-1 text-gray-800 ${
                      todo.completed ? 'line-through text-gray-400' : ''
                    }`}
                  >
                    {todo.title}
                  </span>
                  <button
                    onClick={() => startEdit(todo)}
                    className="text-blue-500 hover:text-blue-700 text-sm px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(todo._id)}
                    disabled={deleteTodo.isPending}
                    className="text-red-500 hover:text-red-700 text-sm px-2 py-1 rounded hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>

        {/* Summary */}
        {todos && todos.length > 0 && (
          <p className="mt-6 text-center text-sm text-gray-400">
            {todos.filter((t) => t.completed).length} / {todos.length} completed
          </p>
        )}
      </div>
    </main>
  )
}
