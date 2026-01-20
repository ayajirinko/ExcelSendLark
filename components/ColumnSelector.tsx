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
import { User, MessageSquare } from "lucide-react";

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

    return (
        <div className="grid md:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <User className="w-5 h-5 text-primary" />
                        Select Recipient
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label>Person Field (User ID/Email/Mobile)</Label>
                        <Select value={personField} onValueChange={setPersonField}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select column..." />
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
                            This column identifies who will receive the message.
                        </p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <MessageSquare className="w-5 h-5 text-primary" />
                        Select Content
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label>Message Content Fields (Multi-select)</Label>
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
                                            className="text-sm font-normal cursor-pointer w-full"
                                        >
                                            {h}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                        <p className="text-sm text-muted-foreground">
                            Selected fields will be sent as message lines.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
