import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  db: {
    get: (key: string) => ipcRenderer.invoke('db:get', key),
    set: (key: string, value: any) => ipcRenderer.invoke('db:set', key, value),
    delete: (key: string) => ipcRenderer.invoke('db:delete', key),
    has: (key: string) => ipcRenderer.invoke('db:has', key)
  },
  openPath: (path: string) => ipcRenderer.invoke('open-path', path),
  saveProof: (sourcePath: string) => ipcRenderer.invoke('save-proof', sourcePath),
  // Expose webUtils to renderer
  webUtils: {
    getPathForFile: (file: File) => {
      // @ts-ignore
      return electronAPI.webUtils?.getPathForFile ? electronAPI.webUtils.getPathForFile(file) : file.path
    }
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
