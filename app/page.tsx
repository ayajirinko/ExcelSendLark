"use client";

import { useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { ColumnSelector } from "@/components/ColumnSelector";
import { parseExcel, ExcelData } from "@/lib/excel";
import { MessagePreview } from "@/components/MessagePreview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { ContentItem } from "@/lib/types";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<ExcelData | null>(null);
  const [headerRow, setHeaderRow] = useState(1);
  const [personField, setPersonField] = useState<string>("");
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileSelect = async (selectedFile: File) => {
    // Reset to default header row 1 on new file
    setHeaderRow(1);
    await processFile(selectedFile, 1);
  };

  const processFile = async (selectedFile: File, row: number) => {
    try {
      const parsedData = await parseExcel(selectedFile, row);
      if (parsedData.headers.length === 0) {
        toast.error("Excel 文件似乎为空或无效（在该标题行设置下）。");
        // Keep file but maybe show error state or empty data
      }
      setFile(selectedFile);
      setData(parsedData);
      // Only reset mapping if file changed or headers changed drastically? 
      // For simplicity, reset mapping to avoid invalid keys.
      setPersonField("");
      setContentItems([]);
      toast.success(`已加载 ${parsedData.data.length} 行数据 (标题行: ${row})。`);
    } catch (error) {
      console.error(error);
      toast.error("解析 Excel 文件失败。");
    }
  };

  const handleHeaderRowChange = async (val: string) => {
    const newRow = parseInt(val) || 1;
    if (newRow < 1) return;
    setHeaderRow(newRow);
    if (file) {
      await processFile(file, newRow);
    }
  };

  const handleReset = () => {
    setFile(null);
    setData(null);
    setHeaderRow(1);
    setPersonField("");
    setContentItems([]);
    setProgress(0);
  };

  const handleSend = async () => {
    if (!data || !personField || contentItems.length === 0) return;

    setIsSending(true);
    setProgress(0);
    const total = data.data.length;

    // Simulation / Actual Send Logic placeholder
    // In a real app, you might batch this or send to an API.
    // For now, we'll iterate and simulate delay or call an API.

    try {
      // Example: Send chunks to API
      // const response = await fetch('/api/send', { method: 'POST', body: ... })

      let successCount = 0;
      let errorCount = 0;

      for (let i = 0; i < total; i++) {
        const record = data.data[i];
        const recipient = record[personField];

        // Skip invalid recipients
        if (!recipient) {
          setProgress(Math.round(((i + 1) / total) * 100));
          continue;
        }

        const lines = contentItems.map(item => {
          if (item.type === "text") {
            return item.value;
          } else {
            const val = record[item.value] ?? "";
            return `${item.value}: ${val}`;
          }
        });
        const content = lines.join("\n");

        try {
          const res = await fetch("/api/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ recipient, content }),
          });

          if (res.ok) successCount++;
          else errorCount++;

        } catch (e) {
          console.error(e);
          errorCount++;
        }

        setProgress(Math.round(((i + 1) / total) * 100));
      }

      if (errorCount === 0) {
        toast.success(`成功发送给 ${successCount} 位用户。`);
      } else {
        toast.warning(`发送完成。成功: ${successCount}，失败: ${errorCount}。请检查控制台/环境变量。`);
      }
    } catch (error) {
      console.error(error);
      toast.error("发送消息时出错。");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-8 pb-20 font-[family-name:var(--font-geist-sans)]">
      <main className="max-w-4xl mx-auto space-y-8">
        <div className="space-y-2 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            ExcelSendLark
          </h1>
          <p className="text-muted-foreground text-lg">
            从 Excel 文件直接批量向飞书/Lark 发送消息。
          </p>
        </div>

        {!data ? (
          <FileUpload onFileSelect={handleFileSelect} />
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold">配置发送</h2>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>文件: {file?.name} ({data.data.length} 行)</span>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="headerRow" className="whitespace-nowrap">标题行号:</Label>
                    <Input
                      id="headerRow"
                      type="number"
                      min={1}
                      value={headerRow}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleHeaderRowChange(e.target.value)}
                      className="h-7 w-20 text-center"
                    />
                  </div>
                </div>
              </div>
              <Button variant="outline" onClick={handleReset} disabled={isSending}>
                上传其他文件
              </Button>
            </div>

            <ColumnSelector
              headers={data.headers}
              personField={personField}
              setPersonField={setPersonField}
              contentItems={contentItems}
              setContentItems={setContentItems}
            />

            {data.data.length > 0 && (
              <MessagePreview
                data={data.data[0]}
                personField={personField}
                contentItems={contentItems}
              />
            )}

            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center justify-center space-y-4">
                  {isSending ? (
                    <div className="w-full space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>发送中...</span>
                        <span>{progress}%</span>
                      </div>
                      <Progress value={progress} className="w-full" />
                    </div>
                  ) : (
                    <Button
                      size="lg"
                      className="w-full md:w-auto min-w-[200px] text-lg"
                      onClick={handleSend}
                      disabled={!personField || contentItems.length === 0}
                    >
                      <Send className="mr-2 h-5 w-5" />
                      发送给 {data.data.length} 人
                    </Button>
                  )}
                  {!isSending && (!personField || contentItems.length === 0) && (
                    <p className="text-sm text-muted-foreground">
                      请选择一个接收人字段和至少一个内容字段。
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Preview Section could go here */}
          </div>
        )}
      </main>
    </div>
  );
}
