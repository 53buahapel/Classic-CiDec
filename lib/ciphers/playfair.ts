/**
 * Playfair Cipher – 5×5 matrix (I/J merged), 26-letter alphabet
 *
 * The key is used to generate a 5×5 letter grid. Plaintext is split into
 * digraphs (pairs), and each pair is encrypted using Playfair rules:
 *   - Same row → shift right
 *   - Same column → shift down
 *   - Rectangle → swap columns
 *
 * 'J' is replaced with 'I'. If a digraph has two identical letters,
 * an 'X' is inserted. If the plaintext has odd length, 'X' is appended.
 */

function buildMatrix(key: string): string[][] {
    const seen = new Set<string>();
    const letters: string[] = [];
    const raw = (key.toUpperCase().replace(/J/g, 'I') + 'ABCDEFGHIKLMNOPQRSTUVWXYZ');
    for (const ch of raw) {
        if (ch >= 'A' && ch <= 'Z' && ch !== 'J' && !seen.has(ch)) {
            seen.add(ch);
            letters.push(ch);
        }
    }
    const matrix: string[][] = [];
    for (let i = 0; i < 5; i++) {
        matrix.push(letters.slice(i * 5, i * 5 + 5));
    }
    return matrix;
}

function findPos(matrix: string[][], ch: string): [number, number] {
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (matrix[r][c] === ch) return [r, c];
        }
    }
    throw new Error(`Character '${ch}' not found in matrix`);
}

function prepareText(text: string): string[] {
    const clean = text.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    const pairs: string[] = [];
    let i = 0;
    while (i < clean.length) {
        const a = clean[i];
        let b: string;
        if (i + 1 >= clean.length) {
            b = 'X';
            i += 1;
        } else if (clean[i] === clean[i + 1]) {
            b = 'X';
            i += 1;
        } else {
            b = clean[i + 1];
            i += 2;
        }
        pairs.push(a + b);
    }
    return pairs;
}

export function encrypt(plaintext: string, key: string): string {
    if (!key.replace(/[^A-Za-z]/g, '')) throw new Error('Key must contain at least one letter.');
    const matrix = buildMatrix(key);
    const pairs = prepareText(plaintext);

    return pairs
        .map((pair) => {
            const [r1, c1] = findPos(matrix, pair[0]);
            const [r2, c2] = findPos(matrix, pair[1]);

            if (r1 === r2) {
                return matrix[r1][(c1 + 1) % 5] + matrix[r2][(c2 + 1) % 5];
            } else if (c1 === c2) {
                return matrix[(r1 + 1) % 5][c1] + matrix[(r2 + 1) % 5][c2];
            } else {
                return matrix[r1][c2] + matrix[r2][c1];
            }
        })
        .join('');
}

export function decrypt(ciphertext: string, key: string): string {
    if (!key.replace(/[^A-Za-z]/g, '')) throw new Error('Key must contain at least one letter.');
    const matrix = buildMatrix(key);
    const clean = ciphertext.toUpperCase().replace(/[^A-Z]/g, '');
    const pairs: string[] = [];
    for (let i = 0; i < clean.length; i += 2) {
        pairs.push(clean[i] + (clean[i + 1] || 'X'));
    }

    return pairs
        .map((pair) => {
            const [r1, c1] = findPos(matrix, pair[0]);
            const [r2, c2] = findPos(matrix, pair[1]);

            if (r1 === r2) {
                return matrix[r1][(c1 + 4) % 5] + matrix[r2][(c2 + 4) % 5];
            } else if (c1 === c2) {
                return matrix[(r1 + 4) % 5][c1] + matrix[(r2 + 4) % 5][c2];
            } else {
                return matrix[r1][c2] + matrix[r2][c1];
            }
        })
        .join('');
}

/** Returns the 5×5 key matrix for display purposes */
export function getKeyMatrix(key: string): string[][] {
    return buildMatrix(key);
}
