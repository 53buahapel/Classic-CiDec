/**
 * Enigma Machine Cipher (Simplified Historical Simulation)
 *
 * Simulates a 3-rotor Enigma (Rotors I, II, III) with Reflector B
 * and an optional plugboard.
 *
 * Key format: "AAA" (3 rotor start positions) or "AAA AB CD" (positions + plugboard pairs)
 *
 * The Enigma is reciprocal: encrypting the ciphertext with the same key produces the plaintext.
 */

const A = 'A'.charCodeAt(0);

// Historical rotor wirings (Wehrmacht Enigma I)
const ROTORS: { wiring: string; notch: string }[] = [
    { wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' }, // Rotor I
    { wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' }, // Rotor II
    { wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' }, // Rotor III
];

const REFLECTOR_B = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';

interface EnigmaState {
    rotorPositions: number[];
    plugboard: Map<number, number>;
}

function parseKey(keyStr: string): EnigmaState {
    const parts = keyStr.toUpperCase().trim().split(/\s+/);
    if (parts.length < 1 || parts[0].length !== 3)
        throw new Error('Key must start with 3 letters for rotor positions (e.g. "AAA" or "AAA AB CD")');

    for (const ch of parts[0]) {
        if (ch < 'A' || ch > 'Z') throw new Error('Rotor positions must be letters A-Z');
    }

    const rotorPositions = [
        parts[0].charCodeAt(0) - A,
        parts[0].charCodeAt(1) - A,
        parts[0].charCodeAt(2) - A,
    ];

    const plugboard = new Map<number, number>();
    for (let i = 1; i < parts.length; i++) {
        const pair = parts[i];
        if (pair.length !== 2) throw new Error(`Plugboard pair "${pair}" must be exactly 2 letters`);
        const a = pair.charCodeAt(0) - A;
        const b = pair.charCodeAt(1) - A;
        if (a < 0 || a > 25 || b < 0 || b > 25)
            throw new Error('Plugboard pairs must be letters A-Z');
        if (plugboard.has(a) || plugboard.has(b))
            throw new Error(`Duplicate plugboard connection for "${pair}"`);
        plugboard.set(a, b);
        plugboard.set(b, a);
    }

    return { rotorPositions, plugboard };
}

function stepRotors(positions: number[]): void {
    // Double stepping: middle rotor steps if it's at its notch, or if right rotor is at its notch
    const middleAtNotch = positions[1] === ROTORS[1].notch.charCodeAt(0) - A;
    const rightAtNotch = positions[2] === ROTORS[2].notch.charCodeAt(0) - A;

    if (middleAtNotch) {
        positions[0] = (positions[0] + 1) % 26;
        positions[1] = (positions[1] + 1) % 26;
    } else if (rightAtNotch) {
        positions[1] = (positions[1] + 1) % 26;
    }
    positions[2] = (positions[2] + 1) % 26;
}

function rotorForward(ch: number, rotorIndex: number, position: number): number {
    const wiring = ROTORS[rotorIndex].wiring;
    const input = (ch + position) % 26;
    const output = wiring.charCodeAt(input) - A;
    return (output - position + 26) % 26;
}

function rotorBackward(ch: number, rotorIndex: number, position: number): number {
    const wiring = ROTORS[rotorIndex].wiring;
    const input = (ch + position) % 26;
    let output = 0;
    for (let i = 0; i < 26; i++) {
        if (wiring.charCodeAt(i) - A === input) {
            output = i;
            break;
        }
    }
    return (output - position + 26) % 26;
}

function reflect(ch: number): number {
    return REFLECTOR_B.charCodeAt(ch) - A;
}

function plugboardSwap(ch: number, plugboard: Map<number, number>): number {
    return plugboard.has(ch) ? plugboard.get(ch)! : ch;
}

function encryptChar(ch: number, positions: number[], plugboard: Map<number, number>): number {
    // Step rotors before encryption
    stepRotors(positions);

    // Plugboard in
    let signal = plugboardSwap(ch, plugboard);

    // Forward through rotors (right to left: III → II → I)
    signal = rotorForward(signal, 2, positions[2]);
    signal = rotorForward(signal, 1, positions[1]);
    signal = rotorForward(signal, 0, positions[0]);

    // Reflector
    signal = reflect(signal);

    // Backward through rotors (left to right: I → II → III)
    signal = rotorBackward(signal, 0, positions[0]);
    signal = rotorBackward(signal, 1, positions[1]);
    signal = rotorBackward(signal, 2, positions[2]);

    // Plugboard out
    signal = plugboardSwap(signal, plugboard);

    return signal;
}

function process(text: string, keyStr: string): string {
    const state = parseKey(keyStr);
    const positions = [...state.rotorPositions];

    return text
        .split('')
        .map((ch) => {
            const upper = ch.toUpperCase();
            if (upper < 'A' || upper > 'Z') return ch;
            const idx = upper.charCodeAt(0) - A;
            const enc = encryptChar(idx, positions, state.plugboard);
            const result = String.fromCharCode(enc + A);
            return ch === upper ? result : result.toLowerCase();
        })
        .join('');
}

// Enigma is reciprocal: encrypt === decrypt
export function encrypt(plaintext: string, key: string): string {
    return process(plaintext, key);
}

export function decrypt(ciphertext: string, key: string): string {
    return process(ciphertext, key);
}
