import { NextResponse } from "next/server";
import { spawn, ChildProcess } from "child_process";
import path from "path";
import os from "os";
import fs from "fs";
import { downloadVideo } from "@/lib/yt-dlp";

const DOWNLOAD_DIR = path.join(os.tmpdir(), "sabq-downloads");
const activeProcesses = new Map<string, ChildProcess>();

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { urls, format, quality, trims } = await req.json();

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json({ error: "لا توجد روابط للتحميل" }, { status: 400 });
    }

    if (urls.length > 10) {
      return NextResponse.json({ error: "الحد الأقصى 10 روابط في مرة واحدة" }, { status: 400 });
    }

    // بدء التحميل لكل رابط
    for (const url of urls) {
      const itemId = Math.random().toString(36).substr(2, 9);
      const trim = trims?.[url];

      // إرسال طلب تحميل في الخلفية
      downloadVideo(url, {
        format,
        quality,
        trim,
        itemId,
        onProgress: (data) => {
          // يمكن إرسال التقدم عبر SSE أو WebSocket
          console.log(`Progress for ${itemId}: ${data.percentage}%`);
        },
        onComplete: (data) => {
          console.log(`Completed for ${itemId}: ${data.filePath}`);
        },
        onError: (data) => {
          console.error(`Error for ${itemId}: ${data.error}`);
        },
      }).catch((err) => {
        console.error(`Download failed for ${itemId}:`, err);
      });
    }

    return NextResponse.json({ success: true, message: "بدء التحميل" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "فشل في بدء التحميل" }, { status: 500 });
  }
}