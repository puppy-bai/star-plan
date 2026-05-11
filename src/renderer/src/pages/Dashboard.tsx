import React, { useEffect, useState } from 'react'
import { format, isSameDay, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { Calendar, Bell, FileText, CheckCircle2, Clock } from 'lucide-react'
import { useStore } from '../store/useStore'
import { cn } from '../utils'
import { Task } from '../types'
import TaskCompletionModal from '../components/TaskCompletionModal'

const Dashboard: React.FC = () => {
  const { tasks, memos, fetchData, completeTask } = useStore()
  const today = new Date()
  const [completionTask, setCompletionTask] = useState<Task | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const todayTasks = tasks.filter(task => 
    isSameDay(parseISO(task.startTime), today)
  ).sort((a, b) => parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime())

  const upcomingReminders = tasks
    .filter(task => parseISO(task.startTime) > new Date() && task.reminder.enabled)
    .sort((a, b) => parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime())
    .slice(0, 3)

  const handleCompleteClick = (task: Task) => {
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

  const handleViewProof = async (task: Task) => {
    if (task.proofOfCompletion) {
      const result = await window.api.openPath(task.proofOfCompletion.filePath)
      if (!result.success) {
        alert(`无法打开文件：${task.proofOfCompletion.filePath}\n错误：${result.error}`)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">早安，开始高效的一天！</h1>
          <p className="text-slate-500 mt-1">
            今天是 {format(today, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-700 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              今日概览
            </h2>
            <span className="text-sm text-slate-400">{todayTasks.length} 个计划</span>
          </div>
          
          <div className="space-y-3">
            {todayTasks.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p>今天还没有安排任何计划</p>
              </div>
            ) : (
              todayTasks.map(task => (
                <div key={task.id} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                  <div className="w-12 text-center">
                    <div className="text-sm font-bold text-slate-700">{format(parseISO(task.startTime), 'HH:mm')}</div>
                  </div>
                  <div className={cn(
                    "w-1 h-8 rounded-full",
                    task.priority === 'high' ? 'bg-red-500' : 
                    task.priority === 'medium' ? 'bg-orange-500' : 'bg-green-500'
                  )} />
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-800">{task.title}</h3>
                    {task.description && (
                      <p className="text-xs text-slate-500 line-clamp-1">{task.description}</p>
                    )}
                  </div>
                  <div className="text-xs flex items-center gap-2">
                    {task.status === 'pending' ? (
                      <button 
                        onClick={() => handleCompleteClick(task)}
                        className="px-2 py-1 bg-slate-100 hover:bg-green-100 text-slate-500 hover:text-green-600 rounded transition-colors"
                      >
                        点击完成
                      </button>
                    ) : (
                      <>
                        <span className="px-2 py-1 bg-green-50 text-green-600 rounded">已完成</span>
                        {task.proofOfCompletion && (
                          <button 
                            onClick={() => handleViewProof(task)}
                            className="p-1 hover:bg-blue-50 text-blue-500 rounded transition-colors"
                            title="查看凭证"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
              <div className="text-blue-600 mb-1"><FileText className="w-5 h-5" /></div>
              <div className="text-2xl font-bold text-blue-900">{memos.length}</div>
              <div className="text-xs text-blue-600/80">备忘录</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
              <div className="text-orange-600 mb-1"><CheckCircle2 className="w-5 h-5" /></div>
              <div className="text-2xl font-bold text-orange-900">
                {tasks.filter(t => t.status === 'completed').length}
              </div>
              <div className="text-xs text-orange-600/80">已完成任务</div>
            </div>
          </div>

          {/* Upcoming Reminders */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-semibold mb-4 text-slate-700 flex items-center gap-2">
              <Bell className="w-5 h-5 text-orange-500" />
              即将提醒
            </h2>
            <div className="space-y-4">
              {upcomingReminders.length === 0 ? (
                <p className="text-sm text-slate-400">无即将到来的提醒</p>
              ) : (
                upcomingReminders.map(task => (
                  <div key={task.id} className="flex items-start gap-3">
                    <div className="mt-1">
                      <Clock className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{task.title}</p>
                      <p className="text-xs text-slate-500">
                        {format(parseISO(task.startTime), 'MM-dd HH:mm')} 
                        (提前{task.reminder.timeBefore}分钟)
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <TaskCompletionModal
        isOpen={!!completionTask}
        onClose={() => setCompletionTask(null)}
        onConfirm={handleConfirmCompletion}
        taskTitle={completionTask?.title || ''}
      />
    </div>
  )
}

export default Dashboard
