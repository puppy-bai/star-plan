import { app, shell, BrowserWindow, ipcMain, screen, Notification } from 'electron'
import { join } from 'path'
import * as path from 'path'
import * as fs from 'fs'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import Store from 'electron-store'

// Initialize Store
const store = new Store()

let mainWindow: BrowserWindow | null = null
let fullscreenWindow: BrowserWindow | null = null

function createWindow(): void {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function createFullscreenWindow(taskData: any): void {
  if (fullscreenWindow) {
    fullscreenWindow.focus()
    return
  }

  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  fullscreenWindow = new BrowserWindow({
    width,
    height,
    fullscreen: true,
    alwaysOnTop: true,
    frame: false,
    transparent: true,
    skipTaskbar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  // Pass task data via query params
  const query = encodeURIComponent(JSON.stringify(taskData))
  
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    fullscreenWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/#/fullscreen?data=${query}`)
  } else {
    // In production, loadFile with hash is tricky.
    // We should load the file, and then execute JavaScript to navigate or set hash
    fullscreenWindow.loadFile(join(__dirname, '../renderer/index.html'), { hash: `fullscreen?data=${query}` })
  }

  fullscreenWindow.on('closed', () => {
    fullscreenWindow = null
  })
}

// Reminder Check Logic
setInterval(() => {
  const tasks = (store.get('tasks') as any[]) || []
  const now = new Date()
  const currentTime = now.getTime()

  tasks.forEach((task) => {
    if (task.status === 'completed' || !task.reminder.enabled) return

    const startTime = new Date(task.startTime).getTime()
    const timeBefore = task.reminder.timeBefore * 60 * 1000
    const triggerTime = startTime - timeBefore
    
    // Check if it's time to trigger (within last 60 seconds to avoid double trigger)
    // In a real app, we should mark this specific reminder instance as triggered
    // For now, let's just check if it's within a small window
    const diff = Math.abs(currentTime - triggerTime)
    
    if (diff < 30000) { // 30 seconds window
      // Check if already triggered recently (simple debounce)
      const lastTriggered = store.get(`lastTriggered_${task.id}`) as number
      if (lastTriggered && Math.abs(currentTime - lastTriggered) < 60000) {
        return
      }

      store.set(`lastTriggered_${task.id}`, currentTime)
      
      // Execute Reminder Action
      if (task.reminder.type === 'fullscreen') {
        createFullscreenWindow(task)
      } else if (task.reminder.type === 'notification') {
        new Notification({
          title: '任务提醒',
          body: `即将开始：${task.title}`,
          icon: icon
        }).show()
      } else if (task.reminder.type === 'auto') {
        // Auto open app/file
        if (task.reminder.autoAction?.target) {
           shell.openPath(task.reminder.autoAction.target).catch(err => {
             console.error('Failed to open path:', err)
           })
        }
      }
    }
  })
}, 30000) // Check every 30 seconds


// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.memoplanner.app')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC handlers for Store
  ipcMain.handle('db:get', (_, key) => {
    return store.get(key)
  })

  ipcMain.handle('db:set', (_, key, value) => {
    store.set(key, value)
  })

  ipcMain.handle('db:delete', (_, key) => {
    store.delete(key as any)
  })

  ipcMain.handle('db:has', (_, key) => {
    return store.has(key)
  })

  // Open file path
  ipcMain.handle('open-path', async (_, path) => {
    try {
      await shell.openPath(path)
      return { success: true }
    } catch (error) {
      console.error('Failed to open path:', error)
      return { success: false, error }
    }
  })

  // Save proof file
  ipcMain.handle('save-proof', async (_, sourcePath: string) => {
    console.log('--- save-proof called ---')
    console.log('Original sourcePath:', sourcePath)
    
    try {
      const userDataPath = app.getPath('userData')
      const proofsDir = path.join(userDataPath, 'proofs')
      console.log('Proofs Dir:', proofsDir)
      
      if (!fs.existsSync(proofsDir)) {
        console.log('Creating proofs dir...')
        fs.mkdirSync(proofsDir, { recursive: true })
      }

      // Try raw path first, then decoded
      let validSourcePath = sourcePath
      
      // If the raw path doesn't exist, try decoding
      if (!fs.existsSync(validSourcePath)) {
        console.log('Raw path not found, trying decode...')
        const decoded = decodeURIComponent(sourcePath)
        if (fs.existsSync(decoded)) {
           validSourcePath = decoded
           console.log('Decoded path found:', validSourcePath)
        } else {
           // Try normalizing
           const normalized = path.normalize(decoded)
           if (fs.existsSync(normalized)) {
              validSourcePath = normalized
              console.log('Normalized path found:', validSourcePath)
           } else {
              console.error('Source file not found even after decoding/normalizing')
              return { success: false, error: `源文件不存在: ${sourcePath}` }
           }
        }
      } else {
         console.log('Raw path found:', validSourcePath)
      }

      const ext = path.extname(validSourcePath)
      const baseName = path.basename(validSourcePath, ext)
      const now = new Date()
      const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
      
      const newFileName = `${timestamp}_${baseName}${ext}`
      const destPath = path.join(proofsDir, newFileName)
      console.log('Dest Path:', destPath)

      // Copy file
      fs.copyFileSync(validSourcePath, destPath)
      console.log('Copy success!')
      
      return { success: true, path: destPath, fileName: newFileName }
    } catch (error: any) {
      console.error('Save proof failed with error:', error)
      return { success: false, error: error.message || String(error) }
    }
  })

  // IPC handler to close fullscreen window
  ipcMain.on('close-fullscreen', () => {
    if (fullscreenWindow) {
      fullscreenWindow.close()
    }
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
