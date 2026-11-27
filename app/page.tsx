"use client";

import { useState } from "react";
import { DownloadItem, DownloadFormat, DownloadQuality } from "@/types";
import { useDownload } from "@/hooks/use-download";
import { UrlInput } from "@/components/url-input";
import { DownloadItemComponent } from "@/components/download-item";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Download,
  Globe,
  Trash2,
  Film,
  Music,
  ArrowRight,
  CheckCircle,
  Rocket,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_URLS = 10;

export default function HomePage() {
  const {
    items,
    isProcessing,
    addItem,
    removeItem,
    clearCompleted,
    startDownload,
  } = useDownload();

  const [urls, setUrls] = useState<string[]>([]);
  const [format, setFormat] = useState<DownloadFormat>("mp4");
  const [quality, setQuality] = useState<DownloadQuality>("1080");
  const [trims, setTrims] = useState<Record<string, { start: string; end: string }>>({});

  const handleAddUrl = (url: string) => {
    addItem({
      url,
      title: "جاري جلب المعلومات...",
      format,
      quality,
    });
    setUrls((prev) => [...prev, url]);
  };

  const handleRemoveUrl = (index: number) => {
    setUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleTrimChange = (id: string, trim: { start: string; end: string }) => {
    setTrims((prev) => ({ ...prev, [id]: trim }));
  };

  const handleRetry = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (item) {
      const trims: Record<string, { start: string; end: string }> = {};
      if (item.trim) {
        trims[item.url] = item.trim;
      }
      startDownload([item.url], item.format, item.quality, trims);
    }
  };

  const handleDownloadFile = (url: string) => {
    window.open(url, "_blank");
  };

  const handleStartDownload = async () => {
    if (urls.length === 0) return;
    await startDownload(urls, format, quality, trims);
  };

  const completedItems = items.filter((i) => i.status === "completed");
  const pendingItems = items.filter((i) => i.status !== "completed");

  const qualities: DownloadQuality[] = ["144", "240", "360", "480", "720", "1080", "1440", "2160", "best"];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl">
                س
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">سبق داونلوادر</h1>
                <p className="text-sm text-muted-foreground">
                  تحميل فيديوهات وصوتيات من جميع المنصات مجاناً وسريعاً
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Badge variant="secondary">
                <Globe className="w-4 h-4 mr-1" />
                موقع عام مجاني للجميع
              </Badge>
              <Badge variant="default">
                <Rocket className="w-4 h-4 mr-1" />
                سرعة فائقة
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  إدخال الروابط
                </CardTitle>
                <CardDescription>
                  أضف روابط الفيديوهات التي تريد تحميلها. يمكنك إضافة حتى {MAX_URLS} روابط في مرة واحدة.
                </CardDescription>
              </CardHeader>
              <CardContent className="py-0">
                <UrlInput
                  urls={urls}
                  setUrls={setUrls}
                  maxUrls={MAX_URLS}
                  onAddUrl={handleAddUrl}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>إعدادات التحميل</CardTitle>
              </CardHeader>
              <CardContent className="py-0 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">النوع</label>
                  <div className="flex gap-2">
                    <Button
                      variant={format === "mp4" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormat("mp4")}
                      className="flex-1"
                    >
                      <Film className="w-4 h-4 mr-2" />
                      فيديو
                    </Button>
                    <Button
                      variant={format === "mp3" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormat("mp3")}
                      className="flex-1"
                    >
                      <Music className="w-4 h-4 mr-2" />
                      صوت فقط
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">الجودة</label>
                  <div className="flex flex-wrap gap-2">
                    {qualities.map((q) => (
                      <Button
                        key={q}
                        variant={quality === q ? "default" : "outline"}
                        size="sm"
                        onClick={() => setQuality(q)}
                      >
                        {q === "best" ? "أعلى جودة" : q + "p"}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    onClick={handleStartDownload}
                    disabled={urls.length === 0 || isProcessing}
                    className="w-full py-3"
                  >
                    <ArrowRight className="w-4 h-4 mr-2" />
                    بدء التحميل
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">قائمة التحميلات</h2>
              {completedItems.length > 0 && (
                <Button variant="outline" size="sm" onClick={clearCompleted}>
                  <Trash2 className="w-3 h-3 mr-1" />
                  مسح المكتمل
                </Button>
              )}
            </div>

            {items.length === 0 ? (
              <Card className="flex flex-col items-center justify-center py-12">
                <CardContent>
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Download className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium">لا توجد تحميلات بعد</h3>
                  <p className="text-muted-foreground text-sm">
                    أضف روابط الفيديوهات وابدأ التحميل
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {items.map((item) => (
                  <DownloadItemComponent
                    key={item.id}
                    item={item}
                    onRemove={removeItem}
                    onRetry={handleRetry}
                    onTrimChange={handleTrimChange}
                    onDownload={handleDownloadFile}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-muted-foreground">
            <p> سبق داونلوادر - موقع عام مجاني للجميع</p>
            <p> يدعم يوتيوب، تيك توك، فيسبوك، إنستغرام، تويتر والمزيد</p>
          </div>
        </div>
      </footer>
    </div>
  );
}