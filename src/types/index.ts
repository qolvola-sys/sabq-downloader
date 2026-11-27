export type DownloadFormat = "mp4" | "mp3";

export type DownloadQuality =
  | "144"
  | "240"
  | "360"
  | "480"
  | "720"
  | "1080"
  | "1440"
  | "2160"
  | "best";

export interface TrimRange {
  start: string; // HH:MM:SS أو SS
  end: string;   // HH:MM:SS أو SS
}

export interface DownloadItem {
  id: string;
  url: string;
  title: string;
  thumbnail?: string;
  duration?: string;
  format: DownloadFormat;
  quality: DownloadQuality;
  trim?: TrimRange;
  status: "pending" | "downloading" | "completed" | "error" | "cancelled";
  progress: number; // 0-100
  speed?: string;
  eta?: string;
  fileSize?: string;
  downloadUrl?: string;
  error?: string;
  createdAt: Date;
}

export interface DownloadJob {
  id: string;
  items: DownloadItem[];
  status: "pending" | "processing" | "completed" | "error";
  createdAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}