import React, { useState, useRef } from 'react'
import { Bell, Database, Monitor, Sun, Moon, Upload, Download, Trash2 } from 'lucide-react'
import { useStore } from '../store/useStore'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { cn } from '../utils'


const Settings: React.FC = () => {
  const { tasks, memos, reminderLogs, fetchData } = useStore()
  const [darkMode, setDarkMode] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Ensure data is loaded when Settings component mounts
  React.useEffect(() => {
    fetchData()
  }, [])

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    // In a real app, this would toggle a class on the document body or html tag
    // and persist to local storage
    if (!darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  // Export Data to Excel
  const handleExport = () => {
    if (tasks.length === 0 && memos.length === 0 && reminderLogs.length === 0) {
      alert('没有数据可导出。请先创建一些任务或备忘录。')
      return
    }

    const wb = XLSX.utils.book_new()
    
    // Tasks Sheet
    const tasksData = tasks.map(t => ({
      '任务ID': t.id,
      '标题': t.title,
      '描述': t.description,
      '开始时间': t.startTime,
      '结束时间': t.endTime,
      '优先级': t.priority === 'high' ? '高' : t.priority === 'medium' ? '中' : '低',
      '状态': t.status === 'completed' ? '已完成' : t.status === 'pending' ? '进行中' : '已取消',
      '标签': t.tags.join(', '),
      '开启提醒': t.reminder.enabled ? '是' : '否',
      '提醒方式': t.reminder.type === 'fullscreen' ? '全屏弹窗' : t.reminder.type === 'notification' ? '系统通知' : '自动操作'
    }))
    const wsTasks = XLSX.utils.json_to_sheet(tasksData)
    XLSX.utils.book_append_sheet(wb, wsTasks, "任务列表")

    // Memos Sheet
    const memosData = memos.map(m => ({
      '备忘录ID': m.id,
      '标题': m.title,
      '内容(纯文本)': m.content.replace(/<[^>]+>/g, ''), // Strip HTML
      '是否置顶': m.pinned ? '是' : '否',
      '更新时间': m.updatedAt
    }))
    const wsMemos = XLSX.utils.json_to_sheet(memosData)
    XLSX.utils.book_append_sheet(wb, wsMemos, "备忘录")

    // Reminder Logs Sheet
    const logsData = reminderLogs.map(l => ({
      '记录ID': l.id,
      '关联任务ID': l.taskId,
      '触发时间': l.triggeredAt,
      '操作记录': l.action === 'completed' ? '完成' : l.action === 'snoozed' ? '推迟' : '忽略'
    }))
    const wsLogs = XLSX.utils.json_to_sheet(logsData)
    XLSX.utils.book_append_sheet(wb, wsLogs, "提醒历史")

    // Generate Excel File
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([wbout], { type: 'application/octet-stream' })
    saveAs(blob, `MemoPlanner_Backup_${new Date().toISOString().slice(0,10)}.xlsx`)
  }

  // Import Data
  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (evt) => {
      const bstr = evt.target?.result
      const wb = XLSX.read(bstr, { type: 'binary' })
      
      // Parse Tasks
      const wsTasks = wb.Sheets["Tasks"]
      if (wsTasks) {
        const data = XLSX.utils.sheet_to_json(wsTasks) as any[]
        // Transform back to Task objects and save
        // Note: This is a simplified import. In a real app, you'd validate data structure.
        console.log('Imported Tasks:', data)
        
        // For demonstration, let's just alert the count
        alert(`成功解析 ${data.length} 条任务数据。导入逻辑需要根据具体数据结构映射进行完善。`)
        
        // Example of how we might map it back (simplified):
        /*
        const newTasks: Task[] = data.map(row => ({
          id: row.ID || uuidv4(),
          title: row.Title,
          description: row.Description,
          startTime: row.StartTime,
          endTime: row.EndTime,
          priority: row.Priority,
          status: row.Status,
          tags: row.Tags ? row.Tags.split(', ') : [],
          reminder: {
            enabled: row.ReminderEnabled,
            timeBefore: 15,
            type: row.ReminderType || 'notification'
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }))
        // await saveTasks(newTasks)
        */
      } else {
        alert('未在文件中找到 "Tasks" 工作表')
      }
    }
    reader.readAsBinaryString(file)
    
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleClearData = async () => {
    if (confirm('确定要清除所有数据吗？此操作不可恢复！')) {
       // In a real app, call store.clearAll()
       // For now, we simulate
       alert('数据清除功能需在 Store 中实现 clearAll 方法。')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">设置</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 divide-y divide-slate-100">
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Monitor className="w-5 h-5 text-blue-600" />
            界面设置
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-700 flex items-center gap-2">
                {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                深色模式
              </p>
              <p className="text-sm text-slate-500">切换应用的主题颜色</p>
            </div>
            <button 
              onClick={toggleDarkMode}
              className={cn(
                "w-12 h-6 rounded-full relative transition-colors",
                darkMode ? "bg-blue-600" : "bg-slate-200"
              )}
            >
              <span className={cn(
                "absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform",
                darkMode ? "left-7" : "left-1"
              )}></span>
            </button>
          </div>
        </div>

        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-orange-500" />
            通知设置
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-700">启用系统通知</p>
                <p className="text-sm text-slate-500">允许应用发送桌面通知</p>
              </div>
              <button className="w-12 h-6 bg-blue-600 rounded-full relative transition-colors">
                <span className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform"></span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-green-600" />
            数据管理
          </h2>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              导出 Excel 备份
            </button>
            
            <button 
              onClick={handleImportClick}
              className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Upload className="w-4 h-4" />
              导入数据
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".xlsx, .xls" 
              className="hidden" 
            />

            <button 
              onClick={handleClearData}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-transparent ml-auto"
            >
              <Trash2 className="w-4 h-4" />
              清除所有数据
            </button>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            * 导出功能将生成包含任务、备忘录和提醒记录的完整 Excel 文件 (.xlsx)。<br/>
            * 导入功能支持读取符合特定格式的 Excel 文件以恢复数据。
          </p>
        </div>
      </div>
    </div>
  )
}

export default Settings
