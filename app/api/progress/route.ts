import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      // إرسال رسالة ترحيبية
      controller.enqueue(encoder.encode(`data: {"type":"connected"}\n\n`));

      // يمكن هنا استخدام EventEmitter أو معادل لتوزيع التقدم على العملاء المتصلين
      // للم_now، نترك الاتصال مفتوحاً لمدة طويلة
      const interval = setInterval(() => {
        controller.enqueue(encoder.encode(`data: {"type":"heartbeat"}\n\n`));
      }, 30000);

      req.signal.addEventListener("abort", () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}