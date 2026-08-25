import React, { useState, useRef, useEffect } from 'react';
import { JournalEntry, OnboardingData, ChatMessage } from '../types';
import { MessageSquare, Send, Sparkles, AlertTriangle, ShieldCheck, Heart, PhoneCall, ExternalLink, RefreshCw } from 'lucide-react';
import BreathingPlayer from './BreathingPlayer';

interface CompanionTabProps {
  entries: JournalEntry[];
  profile: OnboardingData;
  chatHistory: ChatMessage[];
  onAddChatMessage: (message: ChatMessage) => void;
  onClearChatHistory: () => void;
  isDarkMode?: boolean;
}

const STARTER_SUGGESTIONS = [
  'My mock scores are stuck. I feel so demotivated...',
  'I feel guilty for taking breaks while peers study 14 hours.',
  'How do I handle the pressure from my parents?',
  'Can you guide me through a quick breathing exercise?',
];

export default function CompanionTab({
  entries,
  profile,
  chatHistory,
  onAddChatMessage,
  onClearChatHistory,
  isDarkMode = true,
}: CompanionTabProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSafetyBanner, setShowSafetyBanner] = useState(false);
  const [safetyDetail, setSafetyDetail] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    // 1. Add User Message to local state
    const userMsgId = 'msg-' + Date.now();
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };
    onAddChatMessage(userMsg);
    setInput('');
    setLoading(true);
    setShowSafetyBanner(false);

    try {
      // 2. Prepare payload
      const historyPayload = chatHistory
        .filter((c) => !c.isSystemWarning)
        .slice(-10) // last 10 messages for context
        .map((c) => ({
          sender: c.sender,
          text: c.text,
        }));

      const response = await fetch('/api/companion-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: textToSend.trim(),
          history: historyPayload,
          entries,
          profile,
        }),
      });

      if (!response.ok) {
        throw new Error('Chat failed');
      }

      const data = await response.json();

      if (data.isUnsafe) {
        // Intercept with Safety Layer immediately
        setShowSafetyBanner(true);
        setSafetyDetail(data.detectedSigns || 'Pattern assessment triggered extreme clinical distress threshold.');
        
        // Add a supportive, non-clinical system warning card to the chat
        const warningMsg: ChatMessage = {
          id: 'safety-' + Date.now(),
          sender: 'companion',
          text: 'SAFEPLAY_INTERCEPT',
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          isSystemWarning: true,
        };
        onAddChatMessage(warningMsg);
      } else {
        // Add normal Companion Message
        const companionMsg: ChatMessage = {
          id: 'msg-' + (Date.now() + 1),
          sender: 'companion',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        };
        onAddChatMessage(companionMsg);
      }
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: 'msg-err-' + Date.now(),
        sender: 'companion',
        text: 'Ah, I had a brief connection glitch, bacha. Let me try reconnecting with our mental models. Make sure your Gemini API key is configured in Secrets!',
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };
      onAddChatMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const getCompanionTagline = () => {
    switch (profile.tone) {
      case 'gentle':
        return 'Care Mode active — Listening warmly 🌸';
      case 'motivational':
        return 'Energy Mode active — Fueling your drive ⚡';
      case 'straight-talk':
        return 'Senior Mode active — Direct & realistic advice 🎯';
      default:
        return 'Companion Online';
    }
  };

  return (
    <div
      className={`flex flex-col h-[620px] rounded-3xl border overflow-hidden animate-fade-in shadow-md transition-all ${
        isDarkMode
          ? 'bg-slate-900/40 backdrop-blur-md border-slate-800'
          : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      {/* Top Banner Status bar */}
      <div
        className={`p-4 border-b flex items-center justify-between transition-all ${
          isDarkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-400 p-0.5 flex items-center justify-center">
              <div
                className={`w-full h-full rounded-full flex items-center justify-center ${
                  isDarkMode ? 'bg-slate-950' : 'bg-white'
                }`}
              >
                <Heart className="w-5 h-5 text-teal-500 animate-pulse" />
              </div>
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full"></span>
          </div>
          <div>
            <div className={`text-sm font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              MindMitra
            </div>
            <div className="text-[10px] text-teal-500 dark:text-teal-400 font-semibold">
              {getCompanionTagline()}
            </div>
          </div>
        </div>

        <button
          onClick={onClearChatHistory}
          className={`text-[10px] font-semibold px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer ${
            isDarkMode
              ? 'text-slate-400 hover:text-rose-400 bg-slate-900 border-slate-800 hover:border-rose-500/20'
              : 'text-slate-600 hover:text-rose-600 bg-white border-slate-200 hover:border-rose-300'
          }`}
        >
          Clear Chat
        </button>
      </div>

      {/* Message list area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {chatHistory.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="p-3.5 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-500">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className={`text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                How's the prep going, {profile.name}?
              </h4>
              <p className={`text-xs max-w-xs leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Whether you got low mock test scores, feel behind your peers, or are just feeling burnt out — let's chat. I'm right here with you in {profile.tone} mode.
              </p>
            </div>
          </div>
        )}

        {chatHistory.map((msg) => {
          if (msg.isSystemWarning) {
            return (
              <div key={msg.id} className="bg-rose-500/10 border border-rose-500/25 p-5 rounded-2xl text-rose-300 space-y-4 animate-fade-in max-w-lg mx-auto">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-rose-500/20 border border-rose-500/30 rounded-xl shrink-0 text-rose-400">
                    <AlertTriangle className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500 dark:text-rose-400">
                      Caring Guardrail Triggered
                    </h4>
                    <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      Hey {profile.name}, we hear you. Competitive exams are extremely tough, but your life, health, and peace of mind are far more important than any scorecard. You don't have to carry this heavy weight alone.
                    </p>
                  </div>
                </div>

                <div
                  className={`p-4 rounded-xl border border-rose-500/20 space-y-3 ${
                    isDarkMode ? 'bg-slate-950/80' : 'bg-white'
                  }`}
                >
                  <p className={`text-[11px] leading-relaxed font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    Please take a moment to step back and connect with a trusted adult, family member, or call these professional student support networks instantly:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {/* Helpline 1: iCall */}
                    <a
                      href="tel:9152987821"
                      className="flex items-center justify-between p-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl transition-all group"
                    >
                      <div className="flex items-center gap-2">
                        <PhoneCall className="w-4 h-4 text-rose-400" />
                        <div className="text-left">
                          <div className="text-[10px] font-bold text-rose-500 dark:text-rose-400 uppercase">iCall Helpline</div>
                          <div className={`text-[11px] font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>9152987821</div>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-rose-400 opacity-50 group-hover:opacity-100" />
                    </a>

                    {/* Helpline 2: Vandrevala */}
                    <a
                      href="tel:18602662345"
                      className="flex items-center justify-between p-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl transition-all group"
                    >
                      <div className="flex items-center gap-2">
                        <PhoneCall className="w-4 h-4 text-rose-400" />
                        <div className="text-left">
                          <div className="text-[10px] font-bold text-rose-500 dark:text-rose-400 uppercase">Vandrevala Foundation</div>
                          <div className={`text-[11px] font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>1860-2662-345</div>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-rose-400 opacity-50 group-hover:opacity-100" />
                    </a>
                  </div>
                </div>
              </div>
            );
          }

          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                  isUser
                    ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-semibold rounded-br-none shadow-teal-500/10'
                    : isDarkMode
                    ? 'bg-slate-950 border border-slate-850 text-slate-200 rounded-bl-none'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-bl-none'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
                <div
                  className={`text-[9px] mt-1.5 text-right font-medium ${
                    isUser ? 'text-teal-950/70' : isDarkMode ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div
              className={`border rounded-2xl rounded-bl-none px-4 py-3.5 flex items-center gap-1.5 ${
                isDarkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Chips */}
      {chatHistory.length < 5 && (
        <div
          className={`px-4 py-2 border-t ${
            isDarkMode ? 'bg-slate-950/20 border-slate-850/40' : 'bg-slate-50/50 border-slate-200'
          }`}
        >
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none snap-x">
            {STARTER_SUGGESTIONS.map((suggestion, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(suggestion)}
                className={`shrink-0 snap-center px-3.5 py-1.5 border text-[10px] font-semibold rounded-xl transition-all cursor-pointer ${
                  isDarkMode
                    ? 'bg-slate-950 hover:bg-slate-900 border-slate-850 text-slate-300 hover:border-teal-500/20'
                    : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700 hover:border-teal-500/40'
                }`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Message Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className={`p-4 border-t flex items-center gap-2 transition-all ${
          isDarkMode ? 'bg-slate-950 border-slate-850' : 'bg-white border-slate-200'
        }`}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Talk to MindMitra in ${profile.tone} mode...`}
          disabled={loading}
          className={`flex-1 rounded-2xl px-4 py-3 text-xs transition-all disabled:opacity-50 focus:outline-none focus:ring-1 focus:ring-teal-500 ${
            isDarkMode
              ? 'bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 focus:border-teal-500'
              : 'bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:border-teal-500'
          }`}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-3 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 disabled:opacity-40 text-slate-950 font-bold rounded-2xl shadow-sm transition-all cursor-pointer flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
