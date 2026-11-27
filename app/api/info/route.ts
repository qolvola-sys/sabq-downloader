import { NextResponse } from "next/server";
import { getVideoInfo } from "@/lib/yt-dlp";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "الرابط مطلوب" }, { status: 400 });
    }

    const info = await getVideoInfo(url);

    return NextResponse.json({
      success: true,
      data: {
        id: info.id,
        title: info.title,
        duration: info.duration,
        thumbnail: info.thumbnail,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "فشل في جلب معلومات الفيديو" },
      { status: 500 }
    );
  }
}