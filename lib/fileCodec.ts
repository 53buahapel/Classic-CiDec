/**
 * File ↔ Base64 codec and .cidec pack/unpack utilities
 *
 * .cidec format: line 1 = original filename
 *                line 2 = MIME type
 *                line 3+ = encrypted Base64 data
 */

const SEPARATOR = '\n';

/**
 * Read a File into a Base64 string (data only, no data-URL prefix).
 */
export function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            // Strip the data:...;base64, prefix
            const base64 = result.split(',')[1] ?? result;
            resolve(base64);
        };
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
    });
}

/**
 * Decode a Base64 string back into a Blob with the given MIME type.
 */
export function base64ToBlob(base64: string, mime: string): Blob {
    const byteString = atob(base64);
    const bytes = new Uint8Array(byteString.length);
    for (let i = 0; i < byteString.length; i++) {
        bytes[i] = byteString.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
}

/**
 * Pack encrypted data + metadata into the .cidec text format.
 */
export function packEncrypted(
    filename: string,
    mime: string,
    encryptedData: string
): string {
    return [filename, mime, encryptedData].join(SEPARATOR);
}

/**
 * Unpack a .cidec text file into its components.
 */
export function unpackEncrypted(
    packed: string
): { filename: string; mime: string; data: string } {
    const firstNL = packed.indexOf(SEPARATOR);
    const secondNL = packed.indexOf(SEPARATOR, firstNL + 1);

    if (firstNL === -1 || secondNL === -1) {
        throw new Error('Invalid .cidec file format.');
    }

    return {
        filename: packed.substring(0, firstNL),
        mime: packed.substring(firstNL + 1, secondNL),
        data: packed.substring(secondNL + 1),
    };
}

/**
 * Trigger a download from a Blob.
 */
export function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * Trigger a text file download.
 */
export function downloadText(text: string, filename: string): void {
    const blob = new Blob([text], { type: 'text/plain' });
    downloadBlob(blob, filename);
}

/**
 * Detect a friendly file type badge from MIME type.
 */
export function getFileTypeBadge(
    mime: string
): 'Image' | 'Audio' | 'Video' | 'Database' | 'File' {
    if (mime.startsWith('image/')) return 'Image';
    if (mime.startsWith('audio/')) return 'Audio';
    if (mime.startsWith('video/')) return 'Video';
    if (
        mime.includes('sqlite') ||
        mime.includes('database') ||
        mime.includes('sql') ||
        mime.includes('application/x-sqlite3') ||
        mime.includes('application/vnd.sqlite3')
    )
        return 'Database';
    return 'File';
}

/**
 * Format byte size to human-readable string.
 */
export function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
