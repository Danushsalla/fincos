import React, { useEffect, useRef, useState } from 'react';
import { Send, Bot, User, Sparkles, Cpu, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { api } from '../api';
import { formatINR } from '../utils/format';

const QUICK_PROMPTS = [
  'Where am I spending the most?',
  'How can I save ₹2,000 next month?',
  'Am I spending too much on food?',
  'What is my biggest financial weakness?',
  'Why did I get this financial personality?',
];

function formatMessageText(text) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={idx} className="font-semibold text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </p>
    );
  });
}

export default function MoodMateChat({ data }) {
  const summary = data?.analysis?.summary || {};
  const personality = data?.analysis?.personality || {};
  const moodScore = data?.analysis?.mood_score || {};
  const geminiConfigured = Boolean(data?.gemini_configured);

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm **MoodMate**, your Live AI Financial Therapist. Type or tap the **Mic** to talk with me—I'll stream insights grounded in your real ₹ transactions.",
      mode: geminiConfigured ? 'gemini' : 'rule_based',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceReply, setVoiceReply] = useState(false);
  const [activeMode, setActiveMode] = useState(geminiConfigured ? 'gemini' : 'rule_based');

  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

  const speakText = (rawText) => {
    if (!voiceReply || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const clean = rawText.replace(/\*\*/g, '').replace(/[•*]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.03;
    utter.pitch = 1.0;
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg = { role: 'user', content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, { role: 'assistant', content: '', streaming: true }]);
    setInput('');
    setSending(true);

    let fullReply = '';
    try {
      await api.streamChat(trimmed, nextHistory, {
        onMeta: (meta) => {
          if (meta.mode) setActiveMode(meta.mode);
        },
        onDelta: (chunk) => {
          fullReply += chunk;
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last?.role === 'assistant') {
              updated[updated.length - 1] = { ...last, content: fullReply, streaming: true };
            }
            return updated;
          });
        },
        onDone: () => {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last?.role === 'assistant') {
              updated[updated.length - 1] = { ...last, streaming: false };
            }
            return updated;
          });
        },
      });
      if (fullReply) speakText(fullReply);
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: `Sorry, I hit a snag: ${err.message}`,
          streaming: false,
        };
        return updated;
      });
    } finally {
      setSending(false);
    }
  };

  const toggleListening = () => {
    if (!speechSupported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    let finalTranscript = '';
    rec.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += transcript;
        else interim += transcript;
      }
      setInput(finalTranscript || interim);
    };
    rec.onend = () => {
      setListening(false);
      if (finalTranscript.trim()) {
        sendMessage(finalTranscript.trim());
      }
    };
    rec.onerror = () => setListening(false);

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Context Sidebar */}
      <div className="glass-card rounded-3xl p-6 lg:col-span-4 space-y-5 h-fit">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">MoodMate AI</h2>
              <p className="text-xs text-slate-400">Live Voice &amp; Text Therapist</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (voiceReply) window.speechSynthesis?.cancel?.();
              setVoiceReply((v) => !v);
            }}
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
              voiceReply
                ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-white'
            }`}
            title="Toggle spoken voice replies"
          >
            {voiceReply ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{voiceReply ? 'Voice On' : 'Muted'}</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs flex items-center gap-2.5">
          <Cpu className="h-4 w-4 text-cyan-400 shrink-0" />
          <div>
            <div className="font-medium text-slate-200 flex items-center gap-2">
              {activeMode === 'gemini' ? 'Gemini Live Stream Active' : 'Smart Behavioral Engine'}
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-[11px] text-slate-400">
              {activeMode === 'gemini'
                ? 'Real-time streaming powered by Gemini + live ₹ context'
                : 'Instant rule-based streaming fallback'}
            </div>
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
            Live Context MoodMate Reads
          </div>
          <div className="flex justify-between rounded-xl bg-slate-900/70 px-3 py-2">
            <span className="text-slate-400">Personality</span>
            <span className="font-semibold text-violet-300">{personality.hybrid_label || 'N/A'}</span>
          </div>
          <div className="flex justify-between rounded-xl bg-slate-900/70 px-3 py-2">
            <span className="text-slate-400">Mood Score</span>
            <span className="font-mono-num font-semibold text-emerald-300">{moodScore.score || 0}/100</span>
          </div>
          <div className="flex justify-between rounded-xl bg-slate-900/70 px-3 py-2">
            <span className="text-slate-400">Monthly Spend</span>
            <span className="font-mono-num font-semibold text-white">{formatINR(summary.total_expenses)}</span>
          </div>
          <div className="flex justify-between rounded-xl bg-slate-900/70 px-3 py-2">
            <span className="text-slate-400">Savings Rate</span>
            <span className="font-mono-num font-semibold text-cyan-300">{summary.savings_percentage || 0}%</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
            Try Asking
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                disabled={sending}
                className="text-left rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-[11px] text-slate-300 hover:border-violet-400 hover:text-white transition cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Window */}
      <div className="glass-card rounded-3xl lg:col-span-8 flex flex-col h-[640px] overflow-hidden">
        <div className="border-b border-slate-800/80 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Sparkles className="h-4 w-4 text-violet-400" />
            <span>Live streaming guidance grounded in your actual spending</span>
          </div>
          {listening && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-3 py-1 text-[11px] font-medium text-rose-300 animate-pulse">
              Listening... speak now
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div key={idx} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-600/30 border border-violet-500/40 text-violet-300 mt-0.5">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm space-y-1.5 ${
                    isUser
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-br-sm'
                      : 'border border-slate-800 bg-slate-900/80 text-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.content ? formatMessageText(msg.content) : (
                    <span className="text-slate-400 italic">Thinking...</span>
                  )}
                  {msg.streaming && (
                    <span className="inline-block h-3 w-1.5 bg-cyan-400 animate-pulse ml-1 align-middle" />
                  )}
                </div>
                {isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 mt-0.5">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-slate-800/80 p-4 flex items-center gap-2.5 bg-slate-950/40"
        >
          {speechSupported && (
            <button
              type="button"
              onClick={toggleListening}
              disabled={sending}
              className={`rounded-xl border p-3 transition cursor-pointer ${
                listening
                  ? 'border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse'
                  : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-violet-400 hover:text-white'
              }`}
              title="Speak to MoodMate"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          )}
          <input
            type="text"
            placeholder={listening ? 'Listening to your voice...' : 'Ask MoodMate about your spending, personality, or savings plan...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-xl border border-slate-700/80 bg-slate-900/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:opacity-95 transition cursor-pointer disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
