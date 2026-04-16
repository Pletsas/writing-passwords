/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Lock, Share2, Copy, Check, Clock, FileText, Upload } from 'lucide-react';
import { encrypt } from '../lib/crypto';
import { db } from '../firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

export default function VaultForm() {
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [expiry, setExpiry] = useState('24h');
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [vaultUrl, setVaultUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 1024 * 1024) {
        alert('File size exceeds 1MB limit for this demo.');
        return;
      }
      setFile(selectedFile);
      setContent(''); // Clear text if file is selected
    }
  };

  const handleEncrypt = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!content && !file) || !password) return;

    setIsEncrypting(true);
    try {
      let payload = content;
      let isFile = false;
      let fileName = '';
      let fileType = '';

      if (file) {
        isFile = true;
        fileName = file.name;
        fileType = file.type;
        const reader = new FileReader();
        payload = await new Promise((resolve) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
      }

      const { encryptedData, iv, salt } = await encrypt(payload, password);
      
      const expiryDate = new Date();
      if (expiry === '1h') expiryDate.setHours(expiryDate.getHours() + 1);
      else if (expiry === '24h') expiryDate.setHours(expiryDate.getHours() + 24);
      else if (expiry === '7d') expiryDate.setDate(expiryDate.getDate() + 7);

      const docRef = await addDoc(collection(db, 'vaults'), {
        encryptedData,
        iv,
        salt,
        expiresAt: Timestamp.fromDate(expiryDate),
        createdAt: Timestamp.now(),
        isFile,
        fileName: isFile ? fileName : null,
        fileType: isFile ? fileType : null,
      });

      const url = `${window.location.origin}/v/${docRef.id}`;
      setVaultUrl(url);
    } catch (error) {
      console.error('Encryption failed:', error);
      alert('Failed to encrypt and save. Please try again.');
    } finally {
      setIsEncrypting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(vaultUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (vaultUrl) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto bg-card border border-border rounded-3xl p-10 shadow-[0_40px_100px_rgba(0,0,0,0.5)]"
      >
        <div className="flex flex-col items-center text-center gap-8">
          <div className="w-20 h-20 bg-accent/10 text-accent rounded-full flex items-center justify-center">
            <Check size={40} />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Vault Created Successfully</h2>
            <p className="text-text-secondary mt-3">Share this link with your recipient. They will need the password to decrypt it.</p>
          </div>
          
          <div className="w-full flex items-center gap-3 p-5 bg-input border border-border rounded-xl">
            <input 
              readOnly 
              value={vaultUrl} 
              className="bg-transparent border-none outline-none flex-1 font-mono text-sm text-white"
            />
            <button 
              onClick={copyToClipboard}
              className="p-2.5 hover:bg-white/5 rounded-lg transition-colors text-text-secondary hover:text-white"
            >
              {copied ? <Check size={20} className="text-accent" /> : <Copy size={20} />}
            </button>
          </div>

          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-accent bg-accent/5 px-4 py-2 rounded-full">
            <Clock size={12} />
            <span>Expires in {expiry === '1h' ? '1 hour' : expiry === '24h' ? '24 hours' : '7 days'}</span>
          </div>

          <button 
            onClick={() => { setVaultUrl(''); setContent(''); setPassword(''); setFile(null); }}
            className="text-sm font-bold text-text-secondary hover:text-white transition-colors uppercase tracking-wider"
          >
            Create another vault
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-16 items-center min-h-[70vh]">
      <div className="hero-section">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[72px] leading-[0.95] font-extrabold tracking-[-0.04em] text-white mb-6"
        >
          Secure.<br />Invisible.<br />Ephemeral.
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg leading-relaxed text-text-secondary max-w-[440px] mb-10"
        >
          High-performance zero-knowledge vault. Your data is encrypted locally with AES-256 before it ever hits our servers. Share securely, expire automatically.
        </motion.p>
        
        <div className="flex gap-8">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.1em] text-accent font-bold">Architecture</span>
            <span className="text-sm font-medium">End-to-End Encrypted</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.1em] text-accent font-bold">Persistence</span>
            <span className="text-sm font-medium">24h Auto-Deletion</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.1em] text-accent font-bold">Privacy</span>
            <span className="text-sm font-medium">No Account Required</span>
          </div>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="vault-card bg-card border border-border rounded-[24px] p-10 shadow-[0_40px_100px_rgba(0,0,0,0.5)]"
      >
        <form onSubmit={handleEncrypt} className="space-y-6">
          <div className="space-y-2.5">
            <label className="block text-[12px] font-semibold text-text-secondary uppercase tracking-[0.05em]">
              Your Secret Payload (Text or Drag File)
            </label>
            <div className="bg-input border border-border rounded-xl p-1 focus-within:border-accent transition-colors relative">
              {file ? (
                <div className="h-[180px] flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 bg-accent/10 text-accent rounded-xl flex items-center justify-center">
                    <FileText size={24} />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-sm text-white">{file.name}</p>
                    <p className="text-[10px] text-text-secondary">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-[10px] text-red-500 font-bold uppercase tracking-wider hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Paste sensitive information, access keys, or notes here..."
                  className="w-full h-[180px] p-4 bg-transparent border-none outline-none resize-none font-mono text-sm text-white placeholder:text-text-secondary/30"
                  required={!file}
                />
              )}
              
              <div className="absolute bottom-3 right-3">
                <label className="cursor-pointer p-2 bg-card border border-border rounded-lg hover:border-accent transition-colors shadow-sm flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-text-secondary hover:text-white">
                  <Upload size={12} />
                  Upload
                  <input type="file" className="hidden" onChange={handleFileChange} />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-[12px] font-semibold text-text-secondary uppercase tracking-[0.05em]">
              Access Passphrase
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="e.g. ••••••••••••••••"
              className="w-full p-4 bg-input border border-border rounded-xl outline-none focus:border-accent transition-colors text-white placeholder:text-text-secondary/30"
              required
            />
          </div>

          <div className="space-y-2.5">
            <label className="block text-[12px] font-semibold text-text-secondary uppercase tracking-[0.05em]">
              Expiration
            </label>
            <div className="grid grid-cols-3 gap-3">
              {['1h', '24h', '7d'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setExpiry(t)}
                  className={`py-2.5 text-[11px] font-bold uppercase tracking-wider rounded-xl border transition-all ${
                    expiry === t 
                      ? 'bg-accent border-accent text-black' 
                      : 'bg-input border-border text-text-secondary hover:border-accent hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isEncrypting || (!content && !file) || !password}
            className="w-full py-4 bg-accent hover:opacity-90 disabled:opacity-30 text-black font-extrabold rounded-xl shadow-[0_10px_30px_rgba(0,245,255,0.2)] transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-sm"
          >
            {isEncrypting ? (
              <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              <>
                <Share2 size={18} />
                Encrypt & Generate Link
              </>
            )}
          </button>

          <div className="pt-6 border-t border-border flex justify-between items-center">
            <div className="flex items-center gap-2 text-[11px] text-text-secondary">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
              Local Encryption Active
            </div>
            <div className="text-[11px] text-text-secondary opacity-50">
              WebCrypto API (v2.4)
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
