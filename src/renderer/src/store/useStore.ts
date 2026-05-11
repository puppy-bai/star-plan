import { create } from 'zustand'
import { Task, Memo, ReminderLog } from '../types'
import { v4 as uuidv4 } from 'uuid'

interface State {
  tasks: Task[]
  memos: Memo[]
  reminderLogs: ReminderLog[]
  isLoading: boolean
  
  // Actions
  fetchData: () => Promise<void>
  
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  addTasks: (tasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[]) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  deleteTasks: (ids: string[]) => Promise<void>
  
  addMemo: (memo: Omit<Memo, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateMemo: (id: string, updates: Partial<Memo>) => Promise<void>
  deleteMemo: (id: string) => Promise<void>
  completeTask: (id: string, proof: { filePath: string; fileName: string; uploadedAt?: string }) => Promise<void>
}

export const useStore = create<State>((set, get) => ({
  tasks: [],
  memos: [],
  reminderLogs: [],
  isLoading: true,

  fetchData: async () => {
    set({ isLoading: true })
    try {
      const tasks = await window.api.db.get<Task[]>('tasks') || []
      const memos = await window.api.db.get<Memo[]>('memos') || []
      const logs = await window.api.db.get<ReminderLog[]>('reminderLogs') || []
      set({ tasks, memos, reminderLogs: logs })
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  addTask: async (taskData) => {
    const newTask: Task = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...taskData
    }
    const updatedTasks = [...get().tasks, newTask]
    set({ tasks: updatedTasks })
    await window.api.db.set('tasks', updatedTasks)
  },

  addTasks: async (tasksData) => {
    const newTasks: Task[] = tasksData.map(taskData => ({
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...taskData
    }))
    const updatedTasks = [...get().tasks, ...newTasks]
    set({ tasks: updatedTasks })
    await window.api.db.set('tasks', updatedTasks)
  },

  updateTask: async (id, updates) => {
    const updatedTasks = get().tasks.map(t => 
      t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
    )
    set({ tasks: updatedTasks })
    await window.api.db.set('tasks', updatedTasks)
  },

  completeTask: async (id, proof) => {
    const updatedTasks = get().tasks.map(t => 
      t.id === id ? { 
        ...t, 
        status: 'completed' as const,
        updatedAt: new Date().toISOString(),
        proofOfCompletion: {
          ...proof,
          uploadedAt: proof.uploadedAt || new Date().toISOString()
        }
      } : t
    )
    set({ tasks: updatedTasks })
    await window.api.db.set('tasks', updatedTasks)
  },

  deleteTask: async (id) => {
    const updatedTasks = get().tasks.filter(t => t.id !== id)
    set({ tasks: updatedTasks })
    await window.api.db.set('tasks', updatedTasks)
  },

  deleteTasks: async (ids) => {
    const updatedTasks = get().tasks.filter(t => !ids.includes(t.id))
    set({ tasks: updatedTasks })
    await window.api.db.set('tasks', updatedTasks)
  },

  addMemo: async (memoData) => {
    const newMemo: Memo = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...memoData
    }
    const updatedMemos = [...get().memos, newMemo]
    set({ memos: updatedMemos })
    await window.api.db.set('memos', updatedMemos)
  },

  updateMemo: async (id, updates) => {
    const updatedMemos = get().memos.map(m => 
      m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m
    )
    set({ memos: updatedMemos })
    await window.api.db.set('memos', updatedMemos)
  },

  deleteMemo: async (id) => {
    const updatedMemos = get().memos.filter(m => m.id !== id)
    set({ memos: updatedMemos })
    await window.api.db.set('memos', updatedMemos)
  }
}))
