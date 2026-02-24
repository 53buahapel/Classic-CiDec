/**
 * Cipher Registry – barrel export and metadata for all ciphers
 */

import * as vigenere from './vigenere';
import * as affine from './affine';
import * as playfair from './playfair';
import * as hill from './hill';
import * as enigma from './enigma';

export interface CipherInfo {
    slug: string;
    name: string;
    description: string;
    keyPlaceholder: string;
    keyLabel: string;
    icon: string;
    encrypt: (text: string, key: string) => string;
    decrypt: (text: string, key: string) => string;
}

export const ciphers: CipherInfo[] = [
    {
        slug: 'vigenere',
        name: 'Vigenère Cipher',
        description:
            'A polyalphabetic substitution cipher that uses a keyword to shift each letter by a different amount. Invented by Blaise de Vigenère in the 16th century, it was considered "le chiffre indéchiffrable" for nearly 300 years.',
        keyPlaceholder: 'e.g. SECRET',
        keyLabel: 'Keyword (letters only)',
        icon: '🔑',
        encrypt: vigenere.encrypt,
        decrypt: vigenere.decrypt,
    },
    {
        slug: 'affine',
        name: 'Affine Cipher',
        description:
            'A monoalphabetic substitution cipher using the formula E(x) = (ax + b) mod 26. The value of "a" must be coprime with 26. Combines multiplicative and additive (Caesar) shifts.',
        keyPlaceholder: 'e.g. 5, 8',
        keyLabel: 'Key: a, b (two integers)',
        icon: '🧮',
        encrypt: affine.encrypt,
        decrypt: affine.decrypt,
    },
    {
        slug: 'playfair',
        name: 'Playfair Cipher',
        description:
            'A digraph substitution cipher using a 5×5 key matrix (I/J merged). Invented by Charles Wheatstone in 1854, it encrypts pairs of letters using same-row, same-column, and rectangle swap rules.',
        keyPlaceholder: 'e.g. KEYWORD',
        keyLabel: 'Keyword (letters only)',
        icon: '🔲',
        encrypt: playfair.encrypt,
        decrypt: playfair.decrypt,
    },
    {
        slug: 'hill',
        name: 'Hill Cipher',
        description:
            'A polygraphic cipher based on linear algebra. Uses matrix multiplication mod 26 for encryption. The key matrix must be invertible mod 26. Supports 2×2 (4 letters) and 3×3 (9 letters) key matrices.',
        keyPlaceholder: 'e.g. GYBNQKURP (3×3)',
        keyLabel: 'Key matrix (4 or 9 letters)',
        icon: '📐',
        encrypt: hill.encrypt,
        decrypt: hill.decrypt,
    },
    {
        slug: 'enigma',
        name: 'Enigma Cipher',
        description:
            'A simulation of the WWII German Enigma machine with 3 rotors (I, II, III), Reflector B, and an optional plugboard. The cipher is reciprocal — encrypting the ciphertext with the same key recovers the plaintext.',
        keyPlaceholder: 'e.g. AAA or AAA AB CD',
        keyLabel: 'Rotor positions + plugboard pairs',
        icon: '⚙️',
        encrypt: enigma.encrypt,
        decrypt: enigma.decrypt,
    },
];

export function getCipher(slug: string): CipherInfo | undefined {
    return ciphers.find((c) => c.slug === slug);
}
