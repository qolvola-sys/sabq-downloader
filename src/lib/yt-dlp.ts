import { exec, spawn, type ChildProcess } from "child_process";
import { promisify } from "util";
import path from "path";
import os from "os";
import fs from "fs";

const execAsync = promisify(exec);

const DOWNLOAD_DIR = path.join(os.tmpdir(), "sabq-downloads");

if (!fs.existsSync(DOWNLOAD_DIR)) {
  fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

export interface VideoInfo {
  id: string;
  title: string;
  duration: number;
  thumbnail?: string;
  formats?: any[];
}

export interface ProgressData {
  type: "progress";
  percentage: number;
  speed: string;
  eta: string;
  downloadedBytes: number;
  totalBytes: number;
  itemId: string;
}

export interface CompleteData {
  type: "complete";
  itemId: string;
  filePath: string;
  fileSize: number;
}

export interface ErrorData {
  type: "error";
  itemId: string;
  error: string;
}

export async function getVideoInfo(url: string): Promise<VideoInfo> {
  const { stdout } = await execAsync(
    `yt-dlp --dump-json --no-playlist --no-warnings "${url}"`,
    { maxBuffer: 10 * 1024 * 1024 }
  );
  const data = JSON.parse(stdout);
  return {
    id: data.id,
    title: data.title,
    duration: data.duration || 0,
    thumbnail: data.thumbnail,
    formats: data.formats,
  };
}

export async function downloadVideo(
  url: string,
  options: {
    format: "mp4" | "mp3";
    quality: string;
    trim?: { start: string; end: string };
    itemId: string;
    onProgress?: (data: ProgressData) => void;
    onComplete?: (data: CompleteData) => void;
    onError?: (data: ErrorData) => void;
  }
): Promise<string> {
  const { format, quality, trim, itemId, onProgress, onComplete, onError } = options;

  const outputFile = path.join(DOWNLOAD_DIR, `${itemId}.${format === "mp3" ? "mp3" : "mp4"}`);
  const tempFile = path.join(DOWNLOAD_DIR, `${itemId}-temp.%(ext)s`);

  try {
    let ytdlpArgs: string[] = [];

    if (format === "mp3") {
      ytdlpArgs = [
        "-x",
        "--audio-format", "mp3",
        "--audio-quality", "0",
        "-o", tempFile,
        "--no-playlist",
        "--no-warnings",
      ];
    } else {
      const qualityMap: Record<string, string> = {
        "144": "144",
        "240": "240",
        "360": "360",
        "480": "480",
        "720": "720",
        "1080": "1080",
        "1440": "1440",
        "2160": "2160",
        best: "best",
      };
      const q = qualityMap[quality] || "1080";
      ytdlpArgs = [
        "-f", `bestvideo[height<=${q}]+bestaudio/best[height<=${q}]`,
        "--merge-output-format", "mp4",
        "-o", tempFile,
        "--no-playlist",
        "--no-warnings",
      ];
    }

    ytdlpArgs.push(url);

    const ytProcess = spawn("yt-dlp", ytdlpArgs, {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let downloadedBytes = 0;
    let totalBytes = 0;

    ytProcess.stdout.on("data", (data: Buffer) => {
      const text = data.toString();
      const progressMatch = text.match(/\[download\]\s+(\d+\.\d+)%.*?([\d.]+(?:KiB|MiB|GiB)?\/s).*?ETA\s+([\d:]+)/);
      if (progressMatch && onProgress) {
        const percentage = parseFloat(progressMatch[1]);
        const speed = progressMatch[2];
        const eta = progressMatch[3];
        onProgress({ type: "progress", percentage, speed, eta, downloadedBytes, totalBytes, itemId });
      }
    });

    ytProcess.stderr.on("data", (data: Buffer) => {
      const text = data.toString();
      const progressMatch = text.match(/\[download\]\s+(\d+\.\d+)%/);
      if (progressMatch && onProgress) {
        onProgress({ type: "progress", percentage: parseFloat(progressMatch[1]), speed: "", eta: "", downloadedBytes, totalBytes, itemId });
      }
    });

    await new Promise<void>((resolve, reject) => {
      ytProcess.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`yt-dlp exited with code ${code}`));
      });
      ytProcess.on("error", reject);
    });

    let finalFile = outputFile;
    if (trim && format === "mp4") {
      const trimmedFile = path.join(DOWNLOAD_DIR, `${itemId}-trimmed.mp4`);
      await trimVideo(tempFile.replace("%(ext)s", "mp4"), trimmedFile, trim.start, trim.end);
      finalFile = trimmedFile;
    } else if (format === "mp3") {
      const mp3File = tempFile.replace("%(ext)s", "mp3");
      if (fs.existsSync(mp3File)) {
        fs.renameSync(mp3File, outputFile);
        finalFile = outputFile;
      }
    } else {
      const mp4File = tempFile.replace("%(ext)s", "mp4");
      if (fs.existsSync(mp4File)) {
        fs.renameSync(mp4File, outputFile);
        finalFile = outputFile;
      }
    }

    if (onComplete && fs.existsSync(finalFile)) {
      const stat = fs.statSync(finalFile);
      onComplete({ type: "complete", itemId, filePath: finalFile, fileSize: stat.size });
    }

    return finalFile;
  } catch (err: any) {
    if (onError) {
      onError({ type: "error", itemId, error: err.message });
    }
    throw err;
  }
}

export async function trimVideo(
  input: string,
  output: string,
  start: string,
  end: string
): Promise<void> {
  const startSeconds = parseDuration(start);
  const endSeconds = parseDuration(end);
  const duration = endSeconds - startSeconds;

  await execAsync(
    `ffmpeg -i "${input}" -ss ${startSeconds} -t ${duration} -c copy -avoid_negative_ts make_zero -fflags +genpts "${output}" -y`,
    { maxBuffer: 10 * 1024 * 1024 }
  );
}

export function parseDuration(str: string): number {
  const parts = str.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

export function cleanupFile(filePath: string): void {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // تجاهل أخطاء الحذف
  }
}