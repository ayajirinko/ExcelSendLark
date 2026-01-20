"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye } from "lucide-react";
import { Label } from "@/components/ui/label";
import { ContentItem } from "@/lib/types";

interface MessagePreviewProps {
    data: Record<string, any>;
    personField: string;
    contentItems: ContentItem[];
}

export function MessagePreview({ data, personField, contentItems }: MessagePreviewProps) {
    if (!data || (!personField && contentItems.length === 0)) {
        return null;
    }

    const recipient = personField ? data[personField] : "(未选择接收人)";

    const content = contentItems.length > 0
        ? contentItems.map(item => {
            if (item.type === "text") {
                return item.value;
            }
            return `${item.value}: ${data[item.value] ?? ""}`;
        }).join("\n")
        : "(未选择内容字段)";

    return (
        <Card className="bg-slate-50 border-dashed">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base text-muted-foreground">
                    <Eye className="w-4 h-4" />
                    消息预览 (第1行数据)
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-[100px_1fr] gap-2 text-sm">
                    <Label className="text-muted-foreground text-right mt-0.5">接收人:</Label>
                    <div className="font-medium break-all">{recipient}</div>

                    <Label className="text-muted-foreground text-right mt-0.5">消息内容:</Label>
                    <div className="whitespace-pre-wrap bg-white p-3 rounded-md border text-sm shadow-sm">
                        {content}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
