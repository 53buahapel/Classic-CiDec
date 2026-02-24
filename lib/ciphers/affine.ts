/**
 * Affine Cipher
 *
 * E(x) = (a·x + b) mod 26
 * D(x) = a⁻¹·(x − b) mod 26
 *
 * Requires gcd(a, 26) = 1 for the cipher to be invertible.
 */

const A = 'A'.charCodeAt(0);

function gcd(a: number, b: number): number {
    while (b) {
        [a, b] = [b, a % b];
    }
    return a;
}

function modInverse(a: number, m: number): number {
    const a0 = ((a % m) + m) % m;
    for (let x = 1; x < m; x++) {
        if ((a0 * x) % m === 1) return x;
    }
    throw new Error(`No modular inverse for a=${a} mod ${m}`);
}

export interface AffineKey {
    a: number;
    b: number;
}

export function parseKey(keyStr: string): AffineKey {
    const parts = keyStr.split(/[,\s]+/).filter(Boolean);
    if (parts.length < 2) throw new Error('Key must be two integers: a, b (e.g. "5, 8")');
    const a = parseInt(parts[0], 10);
    const b = parseInt(parts[1], 10);
    if (isNaN(a) || isNaN(b)) throw new Error('Key must be two integers: a, b');
    if (gcd(a, 26) !== 1)
        throw new Error(`'a' (${a}) must be coprime with 26. Valid values: 1,3,5,7,9,11,15,17,19,21,23,25`);
    return { a, b };
}

export function encrypt(plaintext: string, keyStr: string): string {
    const { a, b } = parseKey(keyStr);
    return plaintext
        .split('')
        .map((ch) => {
            const upper = ch.toUpperCase();
            if (upper < 'A' || upper > 'Z') return ch;
            const x = upper.charCodeAt(0) - A;
            const enc = String.fromCharCode(((a * x + b) % 26) + A);
            return ch === upper ? enc : enc.toLowerCase();
        })
        .join('');
}

export function decrypt(ciphertext: string, keyStr: string): string {
    const { a, b } = parseKey(keyStr);
    const aInv = modInverse(a, 26);
    return ciphertext
        .split('')
        .map((ch) => {
            const upper = ch.toUpperCase();
            if (upper < 'A' || upper > 'Z') return ch;
            const y = upper.charCodeAt(0) - A;
            const dec = String.fromCharCode(((aInv * ((y - b + 26) % 26)) % 26 + 26) % 26 + A);
            return ch === upper ? dec : dec.toLowerCase();
        })
        .join('');
}
