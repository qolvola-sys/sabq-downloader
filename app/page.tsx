"use client";

import { useState } from "react";
import { DownloadItem, DownloadFormat, DownloadQuality } from "@/types";
import { useDownload } from "@/hooks/use-download";
import { UrlInput } from "@/components/url-input";
import { DownloadItemComponent } from "@/components/download-item";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Download, Globe, Trash2, Film, Music, ArrowRight, CheckCircle, Rocket } from "lucide-react";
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
      {/* Hero Section */}
      <header className="border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">سبق داونلوادر</h1>
                <p className="text-sm text-muted-foreground">
                  تحميل فيديوهات وصوتيات من جميع المنصات مجاناً وسريعاً
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Badge className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium gap-1 bg-primary/10 text-primary">
                <Globe className="w-4 h-4 mr-1" /> موقع عام مجاني للجميع
              </Badge>
              <Badge className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium gap-1 bg-secondary/10 text-secondary">
                <Rocket className="w-4 h-4 mr-1" /> سرعة فائقة
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Panel - URL Input */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-4 rounded-xl border border-border/50 bg-white/80 backdrop-blur-md hover:shadow-lg transition-all hover:translate-y-1">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" /> إدخال الروابط
                </CardTitle>
                <CardDescription>أضف روابط الفيديوهات التي تريد تحميلها. يمكنك إضافة حتى {MAX_URLS} روابط في مرة واحدة.</CardDescription>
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

            <Card className="p-4 rounded-xl border border-border/50 bg-white/80 backdrop-blur-md">
              <CardHeader className="pb-3 border-b border-border/50">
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
                      <Film className="w-4 h-4 mr-2" /> فيديو
                    </Button>
                    <Button
                      variant={format === "mp3" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormat("mp3")}
                      className="flex-1"
                    >
                      <Music className="w-4 h-4 mr-2" /> صوت فقط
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
                    <ArrowRight className="w-4 h-4 mr-2" /> بدء التحميل
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Downloads List */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">قائمة التحميلات</h2>
              {completedItems.length > 0 && (
                <Button variant="outline" size="sm">
                  <Trash2 className="w-3 h-3 mr-1" /> مسح المكتمل
                </Button>
              )}
            </div>

            {items.length === 0 ? (
              <Card className="flex flex-col items-center justify-center py-12 bg-white/80 rounded-xl border border-border/50 backdrop-blur-md">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Download className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium text-foreground">لا توجد تحميلات بعد</h3>
                <p className="text-muted-foreground text-sm">أضف روابط الفيديوهات وابدأ التحميل</p>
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

      <footer className="border-t border-border/50 bg-white/80">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-muted-foreground">
            <p>سبق داونلوادر - موقع عام مجاني للجميع</p>
            <p>يدعم يوتيوب، تيك توك، فيسبوك، إنستغرام، تويتر والمزيد</p>
          </div>
        </div>
      </footer>
    </div>
  );
}