import React, { useState, useEffect } from 'react'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  isToday,
  parseISO
} from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus, Monitor, Bell, Search, Filter, CheckCircle, FileText } from 'lucide-react'
import { useStore } from '../store/useStore'
import { cn } from '../utils'
import { Task } from '../types'
import TaskModal from '../components/TaskModal'
import TaskCompletionModal from '../components/TaskCompletionModal'

const Planner: React.FC = () => {
  const { tasks, fetchData, addTask, addTasks, updateTask, deleteTask, completeTask } = useStore()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined)
  const [completionTask, setCompletionTask] = useState<Task | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  // Calendar Logic
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 })
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 })
  
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate })
  
  const weekDays = ['一', '二', '三', '四', '五', '六', '日']

  // Filter tasks for selected date
  const selectedDateTasks = tasks.filter(task => 
    isSameDay(parseISO(task.startTime), selectedDate)
  ).sort((a, b) => parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime())

  // Get task counts for calendar markers
  const getTaskCountForDay = (day: Date) => {
    return tasks.filter(task => isSameDay(parseISO(task.startTime), day)).length
  }

  const handleSaveTask = async (taskData: any) => {
    if (Array.isArray(taskData)) {
       await addTasks(taskData)
    } else {
      if (editingTask) {
        await updateTask(editingTask.id, taskData)
      } else {
        await addTask(taskData)
      }
    }
    setEditingTask(undefined)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleDeleteTask = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (confirm('确定要删除这个计划吗？')) {
      await deleteTask(id)
    }
  }

  const handleOpenModal = () => {
    setEditingTask(undefined)
    setIsModalOpen(true)
  }

  const handleCompleteClick = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation()
    if (task.status === 'completed') return
    setCompletionTask(task)
  }
  
  const handleConfirmCompletion = async (filePath: string, _fileName: string) => {
    if (!completionTask) return
    
    // Upload proof file
    const result = await window.api.saveProof(filePath)
    
    if (!result.success) {
      alert('保存凭证文件失败：' + result.error)
      return
    }

    const proof = {
      filePath: result.path!, // Use the saved path
      fileName: result.fileName!,
      uploadedAt: new Date().toISOString()
    }
    
    await completeTask(completionTask.id, proof)
    setCompletionTask(null)
  }

  const handleViewProof = async (e: React.MouseEvent, task: Task) => {
    e.stopPropagation()
    if (task.proofOfCompletion) {
      const result = await window.api.openPath(task.proofOfCompletion.filePath)
      if (!result.success) {
        alert(`无法打开文件：${task.proofOfCompletion.filePath}\n错误：${result.error}`)
      }
    }
  }

  return (
    <div className="flex h-[calc(100vh-theme(spacing.24))] gap-6">
      {/* Left: Calendar & Filters */}
      <div className="w-80 flex flex-col gap-6 shrink-0">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800">
              {format(currentDate, 'yyyy年 MM月', { locale: zhCN })}
            </h2>
            <div className="flex gap-1">
              <button 
                onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                className="p-1 hover:bg-slate-100 rounded-md transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <button 
                onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                className="p-1 hover:bg-slate-100 rounded-md transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map(day => (
              <div key={day} className="text-center text-xs font-medium text-slate-400 py-1">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, idx) => {
              const count = getTaskCountForDay(day)
              const isSelected = isSameDay(day, selectedDate)
              const isCurrentMonth = isSameMonth(day, currentDate)
              
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    "relative h-9 rounded-lg flex items-center justify-center text-sm transition-all",
                    !isCurrentMonth && "text-slate-300",
                    isCurrentMonth && "text-slate-700 hover:bg-slate-50",
                    isSelected && "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
                    isToday(day) && !isSelected && "text-blue-600 font-bold bg-blue-50"
                  )}
                >
                  {format(day, 'd')}
                  {count > 0 && (
                    <span className={cn(
                      "absolute bottom-1 w-1 h-1 rounded-full",
                      isSelected ? "bg-white/70" : "bg-blue-500"
                    )} />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Quick Filters - Placeholder for now */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex-1">
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Filter className="w-4 h-4" /> 筛选
          </h3>
          <div className="space-y-2">
            <button className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors flex justify-between items-center">
              <span>全部任务</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded-full text-xs text-slate-500">{tasks.length}</span>
            </button>
            <button className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors flex justify-between items-center">
              <span>高优先级</span>
              <span className="bg-red-50 px-2 py-0.5 rounded-full text-xs text-red-500">
                {tasks.filter(t => t.priority === 'high').length}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: Task List */}
      <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {format(selectedDate, 'M月d日 EEEE', { locale: zhCN })}
            </h2>
            <p className="text-sm text-slate-500">
              {selectedDateTasks.length} 个计划
            </p>
          </div>
          <button 
            onClick={handleOpenModal}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            新建计划
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {selectedDateTasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <p>今天还没有安排计划</p>
              <button onClick={handleOpenModal} className="mt-2 text-blue-600 hover:underline text-sm">
                点击添加新计划
              </button>
            </div>
          ) : (
            selectedDateTasks.map(task => (
              <div 
                key={task.id}
                onClick={() => handleEditTask(task)}
                className="group bg-white border border-slate-200 p-4 rounded-xl hover:shadow-md hover:border-blue-200 transition-all cursor-pointer relative"
              >
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center pt-1 min-w-[60px]">
                    <span className="text-sm font-semibold text-slate-700">
                      {format(parseISO(task.startTime), 'HH:mm')}
                    </span>
                    <span className="text-xs text-slate-400">
                      {format(parseISO(task.endTime), 'HH:mm')}
                    </span>
                    <div className="h-full w-0.5 bg-slate-100 mt-2 group-hover:bg-blue-100 transition-colors" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <h3 className={cn(
                        "font-semibold text-slate-800 mb-1",
                        task.status === 'completed' && "line-through text-slate-400"
                      )}>
                        {task.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        {task.reminder.type === 'fullscreen' && (
                          <Bell className="w-4 h-4 text-orange-500" />
                        )}
                        {task.reminder.type === 'auto' && (
                          <Monitor className="w-4 h-4 text-blue-500" />
                        )}
                        <span className={cn(
                          "w-2 h-2 rounded-full",
                          task.priority === 'high' ? 'bg-red-500' : 
                          task.priority === 'medium' ? 'bg-orange-500' : 'bg-green-500'
                        )} />
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-500 line-clamp-2 mb-2">
                      {task.description}
                    </p>
                    
                    <div className="flex items-center gap-2">
                      {task.tags.map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-md">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hover Actions */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                   {task.status !== 'completed' && (
                     <button 
                      onClick={(e) => handleCompleteClick(e, task)}
                      className="p-2 hover:bg-green-50 text-green-500 rounded-lg transition-colors"
                      title="完成任务"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                   )}
                   {task.status === 'completed' && task.proofOfCompletion && (
                     <button 
                      onClick={(e) => handleViewProof(e, task)}
                      className="p-2 hover:bg-blue-50 text-blue-500 rounded-lg transition-colors"
                      title="查看凭证"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                   )}
                   <button 
                    onClick={(e) => handleDeleteTask(e, task.id)}
                    className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                    title="删除"
                  >
                    <span className="sr-only">删除</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c0 1 1 2 2 2v2"/></svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <TaskModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        initialDate={selectedDate}
        taskToEdit={editingTask}
      />

      <TaskCompletionModal
        isOpen={!!completionTask}
        onClose={() => setCompletionTask(null)}
        onConfirm={handleConfirmCompletion}
        taskTitle={completionTask?.title || ''}
      />
    </div>
  )
}

export default Planner
