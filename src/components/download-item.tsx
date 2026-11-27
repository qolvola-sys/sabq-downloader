"use client";

import { useState, useEffect } from "react";
import { DownloadItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatBytes, formatDuration } from "@/lib/utils";
import {
  Play,
  Download,
  Trash2,
  Scissors,
  Clock,
  Film,
  Music,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DownloadItemProps {
  item: DownloadItem;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
  onTrimChange: (id: string, trim: { start: string; end: string }) => void;
  onDownload: (url: string) => void;
}

const STATUS_CONFIG: Record<string, { badge: string; icon: React.ReactNode; color: string }> = {
  pending: { badge: "bg-primary/10 text-primary border-primary/20", icon: <Clock className="w-4 h-4" />, color: "text-primary" },
  downloading: { badge: "bg-primary/10 text-primary border-primary/20", icon: <Loader2 className="w-4 h-4 animate-spin" />, color: "text-primary" },
  completed: { badge: "bg-success/10 text-success border-success/20", icon: <CheckCircle className="w-4 h-4" />, color: "text-success" },
  error: { badge: "bg-error/10 text-error border-error/20", icon: <AlertCircle className="w-4 h-4" />, color: "text-error" },
  cancelled: { badge: "bg-muted/10 text-muted border-muted/20", icon: <Play className="w-4 h-4" />, color: "text-muted" },
};

export function DownloadItemComponent({
  item,
  onRemove,
  onRetry,
  onTrimChange,
  onDownload,
}: DownloadItemProps) {
  const [isTrimming, setIsTrimming] = useState(false);
  const [trimStart, setTrimStart] = useState(item.trim?.start || "");
  const [trimEnd, setTrimEnd] = useState(item.trim?.end || "");

  const statusConfig = STATUS_CONFIG[item.status];

  useEffect(() => {
    setTrimStart(item.trim?.start || "");
    setTrimEnd(item.trim?.end || "");
  }, [item.trim]);

  const handleSaveTrim = () => {
    if (trimStart && trimEnd) {
      onTrimChange(item.id, { start: trimStart, end: trimEnd });
    }
    setIsTrimming(false);
  };

  const handleDownload = () => {
    if (item.downloadUrl) {
      onDownload(item.downloadUrl);
    }
  };

  const isVideo = item.format === "mp4";
  const mediaIcon = isVideo ? <Film className="w-5 h-5" /> : <Music className="w-5 h-5" />;

  return (
    <Card
      className={cn(
        "transition-all hover:shadow-lg border-2",
        item.status === "completed" ? "border-success/20" : "border-border"
      )}
    >
      <CardHeader className="pb-3 px-2 border-b border-border/50">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/5 flex-shrink-0">
              {mediaIcon}
            </div>
            <div className="flex flex-col min-w-0">
              <CardTitle className="text-sm font-semibold line-clamp-1">{item.title}</CardTitle>
              {item.duration && (
                <CardDescription className="text-xs">
                  {formatDuration(Number(item.duration) || 0)} • {item.format.toUpperCase()} • {item.quality}
                </CardDescription>
              )}
            </div>
          </div>
          <Badge className="soft-badge">
            {statusConfig.icon} {item.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-3 pt-2">
        {isVideo && (
          <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
            <div className="flex items-center gap-2 mb-2">
              <Scissors className="w-4 h-4 text-primary" /> <span className="text-sm font-medium">تحديد جزء من الفيديو (تقطيع)</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground">بداية من</label>
                <input
                  type="text"
                  value={trimStart}
                  onChange={(e) => setTrimStart(e.target.value)}
                  placeholder="00:00"
                  className="text-xs rounded border border-primary/20 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-0 disabled:opacity-50 disabled:pointer-events-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground">حتى</label>
                <input
                  type="text"
                  value={trimEnd}
                  onChange={(e) => setTrimEnd(e.target.value)}
                  placeholder="النهاية"
                  className="text-xs rounded border border-primary/20 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-0 disabled:opacity-50 disabled:pointer-events-none"
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsTrimming(false)}
                className="text-xs px-2 py-0.5"
              >
                إلغاء
              </Button>
              <Button
                size="sm"
                onClick={handleSaveTrim}
                disabled={!trimStart || !trimEnd}
                className="text-xs px-2 py-0.5"
              >
                تطبيق التقطيع
              </Button>
            </div>
          </div>
        )}

        <div className="mb-3">
          <div className="flex justify-between mb-1">
            <span className="text-xs font-medium">{item.status}</span>
            {item.progress > 0 && <span className="text-xs">{item.progress}%</span>}
          </div>
          <Progress value={item.progress} className="h-1.5 rounded" />
          {item.speed && (
            <span className="text-xs text-muted-foreground">{item.speed} • {item.eta || ""}</span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {item.status === "completed" && item.downloadUrl && (
            <Button
              onClick={handleDownload}
              variant="default"
              size="sm"
              className="flex-1 min-w-[120px] button-ripple"
            >
              <Download className="w-4 h-4 mr-2" /> تحميل الملف
            </Button>
          )}
          {item.status === "error" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRetry(item.id)}
              className="flex-1 min-w-[120px] button-ripple"
            >
              إعادة المحاولة
            </Button>
          )}
          {isVideo && !isTrimming && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsTrimming(true)}
              className="flex-1 min-w-[120px] button-ripple"
            >
              <Scissors className="w-3 h-3 mr-1" /> تقطيع
            </Button>
          )}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onRemove(item.id)}
            className="h-9 w-9 p-0"
            aria-label="حذف العنصر"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}