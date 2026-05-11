import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      db: {
        get: <T>(key: string) => Promise<T>
        set: (key: string, value: any) => Promise<void>
        delete: (key: string) => Promise<void>
        has: (key: string) => Promise<boolean>
      }
      openPath: (path: string) => Promise<{ success: boolean; error?: any }>
      saveProof: (sourcePath: string) => Promise<{ success: boolean; path?: string; fileName?: string; error?: any }>
      webUtils: {
        getPathForFile: (file: File) => string
      }
    }
  }
}
