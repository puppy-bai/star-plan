import React, { useState, useRef } from 'react'
import { X, Upload, FileText, CheckCircle2 } from 'lucide-react'
import { cn } from '../utils'

interface TaskCompletionModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (filePath: string, fileName: string) => void
  taskTitle: string
}

const TaskCompletionModal: React.FC<TaskCompletionModalProps> = ({ isOpen, onClose, onConfirm, taskTitle }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!isOpen) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      // Create a new file object that preserves the path if possible, or just use the file directly
      // React synthetic events might lose some properties, but e.target.files[0] should be fine
      setSelectedFile(e.target.files[0])
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleSubmit = async () => {
    if (!selectedFile) return
    
    // Get real file path using electron utils
    let filePath = ''
    try {
      // @ts-ignore
      filePath = window.api.webUtils.getPathForFile(selectedFile)
    } catch (e) {
      console.warn('Failed to get path via webUtils, falling back to file.path', e)
    }
    
    // Fallback: If still no path and we are in Electron renderer, try to use the File object's path property directly
    // This is often needed because webUtils might not be available in all contexts or versions
    if (!filePath || filePath === selectedFile.name) {
       // @ts-ignore
       if (selectedFile.path) {
         // @ts-ignore
         filePath = selectedFile.path
       }
    }

    // CRITICAL FIX: If we still don't have a full path (e.g. only a filename), 
    // it means the browser security is blocking us. 
    // In this case, we can try to use the file name as a last resort IF it happens to be in the project root (unlikely for users)
    // BUT, showing an alert is better than failing silently or with a weird error.
    
    // However, since we are in Electron, 'path' SHOULD be present on the File object.
    // Let's debug by alerting what we found if it looks like just a filename
    if (!filePath || filePath === selectedFile.name) {
       // Check if we are in dev mode or prod
       console.error('File object:', selectedFile)
       alert(`无法获取文件的完整路径。
       文件名: ${selectedFile.name}
       检测到的路径: ${filePath}
       
       请尝试：
       1. 将文件拖拽到此窗口
       2. 或确保文件不在受保护的系统目录下`)
       return
    }

    onConfirm(filePath, selectedFile.name)
    setSelectedFile(null)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-lg text-slate-800">完成任务</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <p className="text-sm text-slate-500 mb-1">正在完成任务</p>
            <p className="font-semibold text-slate-800 text-lg line-clamp-2">{taskTitle}</p>
          </div>

          <div 
            className={cn(
              "border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors cursor-pointer",
              selectedFile ? "border-green-300 bg-green-50/30" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
            />
            
            {selectedFile ? (
              <>
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
                  <FileText className="w-6 h-6" />
                </div>
                <p className="font-medium text-slate-800 break-all line-clamp-1 px-4">{selectedFile.name}</p>
                <p className="text-xs text-slate-500 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                <p className="text-xs text-green-600 mt-2 font-medium">点击更换文件</p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="font-medium text-slate-700">点击或拖拽上传证明文件</p>
                <p className="text-xs text-slate-400 mt-1">支持文档、图片等格式</p>
              </>
            )}
          </div>

          <div className="bg-yellow-50 p-3 rounded-lg flex gap-2 items-start text-xs text-yellow-700 border border-yellow-100">
            <div className="mt-0.5"><CheckCircle2 className="w-3 h-3" /></div>
            <p>根据您的设置，此任务必须上传证明文件才能标记为完成。</p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!selectedFile}
            className={cn(
              "w-full py-2.5 rounded-lg font-medium transition-all shadow-sm flex items-center justify-center gap-2",
              selectedFile 
                ? "bg-blue-600 hover:bg-blue-700 text-white" 
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            )}
          >
            <CheckCircle2 className="w-4 h-4" />
            确认完成任务
          </button>
        </div>
      </div>
    </div>
  )
}

export default TaskCompletionModal
