"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, MessageSquare, ArrowUp, ArrowDown, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContentItem } from "@/lib/types";

interface ColumnSelectorProps {
    headers: string[];
    personField: string;
    setPersonField: (val: string) => void;
    contentItems: ContentItem[];
    setContentItems: (val: ContentItem[]) => void;
}

export function ColumnSelector({
    headers,
    personField,
    setPersonField,
    contentItems,
    setContentItems,
}: ColumnSelectorProps) {
    const [customText, setCustomText] = useState("");

    const toggleField = (field: string) => {
        const exists = contentItems.some(item => item.type === "field" && item.value === field);
        if (exists) {
            setContentItems(contentItems.filter(item => !(item.type === "field" && item.value === field)));
        } else {
            const newItem: ContentItem = {
                id: Math.random().toString(36).substr(2, 9),
                type: "field",
                value: field
            };
            setContentItems([...contentItems, newItem]);
        }
    };

    const addCustomText = () => {
        if (!customText.trim()) return;
        const newItem: ContentItem = {
            id: Math.random().toString(36).substr(2, 9),
            type: "text",
            value: customText
        };
        setContentItems([...contentItems, newItem]);
        setCustomText("");
    };

    const removeId = (id: string) => {
        setContentItems(contentItems.filter(item => item.id !== id));
    };

    const moveItem = (index: number, direction: number) => {
        const newItems = [...contentItems];
        const temp = newItems[index];
        newItems[index] = newItems[index + direction];
        newItems[index + direction] = temp;
        setContentItems(newItems);
    };

    return (
        <div className="grid md:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <User className="w-5 h-5 text-primary" />
                        选择接收人
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label>人员字段 (User ID/邮箱/手机号)</Label>
                        <Select value={personField} onValueChange={setPersonField}>
                            <SelectTrigger>
                                <SelectValue placeholder="选择列..." />
                            </SelectTrigger>
                            <SelectContent>
                                {headers.map((h) => (
                                    <SelectItem key={h} value={h}>
                                        {h}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <p className="text-sm text-muted-foreground">
                            此列将用于确定消息发送对象。
                        </p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <MessageSquare className="w-5 h-5 text-primary" />
                        选择发送内容
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>添加 Excel 字段</Label>
                            <ScrollArea className="h-[150px] w-full rounded-md border p-4">
                                <div className="space-y-3">
                                    {headers.map((h) => {
                                        const isChecked = contentItems.some(item => item.type === "field" && item.value === h);
                                        return (
                                            <div key={h} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`content-${h}`}
                                                    checked={isChecked}
                                                    onCheckedChange={() => toggleField(h)}
                                                />
                                                <Label
                                                    htmlFor={`content-${h}`}
                                                    className="text-sm font-normal cursor-pointer w-full select-none"
                                                >
                                                    {h}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </ScrollArea>
                        </div>

                        <div className="space-y-2">
                            <Label>添加自定义文本行</Label>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="输入固定文本内容..."
                                    value={customText}
                                    onChange={(e) => setCustomText(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addCustomText()}
                                />
                                <Button onClick={addCustomText} variant="secondary">
                                    <Plus className="w-4 h-4 mr-1" /> 添加
                                </Button>
                            </div>
                        </div>

                        {contentItems.length > 0 && (
                            <div className="space-y-2 pt-2 border-t">
                                <Label>已选内容顺序 (点击调整)</Label>
                                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                                    {contentItems.map((item, index) => (
                                        <div key={item.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50 border group">
                                            <div className="flex items-center gap-2 overflow-hidden">
                                                <span className={`text-xs px-1.5 py-0.5 rounded ${item.type === 'field' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                                    {item.type === 'field' ? '字段' : '文本'}
                                                </span>
                                                <span className="text-sm truncate font-medium">
                                                    {item.value}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6"
                                                    disabled={index === 0}
                                                    onClick={() => moveItem(index, -1)}
                                                >
                                                    <ArrowUp className="h-3 w-3" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6"
                                                    disabled={index === contentItems.length - 1}
                                                    onClick={() => moveItem(index, 1)}
                                                >
                                                    <ArrowDown className="h-3 w-3" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                                    onClick={() => removeId(item.id)}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
