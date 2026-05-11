export interface Task {
  id: string;
  title: string;
  description: string;
  startTime: string; // ISO Date string
  endTime: string; // ISO Date string
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'cancelled';
  tags: string[];
  reminder: {
    enabled: boolean;
    timeBefore: number; // minutes
    type: 'notification' | 'fullscreen' | 'auto';
    autoAction?: {
      type: 'openApp' | 'openFile' | 'openUrl';
      target: string;
    };
  };
  recurring?: {
    enabled: boolean;
    pattern: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
    interval: number;
    endDate?: string; // ISO Date string
  };
  createdAt: string; // ISO Date string
  updatedAt: string; // ISO Date string
  proofOfCompletion?: {
    filePath: string;
    fileName: string;
    uploadedAt: string; // ISO Date string
  };
}

export interface Memo {
  id: string;
  title: string;
  content: string; // HTML format
  contentType: 'text' | 'html' | 'markdown';
  tags: string[];
  pinned: boolean;
  color?: string;
  createdAt: string; // ISO Date string
  updatedAt: string; // ISO Date string
}

export interface ReminderLog {
  id: string;
  taskId: string;
  triggeredAt: string; // ISO Date string
  acknowledgedAt?: string; // ISO Date string
  action: 'completed' | 'snoozed' | 'dismissed';
  snoozeDuration?: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  type: 'task' | 'memo' | 'all';
}
