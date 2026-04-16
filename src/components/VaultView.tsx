/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Lock, Unlock, AlertCircle, Clock, Copy, Check, FileText } from 'lucide-react';
import { decrypt } from '../lib/crypto';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function VaultView() {
  const { id } = useParams();
  const [password, setPassword] = useState('');
  const [vault, setVault] = useState<any>(null);
  const [decryptedContent, setDecryptedContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchVault = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'vaults', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          // Check expiry client-side too for better UX
          if (data.expiresAt.toDate() < new Date()) {
            setError('This vault has expired and is no longer available.');
          } else {
            setVault(data);
          }
        } else {
          setError('Vault not found. It may have expired or been deleted.');
        }
      } catch (err) {
        console.error('Error fetching vault:', err);
        setError('Failed to load vault. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchVault();
  }, [id]);

  const handleDecrypt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !vault) return;

    setIsDecrypting(true);
    setError('');
    try {
      const content = await decrypt(
        vault.encryptedData,
        vault.iv,
        vault.salt,
        password
      );
      setDecryptedContent(content);
    } catch (err) {
      setError('Incorrect password. Please try again.');
    } finally {
      setIsDecrypting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(decryptedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-12 h-12 border-4 border-[#e5e5e5] border-t-blue-600 rounded-full animate-spin" />
        <p className="text-[#666] font-medium">Loading secure vault...</p>
      </div>
    );
  }

  if (error && !decryptedContent) {
    return (
      <div className="max-w-md mx-auto bg-card border border-red-900/20 rounded-2xl p-8 text-center shadow-sm">
        <div className="w-16 h-16 bg-red-900/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-text-secondary mb-6">{error}</p>
        <a href="/" className="inline-block px-6 py-3 bg-accent text-black rounded-xl font-bold uppercase tracking-wider text-sm hover:opacity-90 transition-colors">
          Go Home
        </a>
      </div>
    );
  }

  const handleDownload = () => {
    if (!decryptedContent || !vault.isFile) return;
    const link = document.createElement('a');
    link.href = decryptedContent;
    link.download = vault.fileName || 'decrypted-file';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (decryptedContent) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl mx-auto space-y-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent/10 text-accent rounded-full flex items-center justify-center">
              <Unlock size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Vault Decrypted</h2>
              <p className="text-xs text-text-secondary">This data is only visible to you.</p>
            </div>
          </div>
          <div className="flex gap-2">
            {vault.isFile ? (
              <button 
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 py-2 bg-accent text-black rounded-xl text-sm font-bold uppercase tracking-wider hover:opacity-90 transition-colors"
              >
                <FileText size={16} />
                Download File
              </button>
            ) : (
              <button 
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-xl text-sm font-bold uppercase tracking-wider text-text-secondary hover:text-white transition-colors"
              >
                {copied ? <Check size={16} className="text-accent" /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Content'}
              </button>
            )}
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm overflow-auto max-h-[70vh]">
          {vault.isFile ? (
            <div className="flex flex-col items-center justify-center py-12 gap-6">
              <div className="w-24 h-24 bg-accent/10 text-accent rounded-3xl flex items-center justify-center">
                <FileText size={48} />
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-white">{vault.fileName}</p>
                <p className="text-sm text-text-secondary">{vault.fileType}</p>
              </div>
              <button 
                onClick={handleDownload}
                className="px-8 py-3 bg-accent text-black rounded-xl font-extrabold uppercase tracking-wider hover:opacity-90 transition-all"
              >
                Download Decrypted File
              </button>
            </div>
          ) : (
            <pre className="font-mono text-sm whitespace-pre-wrap break-words leading-relaxed text-white">
              {decryptedContent}
            </pre>
          )}
        </div>

        <div className="flex items-center justify-center gap-4 text-xs text-text-secondary">
          <div className="flex items-center gap-1.5">
            <Clock size={12} />
            <span>Expires: {vault.expiresAt.toDate().toLocaleString()}</span>
          </div>
          <div className="w-1 h-1 bg-border rounded-full" />
          <p>Data will be permanently deleted after expiry.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-8 shadow-[0_40px_100px_rgba(0,0,0,0.5)]"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Secure Vault</h2>
          <p className="text-text-secondary mt-2">This vault is encrypted. Enter the passcode to unlock the contents.</p>
        </div>

        <form onSubmit={handleDecrypt} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-text-secondary uppercase tracking-widest">Passcode</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter the vault password"
              className="w-full p-4 bg-input border border-border rounded-xl outline-none focus:border-accent transition-colors text-white"
              required
              autoFocus
            />
          </div>

          {error && (
            <div className="p-3 bg-red-900/10 border border-red-900/20 rounded-xl text-red-500 text-xs flex items-center gap-2">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isDecrypting || !password}
            className="w-full py-4 bg-accent hover:opacity-90 disabled:opacity-30 text-black font-extrabold rounded-xl shadow-[0_10px_30px_rgba(0,245,255,0.2)] transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-sm"
          >
            {isDecrypting ? (
              <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              <>
                <Unlock size={18} />
                Unlock Vault
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-border text-center">
          <p className="text-[10px] text-accent uppercase tracking-widest font-bold">Security Guarantee</p>
          <p className="text-xs text-text-secondary mt-2">Decryption happens entirely in your browser. Your password is never sent to our servers.</p>
        </div>
      </motion.div>
    </div>
  );
}
