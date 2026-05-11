import React, { useState, useEffect } from 'react'
import { X, Clock, Monitor, FileCode, Globe, Copy } from 'lucide-react'
import { Task } from '../types'
import { cn } from '../utils'
import { addDays, differenceInDays } from 'date-fns'

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> | Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[]) => void
  initialDate?: Date
  taskToEdit?: Task
}

const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, initialDate, taskToEdit }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [priority, setPriority] = useState<Task['priority']>('medium')
  const [tags, setTags] = useState('')
  const [reminderEnabled, setReminderEnabled] = useState(true)
  const [reminderTimeBefore, setReminderTimeBefore] = useState(15)
  const [reminderType, setReminderType] = useState<Task['reminder']['type']>('notification')
  
  // Batch Create State
  const [isBatchMode, setIsBatchMode] = useState(false)
  const [batchEndDate, setBatchEndDate] = useState('')
  
  type AutoActionType = NonNullable<Task['reminder']['autoAction']>['type']
  const [autoActionType, setAutoActionType] = useState<AutoActionType>('openApp')
  const [autoActionTarget, setAutoActionTarget] = useState('')

  useEffect(() => {
    if (isOpen && taskToEdit) {
      setTitle(taskToEdit.title)
      setDescription(taskToEdit.description)
      // Format time to local datetime-local input format (YYYY-MM-DDThh:mm)
      // We need to handle timezone offset manually or use a library that handles it
      // The simple slice(0, 16) works if the ISO string is already in local time, but typically ISO is UTC.
      // Let's create a local date string.
      
      const formatToLocalInput = (isoString: string) => {
        const date = new Date(isoString)
        const offset = date.getTimezoneOffset() * 60000
        const localISOTime = new Date(date.getTime() - offset).toISOString().slice(0, 16)
        return localISOTime
      }

      setStartTime(formatToLocalInput(taskToEdit.startTime))
      setEndTime(formatToLocalInput(taskToEdit.endTime))
      
      setPriority(taskToEdit.priority)
      setTags(taskToEdit.tags.join(', '))
      setReminderEnabled(taskToEdit.reminder.enabled)
      setReminderTimeBefore(taskToEdit.reminder.timeBefore)
      setReminderType(taskToEdit.reminder.type)
      setAutoActionType(taskToEdit.reminder.autoAction?.type || 'openApp')
      setAutoActionTarget(taskToEdit.reminder.autoAction?.target || '')
      
      // Reset batch mode when editing
      setIsBatchMode(false)
      setBatchEndDate('')
    } else if (isOpen) {
      // Reset for new task
      setTitle('')
      setDescription('')
      
      const defaultStart = initialDate ? new Date(initialDate) : new Date()
      defaultStart.setHours(9, 0, 0, 0)
      const defaultEnd = new Date(defaultStart)
      defaultEnd.setHours(10, 0, 0, 0)
      
      // Helper for local time string
      const toLocalISOString = (date: Date) => {
        const offset = date.getTimezoneOffset() * 60000
        return new Date(date.getTime() - offset).toISOString().slice(0, 16)
      }

      setStartTime(toLocalISOString(defaultStart))
      setEndTime(toLocalISOString(defaultEnd))
      
      setPriority('medium')
      setTags('')
      setReminderEnabled(true)
      setReminderTimeBefore(15)
      setReminderType('notification')
      setAutoActionType('openApp')
      setAutoActionTarget('')
      
      setIsBatchMode(false)
      setBatchEndDate('')
    }
  }, [isOpen, taskToEdit, initialDate])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      if (!startTime || !endTime) {
        alert('请选择开始和结束时间')
        return
      }

      const baseTaskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
        title,
        description,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        priority,
        status: taskToEdit?.status || 'pending',
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        reminder: {
          enabled: reminderEnabled,
          timeBefore: reminderTimeBefore,
          type: reminderType,
          autoAction: reminderType === 'auto' ? {
            type: autoActionType,
            target: autoActionTarget
          } : undefined
        },
        recurring: taskToEdit?.recurring // TODO: Implement recurring UI
      }

      if (isBatchMode && batchEndDate) {
         const start = new Date(startTime)
         const end = new Date(endTime)
         const batchEnd = new Date(batchEndDate)
         
         // Set batch end time to match the end time of the day
         batchEnd.setHours(23, 59, 59, 999)
         
         if (batchEnd <= start) {
           alert('批量结束日期必须晚于开始日期')
           return
         }

         const daysDiff = differenceInDays(batchEnd, start)
         const tasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] = [baseTaskData]
         
         for (let i = 1; i <= daysDiff; i++) {
           const nextStart = addDays(start, i)
           const nextEnd = addDays(end, i)
           
           // Only add if it's not past the batch end date (double check)
           if (nextStart <= batchEnd) {
             tasks.push({
               ...baseTaskData,
               startTime: nextStart.toISOString(),
               endTime: nextEnd.toISOString()
             })
           }
         }
         
         if (confirm(`确定要创建 ${tasks.length} 个相同的计划吗？\n从 ${start.toLocaleDateString()} 到 ${batchEnd.toLocaleDateString()}`)) {
            onSave(tasks)
            onClose()
         }
      } else {
        onSave(baseTaskData)
        onClose()
      }
    } catch (error) {
      console.error('Error saving task:', error)
      alert('保存失败，请检查输入格式')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {taskToEdit ? '编辑计划' : '新建计划'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">标题</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="准备做什么？"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">描述</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                placeholder="详细说明..."
              />
            </div>
          </div>

          {/* Time & Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">开始时间</label>
                <input
                  type="datetime-local"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">结束时间</label>
                <input
                  type="datetime-local"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">优先级</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={cn(
                        "flex-1 py-2 px-3 rounded-lg text-sm font-medium border transition-all capitalize",
                        priority === p
                          ? p === 'high' ? 'bg-red-50 border-red-200 text-red-700'
                            : p === 'medium' ? 'bg-orange-50 border-orange-200 text-orange-700'
                            : 'bg-green-50 border-green-200 text-green-700'
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {p === 'low' ? '低' : p === 'medium' ? '中' : '高'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">标签</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="工作, 会议 (逗号分隔)"
                />
              </div>
            </div>
          </div>
          
          {/* Batch Copy Section */}
          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 space-y-4">
             <div className="flex items-center justify-between">
              <h3 className="font-semibold text-indigo-900 flex items-center gap-2">
                <Copy className="w-4 h-4" />
                批量复制到其他日期
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={isBatchMode}
                  onChange={(e) => setIsBatchMode(e.target.checked)}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            
            {isBatchMode && (
              <div className="animate-in fade-in slide-in-from-top-2">
                 <label className="block text-xs font-medium text-indigo-700 mb-1">重复直到 (结束日期)</label>
                 <input
                  type="date"
                  value={batchEndDate}
                  onChange={(e) => setBatchEndDate(e.target.value)}
                  min={startTime ? startTime.split('T')[0] : undefined}
                  className="w-full px-3 py-2 rounded-lg border border-indigo-200 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                />
                <p className="text-xs text-indigo-500 mt-2">
                  * 将会把此任务复制到从开始日期到结束日期的每一天 (相同时间段)
                </p>
              </div>
            )}
          </div>

          {/* Reminder Settings */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                提醒设置
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {reminderEnabled && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">提前时间 (分钟)</label>
                    <input
                      type="number"
                      min="0"
                      value={reminderTimeBefore}
                      onChange={(e) => setReminderTimeBefore(parseInt(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">提醒方式</label>
                    <select
                      value={reminderType}
                      onChange={(e) => setReminderType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    >
                      <option value="notification">系统通知</option>
                      <option value="fullscreen">全屏弹窗 (强提醒)</option>
                      <option value="auto">自动化操作</option>
                    </select>
                  </div>
                </div>

                {reminderType === 'auto' && (
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-blue-700 mb-1">操作类型</label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setAutoActionType('openApp')}
                          className={cn("p-2 rounded flex-1 flex flex-col items-center gap-1 text-xs border transition-colors", autoActionType === 'openApp' ? "bg-white border-blue-400 text-blue-700 shadow-sm" : "border-transparent hover:bg-blue-100/50 text-slate-600")}
                        >
                          <Monitor className="w-4 h-4" /> 应用
                        </button>
                        <button
                          type="button"
                          onClick={() => setAutoActionType('openFile')}
                          className={cn("p-2 rounded flex-1 flex flex-col items-center gap-1 text-xs border transition-colors", autoActionType === 'openFile' ? "bg-white border-blue-400 text-blue-700 shadow-sm" : "border-transparent hover:bg-blue-100/50 text-slate-600")}
                        >
                          <FileCode className="w-4 h-4" /> 文件
                        </button>
                        <button
                          type="button"
                          onClick={() => setAutoActionType('openUrl')}
                          className={cn("p-2 rounded flex-1 flex flex-col items-center gap-1 text-xs border transition-colors", autoActionType === 'openUrl' ? "bg-white border-blue-400 text-blue-700 shadow-sm" : "border-transparent hover:bg-blue-100/50 text-slate-600")}
                        >
                          <Globe className="w-4 h-4" /> 网页
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-blue-700 mb-1">目标路径/链接</label>
                      <input
                        type="text"
                        value={autoActionTarget}
                        onChange={(e) => setAutoActionTarget(e.target.value)}
                        placeholder={autoActionType === 'openUrl' ? 'https://...' : 'C:\\Program Files\\...'}
                        className="w-full px-3 py-2 rounded-lg border border-blue-200 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-colors"
            >
              保存计划
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TaskModal
