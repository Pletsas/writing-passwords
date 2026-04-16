/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Utility for client-side encryption using Web Crypto API.
 * Implements AES-GCM with PBKDF2 for key derivation.
 */

const ITERATIONS = 100000;
const KEY_LENGTH = 256;
const ALGORITHM = 'AES-GCM';

/**
 * Derives a cryptographic key from a password and salt.
 */
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: ALGORITHM, length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts a string payload using a password.
 */
export async function encrypt(payload: string, password: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(payload);
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const key = await deriveKey(password, salt);
  const encryptedContent = await window.crypto.subtle.encrypt(
    { name: ALGORITHM, iv },
    key,
    data
  );

  return {
    encryptedData: btoa(String.fromCharCode(...new Uint8Array(encryptedContent))),
    iv: btoa(String.fromCharCode(...iv)),
    salt: btoa(String.fromCharCode(...salt)),
  };
}

/**
 * Decrypts a base64 payload using a password.
 */
export async function decrypt(
  encryptedDataB64: string,
  ivB64: string,
  saltB64: string,
  password: string
): Promise<string> {
  const encryptedData = Uint8Array.from(atob(encryptedDataB64), (c) => c.charCodeAt(0));
  const iv = Uint8Array.from(atob(ivB64), (c) => c.charCodeAt(0));
  const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));

  const key = await deriveKey(password, salt);

  try {
    const decryptedContent = await window.crypto.subtle.decrypt(
      { name: ALGORITHM, iv },
      key,
      encryptedData
    );
    return new TextDecoder().decode(decryptedContent);
  } catch (e) {
    throw new Error('Invalid password or corrupted data');
  }
}
