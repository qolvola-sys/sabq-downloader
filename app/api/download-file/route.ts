import { NextResponse } from "next/server";
import path from "path";
import os from "os";
import fs from "fs";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const filePath = searchParams.get("path");

    if (!filePath) {
      return NextResponse.json({ error: "مسار الملف مطلوب" }, { status: 400 });
    }

    const absolutePath = path.resolve(filePath);

    if (!fs.existsSync(absolutePath)) {
      return NextResponse.json({ error: "الملف غير موجود" }, { status: 404 });
    }

    const stat = fs.statSync(absolutePath);
    const fileStream = fs.createReadStream(absolutePath);
    const ext = path.extname(absolutePath).toLowerCase();

    const contentTypeMap: Record<string, string> = {
      ".mp4": "video/mp4",
      ".mp3": "audio/mpeg",
      ".webm": "video/webm",
    };

    return new NextResponse(fileStream as any, {
      headers: {
        "Content-Type": contentTypeMap[ext] || "application/octet-stream",
        "Content-Length": stat.size.toString(),
        "Content-Disposition": `attachment; filename="${path.basename(absolutePath)}"`,
        "Accept-Ranges": "bytes",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "فشل في تحميل الملف" }, { status: 500 });
  }
}