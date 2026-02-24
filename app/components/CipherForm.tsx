'use client';

import { useState } from 'react';
import { getCipher } from '@/lib/ciphers';
import {
    fileToBase64,
    base64ToBlob,
    packEncrypted,
    unpackEncrypted,
    downloadBlob,
    downloadText,
} from '@/lib/fileCodec';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LockIcon } from './icons/LockIcon';
import { LockOpenIcon } from './icons/LockOpenIcon';
import { CopyIcon } from './icons/CopyIcon';
import { RefreshCWIcon } from './icons/RefreshCWIcon';
import FileDropzone from './FileDropzone';

interface CipherFormProps {
    slug: string;
}

type DataType = 'text' | 'file';

export default function CipherForm({ slug }: CipherFormProps) {
    const cipher = getCipher(slug);

    // Shared state
    const [key, setKey] = useState('');
    const [error, setError] = useState('');
    const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
    const [dataType, setDataType] = useState<DataType>('text');
    const [processing, setProcessing] = useState(false);

    // Text state
    const [textInput, setTextInput] = useState('');
    const [textOutput, setTextOutput] = useState('');
    const [copied, setCopied] = useState(false);

    // File state
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fileProcessed, setFileProcessed] = useState(false);

    if (!cipher) return null;

    // ---------- Text handlers ----------
    function handleTextProcess() {
        setError('');
        setTextOutput('');
        setCopied(false);

        if (!textInput.trim()) { setError('Please enter some text.'); return; }
        if (!key.trim()) { setError('Please enter a key.'); return; }

        try {
            const result =
                mode === 'encrypt'
                    ? cipher!.encrypt(textInput, key)
                    : cipher!.decrypt(textInput, key);
            setTextOutput(result);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        }
    }

    function handleCopy() {
        if (textOutput) {
            navigator.clipboard.writeText(textOutput).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            });
        }
    }

    function handleSwap() {
        setTextInput(textOutput);
        setTextOutput('');
        setError('');
        setMode(mode === 'encrypt' ? 'decrypt' : 'encrypt');
    }

    // ---------- File handlers ----------
    async function handleFileProcess() {
        setError('');
        setFileProcessed(false);

        if (!selectedFile) { setError('Please select a file.'); return; }
        if (!key.trim()) { setError('Please enter a key.'); return; }

        setProcessing(true);

        try {
            if (mode === 'encrypt') {
                // File → Base64 → encrypt → download .cidec
                const base64 = await fileToBase64(selectedFile);
                const encrypted = cipher!.encrypt(base64, key);
                const packed = packEncrypted(selectedFile.name, selectedFile.type || 'application/octet-stream', encrypted);
                downloadText(packed, `${selectedFile.name}.cidec`);
                setFileProcessed(true);
            } else {
                // Upload .cidec → decrypt → Base64 → download original
                const text = await selectedFile.text();
                const { filename, mime, data } = unpackEncrypted(text);
                const decrypted = cipher!.decrypt(data, key);
                const blob = base64ToBlob(decrypted, mime);
                downloadBlob(blob, filename);
                setFileProcessed(true);
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setProcessing(false);
        }
    }

    // ---------- Reset on mode/type change ----------
    function resetState() {
        setError('');
        setTextOutput('');
        setSelectedFile(null);
        setFileProcessed(false);
        setCopied(false);
    }

    return (
        <div className="flex flex-col gap-5 animate-fade-in">
            {/* Mode Toggle: Encrypt / Decrypt */}
            <Tabs
                value={mode}
                onValueChange={(v) => {
                    setMode(v as 'encrypt' | 'decrypt');
                    resetState();
                }}
            >
                <TabsList className="w-full">
                    <TabsTrigger value="encrypt" className="flex-1 gap-1.5">
                        <LockIcon size={14} />
                        <span>Encrypt</span>
                    </TabsTrigger>
                    <TabsTrigger value="decrypt" className="flex-1 gap-1.5">
                        <LockOpenIcon size={14} />
                        <span>Decrypt</span>
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            {/* Data Type Toggle: Text / File */}
            <Tabs
                value={dataType}
                onValueChange={(v) => {
                    setDataType(v as DataType);
                    resetState();
                }}
            >
                <TabsList className="w-full">
                    <TabsTrigger value="text" className="flex-1 gap-1.5">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="4 7 4 4 20 4 20 7" />
                            <line x1="9" y1="20" x2="15" y2="20" />
                            <line x1="12" y1="4" x2="12" y2="20" />
                        </svg>
                        <span>Text</span>
                    </TabsTrigger>
                    <TabsTrigger value="file" className="flex-1 gap-1.5">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                            <polyline points="14 2 14 8 20 8" />
                        </svg>
                        <span>File</span>
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            {/* ============ TEXT MODE ============ */}
            {dataType === 'text' && (
                <>
                    {/* Input */}
                    <div className="flex flex-col gap-1.5">
                        <Label className="text-[0.7rem] uppercase tracking-wider text-muted-foreground">
                            {mode === 'encrypt' ? 'Plaintext' : 'Ciphertext'}
                        </Label>
                        <Textarea
                            placeholder={`Enter text to ${mode}...`}
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                            rows={4}
                            className="font-mono text-sm resize-y"
                        />
                    </div>
                </>
            )}

            {/* ============ FILE MODE ============ */}
            {dataType === 'file' && (
                <div className="flex flex-col gap-1.5">
                    <Label className="text-[0.7rem] uppercase tracking-wider text-muted-foreground">
                        {mode === 'encrypt' ? 'File to encrypt' : 'Encrypted file (.cidec)'}
                    </Label>
                    <FileDropzone
                        onFileSelect={(f) => { setSelectedFile(f); setFileProcessed(false); setError(''); }}
                        accept={mode === 'decrypt' ? '.cidec' : undefined}
                        label={
                            mode === 'encrypt'
                                ? 'Drop any file here (image, audio, video, database...)'
                                : 'Drop a .cidec file here to decrypt'
                        }
                        selectedFile={selectedFile}
                    />
                </div>
            )}

            {/* Key — always shown */}
            <div className="flex flex-col gap-1.5">
                <Label className="text-[0.7rem] uppercase tracking-wider text-muted-foreground">
                    {cipher.keyLabel}
                </Label>
                <Input
                    type="text"
                    placeholder={cipher.keyPlaceholder}
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    className="font-mono text-sm"
                />
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-fade-in">
                    <span>⚠</span>
                    <span>{error}</span>
                </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 flex-wrap">
                {dataType === 'text' ? (
                    <>
                        <Button onClick={handleTextProcess} className="gap-1.5">
                            {mode === 'encrypt' ? (
                                <><LockIcon size={14} /><span>Encrypt</span></>
                            ) : (
                                <><LockOpenIcon size={14} /><span>Decrypt</span></>
                            )}
                        </Button>
                        {textOutput && (
                            <Button variant="outline" onClick={handleSwap} className="gap-1.5">
                                <RefreshCWIcon size={14} />
                                <span>Swap & Reverse</span>
                            </Button>
                        )}
                    </>
                ) : (
                    <Button
                        onClick={handleFileProcess}
                        className="gap-1.5"
                        disabled={processing || !selectedFile}
                    >
                        {processing ? (
                            <span>Processing...</span>
                        ) : mode === 'encrypt' ? (
                            <><LockIcon size={14} /><span>Encrypt & Download</span></>
                        ) : (
                            <><LockOpenIcon size={14} /><span>Decrypt & Download</span></>
                        )}
                    </Button>
                )}
            </div>

            {/* Text Output */}
            {dataType === 'text' && textOutput && (
                <div className="flex flex-col gap-1.5 animate-slide-up">
                    <Label className="text-[0.7rem] uppercase tracking-wider text-muted-foreground">
                        {mode === 'encrypt' ? 'Ciphertext' : 'Plaintext'}
                    </Label>
                    <div className="relative rounded-lg bg-success/10 border border-success/20 p-3">
                        <pre className="font-mono text-sm leading-relaxed break-all whitespace-pre-wrap text-success pr-12 m-0">
                            {textOutput}
                        </pre>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2 h-7 w-7 text-success hover:bg-success/10"
                            onClick={handleCopy}
                            title="Copy to clipboard"
                        >
                            {copied ? (
                                <span className="text-xs font-medium">✓</span>
                            ) : (
                                <CopyIcon size={14} />
                            )}
                        </Button>
                    </div>
                </div>
            )}

            {/* File Success */}
            {dataType === 'file' && fileProcessed && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-success/10 border border-success/20 text-success text-sm font-medium animate-slide-up">
                    <span>✓</span>
                    <span>
                        {mode === 'encrypt'
                            ? 'File encrypted and downloaded as .cidec'
                            : 'File decrypted and downloaded successfully'}
                    </span>
                </div>
            )}
        </div>
    );
}
