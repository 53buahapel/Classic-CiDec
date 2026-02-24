/**
 * Vigenere Cipher – Standard 26-letter alphabet
 *
 * Encrypts by shifting each letter by the corresponding key-letter position.
 * Non-alphabetic characters are passed through unchanged.
 */

const A = 'A'.charCodeAt(0);

function normalizeKey(key: string): string {
    return key.toUpperCase().replace(/[^A-Z]/g, '');
}

export function encrypt(plaintext: string, key: string): string {
    const k = normalizeKey(key);
    if (k.length === 0) throw new Error('Key must contain at least one letter.');

    let ki = 0;
    return plaintext
        .split('')
        .map((ch) => {
            const upper = ch.toUpperCase();
            if (upper < 'A' || upper > 'Z') return ch;
            const shift = k.charCodeAt(ki % k.length) - A;
            ki++;
            const base = upper.charCodeAt(0) - A;
            const enc = String.fromCharCode(((base + shift) % 26) + A);
            return ch === upper ? enc : enc.toLowerCase();
        })
        .join('');
}

export function decrypt(ciphertext: string, key: string): string {
    const k = normalizeKey(key);
    if (k.length === 0) throw new Error('Key must contain at least one letter.');

    let ki = 0;
    return ciphertext
        .split('')
        .map((ch) => {
            const upper = ch.toUpperCase();
            if (upper < 'A' || upper > 'Z') return ch;
            const shift = k.charCodeAt(ki % k.length) - A;
            ki++;
            const base = upper.charCodeAt(0) - A;
            const dec = String.fromCharCode(((base - shift + 26) % 26) + A);
            return ch === upper ? dec : dec.toLowerCase();
        })
        .join('');
}
