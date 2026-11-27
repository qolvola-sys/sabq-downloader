"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { DownloadItem, DownloadFormat, DownloadQuality, TrimRange } from "@/types";

export function useDownload() {
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const addItem = useCallback((item: Omit<DownloadItem, "id" | "status" | "progress" | "createdAt">) => {
    const newItem: DownloadItem = {
      ...item,
      id: crypto.randomUUID(),
      status: "pending",
      progress: 0,
      createdAt: new Date(),
    };
    setItems((prev) => [newItem, ...prev]);
    return newItem.id;
  }, []);

  const updateItem = useCallback((id: string, updates: Partial<DownloadItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setItems((prev) => prev.filter((item) => item.status !== "completed"));
  }, []);

  const startDownload = useCallback(async (
    urls: string[],
    format: DownloadFormat,
    quality: DownloadQuality,
    trims?: Record<string, TrimRange>
  ) => {
    setIsProcessing(true);
    const newItems: DownloadItem[] = urls.map((url) => ({
      id: crypto.randomUUID(),
      url,
      title: "جاري التحميل...",
      format,
      quality,
      trim: trims?.[url],
      status: "pending",
      progress: 0,
      createdAt: new Date(),
    }));

    setItems((prev) => [...newItems, ...prev]);

    // الاتصال بخادم التقدم اللحظي
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSource = new EventSource(`/api/progress`);
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.itemId) {
          updateItem(data.itemId, {
            status: data.status,
            progress: data.progress ?? 0,
            speed: data.speed,
            eta: data.eta,
            title: data.title || undefined,
            thumbnail: data.thumbnail || undefined,
            duration: data.duration || undefined,
            downloadUrl: data.downloadUrl || undefined,
            error: data.error || undefined,
          });
        }
        if (data.allDone) {
          setIsProcessing(false);
          eventSource.close();
        }
      } catch {
        // تجاهل أخطاء تحليل البيانات
      }
    };

    eventSource.onerror = () => {
      setIsProcessing(false);
      eventSource.close();
    };

    // إرسال طلب التحميل للخادم
    try {
      const response = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls, format, quality, trims }),
      });

      if (!response.ok) {
        throw new Error("فشل في بدء التحميل");
      }
    } catch (err: any) {
      setIsProcessing(false);
      eventSource.close();
      throw err;
    }
  }, [updateItem]);

  return {
    items,
    isProcessing,
    addItem,
    updateItem,
    removeItem,
    clearCompleted,
    startDownload,
  };
}