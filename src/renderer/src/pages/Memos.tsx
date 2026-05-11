import React, { useState, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { Plus, Search, Tag, Trash2, Pin, FileCode } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { cn } from '../utils'
import { Memo } from '../types'

const Memos: React.FC = () => {
  const { memos, fetchData, addMemo, updateMemo, deleteMemo } = useStore()
  const [selectedMemoId, setSelectedMemoId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Editor State
  const [editorContent, setEditorContent] = useState('')
  const [editorTitle, setEditorTitle] = useState('')
  
  useEffect(() => {
    fetchData()
  }, [])

  // Update editor when selection changes
  useEffect(() => {
    if (selectedMemoId) {
      const memo = memos.find(m => m.id === selectedMemoId)
      if (memo) {
        setEditorTitle(memo.title)
        setEditorContent(memo.content)
      }
    } else {
      setEditorTitle('')
      setEditorContent('')
    }
  }, [selectedMemoId, memos])

  const filteredMemos = memos
    .filter(memo => 
      memo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memo.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      return parseISO(b.updatedAt).getTime() - parseISO(a.updatedAt).getTime()
    })

  const handleCreateMemo = async () => {
    const newMemoData = {
      title: '无标题备忘录',
      content: '',
      contentType: 'html' as const,
      tags: [],
      pinned: false
    }
    await addMemo(newMemoData)
    // The store updates, and since we reload data or update state, we should find the new memo
    // But addMemo in useStore pushes to list. We need to find the latest one.
    // For simplicity, let's just select the first one after a small delay or refactor store to return id
    // Assuming the store update triggers a re-render, we can select the latest one if we sort by date.
    // Actually, let's just wait for the user to click it or find it.
    // Better UX: Auto-select the new memo. 
    // Since addMemo doesn't return the ID in my current implementation (void), I'll just refresh list.
    // For now, let user click.
  }

  const handleSave = async () => {
    if (!selectedMemoId) return
    await updateMemo(selectedMemoId, {
      title: editorTitle,
      content: editorContent
    })
  }
  
  // Auto-save debounced
  useEffect(() => {
    const timer = setTimeout(() => {
      if (selectedMemoId) {
        const currentMemo = memos.find(m => m.id === selectedMemoId)
        if (currentMemo && (currentMemo.title !== editorTitle || currentMemo.content !== editorContent)) {
          handleSave()
        }
      }
    }, 1000)
    return () => clearTimeout(timer)
  }, [editorTitle, editorContent, selectedMemoId])

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (confirm('确定要删除这条备忘录吗？')) {
      await deleteMemo(id)
      if (selectedMemoId === id) setSelectedMemoId(null)
    }
  }

  const togglePin = async (e: React.MouseEvent, memo: Memo) => {
    e.stopPropagation()
    await updateMemo(memo.id, { pinned: !memo.pinned })
  }

  return (
    <div className="flex h-[calc(100vh-theme(spacing.24))] gap-6">
      {/* Sidebar List */}
      <div className="w-80 flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-slate-800">所有备忘录</h2>
            <button 
              onClick={handleCreateMemo}
              className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="搜索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-blue-500 rounded-lg text-sm transition-all outline-none"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredMemos.map(memo => (
            <div 
              key={memo.id}
              onClick={() => setSelectedMemoId(memo.id)}
              className={cn(
                "p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors group",
                selectedMemoId === memo.id && "bg-blue-50 hover:bg-blue-50 border-blue-100"
              )}
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className={cn(
                  "font-medium truncate pr-2",
                  selectedMemoId === memo.id ? "text-blue-900" : "text-slate-700"
                )}>
                  {memo.title || '无标题'}
                </h3>
                {memo.pinned && <Pin className="w-3 h-3 text-orange-500 shrink-0 mt-1" fill="currentColor" />}
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 mb-2 h-8">
                {memo.content.replace(/<[^>]+>/g, '') || '无内容...'}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  {format(parseISO(memo.updatedAt), 'MM-dd HH:mm')}
                </span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => togglePin(e, memo)}
                    className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-orange-500"
                  >
                    <Pin className="w-3 h-3" />
                  </button>
                  <button 
                    onClick={(e) => handleDelete(e, memo.id)}
                    className="p-1 hover:bg-red-100 rounded text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredMemos.length === 0 && (
            <div className="p-8 text-center text-slate-400 text-sm">
              没有找到备忘录
            </div>
          )}
        </div>
      </div>

      {/* Main Editor */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
        {selectedMemoId ? (
          <>
            <div className="p-6 border-b border-slate-100">
              <input
                type="text"
                value={editorTitle}
                onChange={(e) => setEditorTitle(e.target.value)}
                placeholder="在此输入标题..."
                className="w-full text-2xl font-bold text-slate-800 placeholder:text-slate-300 outline-none"
              />
              <div className="flex items-center gap-4 mt-4 text-sm text-slate-500">
                <div className="flex items-center gap-1">
                  <Tag className="w-4 h-4" />
                  <span>添加标签...</span>
                </div>
                <span>上次修改: {format(new Date(), 'HH:mm')}</span>
              </div>
            </div>
            <div className="flex-1 overflow-hidden flex flex-col">
              <ReactQuill 
                theme="snow"
                value={editorContent}
                onChange={setEditorContent}
                className="h-full flex flex-col"
                modules={{
                  toolbar: [
                    [{ 'header': [1, 2, false] }],
                    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                    [{'list': 'ordered'}, {'list': 'bullet'}, {'indent': '-1'}, {'indent': '+1'}],
                    ['link', 'image'],
                    ['clean']
                  ],
                }}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <FileCode className="w-10 h-10" />
            </div>
            <p className="text-lg font-medium text-slate-400">选择或创建一个备忘录</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Memos
