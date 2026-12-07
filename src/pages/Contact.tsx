import { Mail, Send, Link as LinkIcon, Terminal, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import Scroll3DExperience from '../components/Scroll3DExperience';
import { usePortfolio } from '../context/PortfolioContext';

export default function Contact() {
  const { data: portfolioData, sendMessage } = usePortfolio();
  const TO_EMAIL = portfolioData.profile?.email || 'tonyjoyjp@gmail.com';
  const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim();
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorText, setErrorText] = useState('Message could not be sent.');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.stopPropagation();

    const name = nameInput.trim();
    const email = emailInput.trim();
    const message = messageInput.trim();

    if (!name || !email || !message) {
      setErrorText('Please fill in all required fields.');
      setStatus('error');
      return;
    }

    setStatus('sending');
    setErrorText('');

    // 1. Always persist to backend database
    const backendResult = await sendMessage(name, email, message);

    // 2. If Web3Forms key is provided, also relay email
    let web3Success = true;
    let web3Error = '';
    if (WEB3FORMS_KEY) {
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            name,
            email,
            message,
            subject: 'New portfolio message from Tony Joy website',
            from_name: 'Tony Joy Portfolio',
            botcheck: '',
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || (json && json.success === false)) {
          web3Success = false;
          web3Error = json?.message || `Web3Forms rejected the request (HTTP ${res.status})`;
          console.error('Web3Forms relay error:', web3Error, json);
        }
      } catch (err: any) {
        web3Success = false;
        web3Error = err?.message || 'Network error reaching Web3Forms.';
        console.warn('Web3Forms relay error:', err);
      }
    }

    if (backendResult.success && web3Success) {
      setNameInput('');
      setEmailInput('');
      setMessageInput('');
      setStatus('success');
    } else if (backendResult.success && !web3Success) {
      setNameInput('');
      setEmailInput('');
      setMessageInput('');
      setErrorText(`Saved to backend, but email relay failed: ${web3Error}`);
      setStatus('error');
    } else {
      setErrorText(backendResult.message || web3Error || 'Failed to submit message.');
      setStatus('error');
    }
  }

  return (
    <main id="contact" className="pt-24 pb-24 max-w-[1200px] mx-auto px-4 sm:px-8">
      <div className="grid lg:grid-cols-2 gap-16 items-start">
        {/* Contact Info */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <span className="text-primary font-display text-xs font-semibold uppercase tracking-[0.2em] block">Get In Touch</span>
            <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight tracking-tight">Let's build something extraordinary.</h1>
            <p className="text-secondary text-base font-sans leading-relaxed max-w-xl">
              I am open to AI/ML engineering and full-stack development opportunities. Reach out for collaboration, internships, or entry-level roles.
            </p>
          </div>

          <div className="space-y-6">
            <a 
              className="group flex items-center gap-4 p-4 rounded-2xl hover:bg-white dark:hover:bg-gray-800 hover:shadow-md transition-all border border-transparent hover:border-gray-100 dark:hover:border-gray-700 w-fit" 
              href={`mailto:${TO_EMAIL}`}
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-inner">
                <Mail size={22} />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Email Me</p>
                <p className="text-lg font-display font-bold text-gray-900 dark:text-white">{TO_EMAIL}</p>
              </div>
            </a>

            <a
              className="group flex items-center gap-4 p-4 rounded-2xl hover:bg-white dark:hover:bg-gray-800 hover:shadow-md transition-all border border-transparent hover:border-gray-100 dark:border-gray-700 w-fit"
              href="tel:+917902584101"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-inner">
                <Terminal size={22} />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Call</p>
                <p className="text-lg font-display font-bold text-gray-900 dark:text-white">+91 7902584101</p>
              </div>
            </a>

            <div className="flex gap-4 pt-2">
              <a className="w-12 h-12 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-primary hover:text-white transition-all shadow-sm border border-gray-100 dark:border-gray-700 active:scale-95" href="https://linkedin.com/in/tonyjoy03" target="_blank" rel="noreferrer" title="LinkedIn Profile">
                <LinkIcon size={20} />
              </a>
              <a className="w-12 h-12 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-primary hover:text-white transition-all shadow-sm border border-gray-100 dark:border-gray-700 active:scale-95" href={`mailto:${TO_EMAIL}`} title="Send Email">
                <Terminal size={20} />
              </a>
            </div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Scroll3DExperience variant="compact" />
          </motion.div>
        </motion.div>

        {/* Contact Form */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 p-8 sm:p-10 rounded-3xl soft-card-shadow border border-gray-100 dark:border-gray-700"
        >
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="font-display font-bold text-gray-700 dark:text-gray-300 text-xs tracking-wide uppercase" htmlFor="name">Full Name</label>
              <input 
                className="w-full p-4 bg-surface-container-low dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-all font-sans placeholder:text-gray-400" 
                id="name" 
                name="name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="John Doe" 
                type="text" 
                required
              />
            </div>
            
            <div className="space-y-2">
              <label className="font-display font-bold text-gray-700 dark:text-gray-300 text-xs tracking-wide uppercase" htmlFor="email">Email Address</label>
              <input 
                className="w-full p-4 bg-surface-container-low dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-all font-sans placeholder:text-gray-400" 
                id="email" 
                name="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="john@example.com" 
                type="email" 
                required
              />
            </div>

            <div className="space-y-2">
              <label className="font-display font-bold text-gray-700 dark:text-gray-300 text-xs tracking-wide uppercase" htmlFor="message">Message</label>
              <textarea 
                className="w-full p-4 bg-surface-container-low dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-all font-sans placeholder:text-gray-400 resize-none" 
                id="message" 
                name="message"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Tell me about your project..." 
                rows={5} 
                required
              />
            </div>

            {!WEB3FORMS_KEY && (
              <p className="text-xs text-secondary">
                Messages are saved to the backend. Set <code className="font-mono">VITE_WEB3FORMS_ACCESS_KEY</code> in <code className="font-mono">.env</code> to also enable Web3Forms email delivery to {TO_EMAIL}.
              </p>
            )}

            {status === 'success' && (
              <p className="text-sm font-medium text-green-600">Your message has been sent successfully.</p>
            )}

            {status === 'error' && (
              <p className="text-sm font-medium text-red-600">{errorText}</p>
            )}

            <button type="submit" disabled={status === 'sending'} className="w-full bg-primary-container text-white py-4 rounded-xl font-display font-bold hover:bg-primary shadow-lg shadow-blue-600/10 hover:shadow-blue-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer">
              {status === 'sending' ? 'Sending...' : 'Send Message'}
              <Send size={18} />
            </button>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
