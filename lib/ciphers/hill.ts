/**
 * Hill Cipher
 *
 * Uses matrix multiplication mod 26 for encryption.
 * Key is a string of letters whose length must be a perfect square (4 or 9).
 * The key matrix must be invertible mod 26.
 *
 * Example (3×3): key = "GYBNQKURP"
 *   G Y B     6 24  1
 *   N Q K  =  13 16 10
 *   U R P     20 17 15
 */

const A = 'A'.charCodeAt(0);

function mod(n: number, m: number): number {
    return ((n % m) + m) % m;
}

function gcd(a: number, b: number): number {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
        [a, b] = [b, a % b];
    }
    return a;
}

function modInverse(a: number, m: number): number {
    const a0 = mod(a, m);
    for (let x = 1; x < m; x++) {
        if ((a0 * x) % m === 1) return x;
    }
    throw new Error(`No modular inverse for ${a} mod ${m}. The key matrix is not invertible.`);
}

/** Parse the key string into an n×n matrix of numbers (0-25) */
function parseKeyMatrix(keyStr: string): { matrix: number[][]; n: number } {
    const clean = keyStr.toUpperCase().replace(/[^A-Z]/g, '');
    const len = clean.length;
    const n = Math.round(Math.sqrt(len));
    if (n * n !== len || n < 2 || n > 3) {
        throw new Error(
            `Key must be exactly 4 letters (2×2) or 9 letters (3×3). Got ${len} letters.`
        );
    }
    const matrix: number[][] = [];
    for (let i = 0; i < n; i++) {
        const row: number[] = [];
        for (let j = 0; j < n; j++) {
            row.push(clean.charCodeAt(i * n + j) - A);
        }
        matrix.push(row);
    }
    return { matrix, n };
}

/** Determinant of a matrix mod 26 */
function determinant(m: number[][], size: number): number {
    if (size === 1) return mod(m[0][0], 26);
    if (size === 2) return mod(m[0][0] * m[1][1] - m[0][1] * m[1][0], 26);

    let det = 0;
    for (let j = 0; j < size; j++) {
        const sub: number[][] = [];
        for (let i = 1; i < size; i++) {
            const row: number[] = [];
            for (let k = 0; k < size; k++) {
                if (k !== j) row.push(m[i][k]);
            }
            sub.push(row);
        }
        const cofactor = m[0][j] * determinant(sub, size - 1);
        det += (j % 2 === 0 ? 1 : -1) * cofactor;
    }
    return mod(det, 26);
}

/** Adjugate (adjoint) matrix mod 26 */
function adjugate(m: number[][], size: number): number[][] {
    if (size === 2) {
        return [
            [mod(m[1][1], 26), mod(-m[0][1], 26)],
            [mod(-m[1][0], 26), mod(m[0][0], 26)],
        ];
    }

    const adj: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            const sub: number[][] = [];
            for (let r = 0; r < size; r++) {
                if (r === i) continue;
                const row: number[] = [];
                for (let c = 0; c < size; c++) {
                    if (c !== j) row.push(m[r][c]);
                }
                sub.push(row);
            }
            // Transpose: adj[j][i]
            adj[j][i] = mod(((i + j) % 2 === 0 ? 1 : -1) * determinant(sub, size - 1), 26);
        }
    }
    return adj;
}

/** Compute the inverse key matrix mod 26 */
function invertMatrix(m: number[][], size: number): number[][] {
    const det = determinant(m, size);
    if (gcd(det, 26) !== 1) {
        throw new Error(
            `Key matrix determinant (${det}) is not coprime with 26. Choose a different key.`
        );
    }
    const detInv = modInverse(det, 26);
    const adj = adjugate(m, size);

    return adj.map((row) => row.map((val) => mod(val * detInv, 26)));
}

function multiplyMatrixVector(matrix: number[][], vector: number[]): number[] {
    const n = matrix.length;
    const result: number[] = [];
    for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) {
            sum += matrix[i][j] * vector[j];
        }
        result.push(mod(sum, 26));
    }
    return result;
}

function processText(text: string, matrix: number[][], n: number): string {
    const clean = text.toUpperCase().replace(/[^A-Z]/g, '');
    // Pad with X if needed
    let padded = clean;
    while (padded.length % n !== 0) {
        padded += 'X';
    }

    let result = '';
    for (let i = 0; i < padded.length; i += n) {
        const vector = [];
        for (let j = 0; j < n; j++) {
            vector.push(padded.charCodeAt(i + j) - A);
        }
        const encrypted = multiplyMatrixVector(matrix, vector);
        result += encrypted.map((v) => String.fromCharCode(v + A)).join('');
    }
    return result;
}

export function encrypt(plaintext: string, keyStr: string): string {
    const { matrix, n } = parseKeyMatrix(keyStr);
    // Validate invertibility
    const det = determinant(matrix, n);
    if (gcd(det, 26) !== 1) {
        throw new Error(
            `Key matrix determinant (${det}) is not coprime with 26. Choose a different key.`
        );
    }
    return processText(plaintext, matrix, n);
}

export function decrypt(ciphertext: string, keyStr: string): string {
    const { matrix, n } = parseKeyMatrix(keyStr);
    const inv = invertMatrix(matrix, n);
    return processText(ciphertext, inv, n);
}
