import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Copy, 
  Check, 
  RefreshCw, 
  Sparkles, 
  Mail, 
  MessageSquare, 
  Clock, 
  ShieldCheck,
  Zap
} from 'lucide-react';
import { transformToPoliteEmail, Tone } from './services/geminiService';

export default function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState<Tone>('formal');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleTransform = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await transformToPoliteEmail(input, tone);
      setOutput(result);
    } catch (err) {
      setError('변환 중 오류가 발생했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tones: { id: Tone; label: string; icon: any }[] = [
    { id: 'formal', label: 'Formal', icon: ShieldCheck },
    { id: 'friendly', label: 'Friendly', icon: MessageSquare },
    { id: 'concise', label: 'Concise', icon: Zap },
    { id: 'urgent', label: 'Urgent', icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-folio-bg selection:bg-black selection:text-white">
      {/* Minimal Header */}
      <header className="sticky top-0 z-50 w-full border-b border-folio-border bg-white/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-16 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-folio-ink rounded flex items-center justify-center text-white">
              <Mail size={18} strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-xl tracking-tight">PoliteAI</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#" className="folio-label hover:text-folio-ink transition-colors">Examples</a>
            <a href="#" className="folio-label hover:text-folio-ink transition-colors">Templates</a>
            <a href="#" className="folio-label text-folio-ink underline underline-offset-4">Studio</a>
          </nav>
          <button className="folio-btn folio-btn-primary !px-6 !py-2 rounded-full">
            Upgrade
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        {/* Hero Section */}
        <section className="max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="folio-title mb-4 leading-[1.1]"
          >
            Turn rough thoughts into <br className="hidden sm:block" />
            <span className="text-zinc-400">polished professional emails.</span>
          </motion.h1>
          <p className="text-lg text-folio-muted max-w-xl">
            A minimalist AI studio to elevate your professional correspondence. 
            Choose your tone and let Gemini handle the rest.
          </p>
        </section>

        {/* Studio Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Input Area */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            <div className="folio-card p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="folio-label">Input Area</span>
                <span className="text-[10px] tabular-nums text-folio-muted">{input.length} characters</span>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Write your casual thoughts here..."
                className="w-full h-48 border-none outline-none resize-none text-base leading-relaxed bg-transparent font-sans"
              />
              <div className="mt-4 pt-4 border-t border-folio-border flex flex-wrap items-center justify-between gap-4">
                <div className="flex bg-zinc-100 p-1 rounded-lg gap-1">
                  {tones.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTone(t.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${
                        tone === t.id 
                          ? 'bg-white text-folio-ink shadow-sm' 
                          : 'text-folio-muted hover:text-folio-ink'
                      }`}
                    >
                      <t.icon size={13} />
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  disabled={loading || !input.trim()}
                  onClick={handleTransform}
                  className="folio-btn folio-btn-primary flex items-center gap-2"
                >
                  {loading ? <RefreshCw size={15} className="animate-spin" /> : <Sparkles size={15} />}
                  {loading ? 'Crafting...' : 'Generate Email'}
                </button>
              </div>
            </div>
            {error && <p className="text-xs text-red-500 font-bold">{error}</p>}
          </section>

          {/* Output Area */}
          <section className="lg:col-span-5 flex flex-col h-full min-h-[400px]">
            <div className="folio-card flex flex-col h-full bg-white relative">
              <div className="p-6 border-b border-folio-border flex items-center justify-between">
                <span className="folio-label flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  Result
                </span>
                {output && (
                  <button 
                    onClick={handleCopy}
                    className="folio-btn folio-btn-secondary !py-1 !px-3 !text-[10px] !uppercase tracking-widest font-bold"
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
              <div className="p-6 flex-grow font-sans text-[15px] leading-relaxed relative">
                <AnimatePresence mode="wait">
                  {!output && !loading ? (
                    <motion.div 
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center opacity-30"
                    >
                      <Mail size={32} className="mb-4" />
                      <p className="text-xs uppercase tracking-widest font-bold">Waiting for input</p>
                    </motion.div>
                  ) : loading ? (
                    <motion.div 
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4 pt-2"
                    >
                      <div className="h-6 bg-zinc-100 rounded w-2/3 animate-pulse" />
                      <div className="space-y-2">
                        <div className="h-3 bg-zinc-50 rounded w-full animate-pulse" />
                        <div className="h-3 bg-zinc-50 rounded w-5/6 animate-pulse" />
                        <div className="h-3 bg-zinc-50 rounded w-full animate-pulse" />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="whitespace-pre-wrap selection:bg-indigo-100"
                    >
                      {output}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="p-4 bg-zinc-50 text-[10px] font-bold text-folio-muted border-t border-folio-border flex justify-between uppercase tracking-widest">
                <span>Model: Gemini Flash</span>
                <span>Latency: ~1.2s</span>
              </div>
            </div>
          </section>
        </div>

        {/* Featured Section (Placeholder Like Fastfolio Examples) */}
        <section className="pt-12 border-t border-folio-border">
          <div className="flex items-center justify-between mb-8">
            <h2 className="folio-label text-folio-ink">Professional Templates</h2>
            <a href="#" className="text-xs font-bold text-folio-muted hover:underline">View all</a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="folio-card p-6 h-48 bg-white hover:border-folio-ink cursor-pointer group transition-all">
                <div className="w-10 h-10 bg-zinc-100 rounded-full mb-4 flex items-center justify-center group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                  <Mail size={18} />
                </div>
                <h3 className="font-bold text-sm mb-1">Business Proposal</h3>
                <p className="text-xs text-folio-muted leading-relaxed">A professional template for reaching out to new clients with confidence.</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-folio-border py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-zinc-900 rounded flex items-center justify-center text-white text-[10px] font-bold">P</div>
            <span className="font-bold text-sm">PoliteAI Labs</span>
          </div>
          <p className="text-[11px] font-medium text-folio-muted uppercase tracking-widest">
            &copy; 2026 Crafted with Gemini
          </p>
        </div>
      </footer>
    </div>
  );
}
