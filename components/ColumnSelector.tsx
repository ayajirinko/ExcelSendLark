"use client";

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
import { User, MessageSquare, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ColumnSelectorProps {
    headers: string[];
    personField: string;
    setPersonField: (val: string) => void;
    contentFields: string[];
    setContentFields: (val: string[]) => void;
}

export function ColumnSelector({
    headers,
    personField,
    setPersonField,
    contentFields,
    setContentFields,
}: ColumnSelectorProps) {
    const toggleContentField = (field: string) => {
        if (contentFields.includes(field)) {
            setContentFields(contentFields.filter((f) => f !== field));
        } else {
            setContentFields([...contentFields, field]);
        }
    };

    const moveField = (index: number, direction: number) => {
        const newFields = [...contentFields];
        const temp = newFields[index];
        newFields[index] = newFields[index + direction];
        newFields[index + direction] = temp;
        setContentFields(newFields);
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
                            <Label>所有字段 (勾选以添加)</Label>
                            <ScrollArea className="h-[200px] w-full rounded-md border p-4">
                                <div className="space-y-4">
                                    {headers.map((h) => (
                                        <div key={h} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={`content-${h}`}
                                                checked={contentFields.includes(h)}
                                                onCheckedChange={() => toggleContentField(h)}
                                            />
                                            <Label
                                                htmlFor={`content-${h}`}
                                                className="text-sm font-normal cursor-pointer w-full select-none"
                                            >
                                                {h}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>

                        {contentFields.length > 0 && (
                            <div className="space-y-2 pt-2 border-t">
                                <Label>已选字段顺序 (点击调整)</Label>
                                <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                                    {contentFields.map((field, index) => (
                                        <div key={field} className="flex items-center justify-between p-2 rounded-md bg-muted/50 border">
                                            <span className="text-sm truncate mr-2">{field}</span>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6"
                                                    disabled={index === 0}
                                                    onClick={() => moveField(index, -1)}
                                                >
                                                    <ArrowUp className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6"
                                                    disabled={index === contentFields.length - 1}
                                                    onClick={() => moveField(index, 1)}
                                                >
                                                    <ArrowDown className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    调整顺序将直接影响消息内容的排列。
                                </p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
