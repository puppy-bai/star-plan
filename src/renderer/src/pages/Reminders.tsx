import React, { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import { format, parseISO } from 'date-fns'
import { Bell, Monitor, Edit2, Trash2, Plus, AlertCircle } from 'lucide-react'
import TaskModal from '../components/TaskModal'
import { Task } from '../types'
import { cn } from '../utils'

const Reminders: React.FC = () => {
  const { tasks, fetchData, deleteTask, deleteTasks, updateTask, addTask } = useStore()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined)
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchData()
  }, [])

  // Filter tasks that have reminders enabled
  const reminderTasks = tasks
    .filter(task => task.reminder.enabled)
    .sort((a, b) => parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime())

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这个提醒吗？这也会删除关联的任务。')) {
      await deleteTask(id)
    }
  }

  const handleSaveTask = async (taskData: any) => {
    if (editingTask) {
      await updateTask(editingTask.id, taskData)
    } else {
      await addTask(taskData)
    }
    setEditingTask(undefined)
  }

  const handleCreate = () => {
    setEditingTask(undefined)
    setIsModalOpen(true)
  }

  const toggleSelectTask = (id: string) => {
    const newSelected = new Set(selectedTaskIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedTaskIds(newSelected)
  }

  const toggleSelectAll = () => {
    if (selectedTaskIds.size === reminderTasks.length) {
      setSelectedTaskIds(new Set())
    } else {
      setSelectedTaskIds(new Set(reminderTasks.map(t => t.id)))
    }
  }

  const handleBatchDelete = async () => {
    if (selectedTaskIds.size === 0) return
    
    if (confirm(`确定要删除选中的 ${selectedTaskIds.size} 个提醒吗？这也会删除关联的任务。`)) {
      await deleteTasks(Array.from(selectedTaskIds))
      setSelectedTaskIds(new Set())
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">提醒中心</h1>
          <p className="text-slate-500 text-sm mt-1">管理所有即将到来的提醒事项</p>
        </div>
        <div className="flex gap-2">
          {selectedTaskIds.size > 0 && (
            <button 
              onClick={handleBatchDelete}
              className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg transition-colors border border-red-200"
            >
              <Trash2 className="w-4 h-4" />
              批量删除 ({selectedTaskIds.size})
            </button>
          )}
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            添加提醒
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {reminderTasks.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-lg font-medium text-slate-500">暂无提醒</p>
            <p className="text-sm mt-1">添加一个任务并开启提醒功能</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 w-10">
                    <input 
                      type="checkbox"
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      checked={reminderTasks.length > 0 && selectedTaskIds.size === reminderTasks.length}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-6 py-4 whitespace-nowrap">提醒内容</th>
                  <th className="px-6 py-4 whitespace-nowrap">触发时间</th>
                  <th className="px-6 py-4 whitespace-nowrap">提醒方式</th>
                  <th className="px-6 py-4 whitespace-nowrap">状态</th>
                  <th className="px-6 py-4 text-right whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reminderTasks.map((task) => {
                  const startTime = parseISO(task.startTime)
                  const isExpired = startTime < new Date() && task.status !== 'completed'
                  
                  return (
                    <tr key={task.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <input 
                          type="checkbox"
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          checked={selectedTaskIds.has(task.id)}
                          onChange={() => toggleSelectTask(task.id)}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-800">{task.title}</div>
                        {task.description && (
                          <div className="text-xs text-slate-400 line-clamp-1 mt-0.5">{task.description}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className={cn("font-medium", isExpired ? "text-red-500" : "text-slate-700")}>
                            {format(startTime, 'MM-dd HH:mm')}
                          </span>
                          <span className="text-xs text-slate-400">
                            提前 {task.reminder.timeBefore} 分钟
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {task.reminder.type === 'fullscreen' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-50 text-orange-700 text-xs font-medium border border-orange-100">
                            <AlertCircle className="w-3 h-3" />
                            全屏强提醒
                          </span>
                        )}
                        {task.reminder.type === 'notification' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-medium border border-blue-100">
                            <Bell className="w-3 h-3" />
                            系统通知
                          </span>
                        )}
                        {task.reminder.type === 'auto' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-medium border border-purple-100">
                            <Monitor className="w-3 h-3" />
                            自动操作
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {task.status === 'completed' ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
                            已完成
                          </span>
                        ) : isExpired ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-xs font-medium">
                            已过期
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-medium">
                            等待中
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleEdit(task)}
                            className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                            title="编辑"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(task.id)}
                            className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                            title="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TaskModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        taskToEdit={editingTask}
      />
    </div>
  )
}

export default Reminders
