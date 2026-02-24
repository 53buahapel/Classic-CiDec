'use client';

import { useCallback, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { getFileTypeBadge, formatFileSize } from '@/lib/fileCodec';

interface FileDropzoneProps {
    onFileSelect: (file: File) => void;
    accept?: string;
    label?: string;
    selectedFile?: File | null;
}

export default function FileDropzone({
    onFileSelect,
    accept,
    label = 'Drop a file here or click to browse',
    selectedFile,
}: FileDropzoneProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragOver(false);
            const file = e.dataTransfer.files[0];
            if (file) onFileSelect(file);
        },
        [onFileSelect]
    );

    const handleClick = useCallback(() => {
        inputRef.current?.click();
    }, []);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(file);
        },
        [onFileSelect]
    );

    const badge = selectedFile ? getFileTypeBadge(selectedFile.type || 'application/octet-stream') : null;

    const badgeColors: Record<string, string> = {
        Image: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
        Audio: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
        Video: 'bg-pink-500/15 text-pink-400 border-pink-500/20',
        Database: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
        File: 'bg-muted text-muted-foreground border-border',
    };

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleClick}
            className={cn(
                'relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 cursor-pointer transition-colors',
                isDragOver
                    ? 'border-primary/50 bg-primary/5'
                    : 'border-border hover:border-muted-foreground/30 hover:bg-muted/30',
                selectedFile && 'py-5'
            )}
        >
            <input
                ref={inputRef}
                type="file"
                accept={accept}
                onChange={handleChange}
                className="hidden"
            />

            {selectedFile ? (
                <>
                    <div className="flex items-center gap-2">
                        {badge && (
                            <span
                                className={cn(
                                    'text-[0.65rem] font-semibold uppercase px-1.5 py-0.5 rounded border',
                                    badgeColors[badge]
                                )}
                            >
                                {badge}
                            </span>
                        )}
                        <span className="text-sm font-medium text-foreground truncate max-w-[240px]">
                            {selectedFile.name}
                        </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                        {formatFileSize(selectedFile.size)}
                    </span>
                    <span className="text-[0.7rem] text-muted-foreground/60 mt-1">
                        Click or drag to replace
                    </span>
                </>
            ) : (
                <>
                    <svg
                        width="32"
                        height="32"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-muted-foreground/40"
                    >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span className="text-sm text-muted-foreground">{label}</span>
                    <span className="text-[0.7rem] text-muted-foreground/50">
                        Image, Audio, Video, Database, or any file
                    </span>
                </>
            )}
        </div>
    );
}
