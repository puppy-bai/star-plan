import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Bell, X, Clock } from 'lucide-react'
import { Task } from '../types'
import { format, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'

const FullscreenReminder: React.FC = () => {
  const location = useLocation()
  const [task, setTask] = useState<Task | null>(null)
  const [timeStr, setTimeStr] = useState('')

  useEffect(() => {
    // Parse task data from URL query
    // In HashRouter, the hash contains the path AND the query params if they are part of the hash routing
    // e.g. #/fullscreen?data=...
    // location.hash in react-router might be empty or just the part after #
    // Let's rely on location.search which react-router populates from the part after ? in the hash path
    
    const searchParams = new URLSearchParams(location.search)
    let dataStr = searchParams.get('data')

    // Fallback: manually parse window.location.hash if react-router location.search is empty
    if (!dataStr) {
        const hash = window.location.hash // "#/fullscreen?data=..."
        const parts = hash.split('?')
        if (parts.length > 1) {
            const params = new URLSearchParams(parts[1])
            dataStr = params.get('data')
        }
    }

    if (dataStr) {
      try {
        const parsedTask = JSON.parse(decodeURIComponent(dataStr))
        setTask(parsedTask)
      } catch (e) {
        console.error('Failed to parse task data', e)
      }
    }

    // Clock
    const timer = setInterval(() => {
      setTimeStr(format(new Date(), 'HH:mm:ss'))
    }, 1000)
    setTimeStr(format(new Date(), 'HH:mm:ss'))

    return () => clearInterval(timer)
  }, [location])

  const handleClose = () => {
    window.electron.ipcRenderer.send('close-fullscreen')
  }

  if (!task) {
    return (
      <div className="h-screen w-screen bg-slate-900/95 text-white flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen bg-slate-900/95 text-white flex flex-col items-center justify-center p-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600 rounded-full blur-[150px]"></div>
      </div>

      <div className="text-center space-y-8 max-w-4xl w-full">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-orange-500/20 text-orange-500 mb-4 animate-bounce">
          <Bell className="w-12 h-12" />
        </div>
        
        <h1 className="text-8xl font-bold tracking-tighter tabular-nums font-mono">
          {timeStr}
        </h1>
        
        <div className="space-y-4">
          <div className="inline-block px-4 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-sm">
            {format(parseISO(task.startTime), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
          </div>
          <h2 className="text-4xl font-bold leading-tight">
            {task.title}
          </h2>
          {task.description && (
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-center gap-6 pt-12">
          <button 
            onClick={handleClose}
            className="group flex items-center gap-3 px-8 py-4 bg-white text-slate-900 rounded-2xl hover:bg-slate-200 transition-all font-bold text-lg"
          >
            <X className="w-6 h-6" />
            我知道了，立即开始
          </button>
          
          <button 
            onClick={handleClose}
            className="flex items-center gap-3 px-8 py-4 bg-white/10 text-white rounded-2xl hover:bg-white/20 transition-all font-semibold text-lg backdrop-blur-sm border border-white/10"
          >
            <Clock className="w-6 h-6" />
            推迟 5 分钟
          </button>
        </div>
      </div>
      
      <div className="absolute bottom-8 text-slate-500 text-sm">
        云星计划 · 专注提醒
      </div>
    </div>
  )
}

export default FullscreenReminder
