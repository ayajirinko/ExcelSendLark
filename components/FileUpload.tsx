"use client";

import { useDropzone } from "react-dropzone";
import { Upload, FileSpreadsheet } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { useCallback } from "react";

interface FileUploadProps {
    onFileSelect: (file: File) => void;
    className?: string;
}

export function FileUpload({ onFileSelect, className }: FileUploadProps) {
    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (acceptedFiles.length > 0) {
                onFileSelect(acceptedFiles[0]);
            }
        },
        [onFileSelect]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
                ".xlsx",
            ],
            "application/vnd.ms-excel": [".xls"],
        },
        maxFiles: 1,
    });

    return (
        <Card
            {...getRootProps()}
            className={cn(
                "border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-colors cursor-pointer p-10 flex flex-col items-center justify-center gap-4 text-center bg-muted/50 hover:bg-muted/80",
                isDragActive && "border-primary bg-primary/10",
                className
            )}
        >
            <input {...getInputProps()} />
            <div className="p-4 rounded-full bg-background shadow-sm ring-1 ring-border">
                {isDragActive ? (
                    <Upload className="w-8 h-8 text-primary animate-bounce" />
                ) : (
                    <FileSpreadsheet className="w-8 h-8 text-muted-foreground" />
                )}
            </div>
            <div>
                <div>
                    <p className="font-medium text-lg">
                        {isDragActive ? "拖拽文件到这里" : "点击或拖拽上传 Excel 文件"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        支持 .xlsx, .xls 格式
                    </p>
                </div>
            </div>
        </Card>
    );
}
