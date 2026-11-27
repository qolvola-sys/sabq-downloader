"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Link, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface UrlInputProps {
  onAddUrl: (url: string) => void;
  urls: string[];
  setUrls: (urls: string[] | ((prev: string[]) => string[])) => void;
  maxUrls: number;
}

export function UrlInput({ onAddUrl, urls, setUrls, maxUrls }: UrlInputProps) {
  const [newUrl, setNewUrl] = useState("");

  const handleAdd = () => {
    const trimmed = newUrl.trim();
    if (!trimmed) return;
    if (urls.includes(trimmed)) {
      setNewUrl("");
      return;
    }
    if (urls.length >= maxUrls) return;
    onAddUrl(trimmed);
    setNewUrl("");
    setUrls((prev) => [...prev, trimmed]);
  };

  const handleRemove = (index: number) => {
    setUrls((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex gap-2">
        <Input
          placeholder="لصق رابط الفيديو هنا (يوتيوب، تيك توك، فيسبوك، إنستغرام...)"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleAdd()}
          className="flex-1 rtl:text-right"
        />
        <Button
          onClick={handleAdd}
          disabled={urls.length >= maxUrls || !newUrl.trim()}
          className="rtl:text-right"
        >
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      {urls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {urls.map((url, index) => (
            <div
              key={index}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border border-input bg-muted px-3 py-2 text-sm rtl:text-right",
                urls.length >= maxUrls ? "opacity-50" : ""
              )}
            >
              <span className="truncate max-w-[200px] text-muted-foreground">{url}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleRemove(index)}
                className="h-7 w-7 p-0"
                aria-label="إزالة الرابط"
              >
                <span className="sr-only">إزالة</span>
              </Button>
            </div>
          ))}
          {urls.length >= maxUrls && (
            <span className="text-xs text-muted-foreground">
              reached limit of {maxUrls} links
            </span>
          )}
        </div>
      )}

      <div className="text-xs text-muted-foreground">
        يمكنك تحميل حتى {maxUrls} روابط في مرة واحدة
      </div>
    </div>
  );
}