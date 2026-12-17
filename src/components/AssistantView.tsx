import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Mic,
  MicOff,
  Send,
  Sparkles,
  User,
  Volume2,
} from 'lucide-react';
import { UI_TEXT, t } from '../i18n/translations';
import { QUICK_FARMER_PROMPTS } from '../services/assistantEngine';
import { AppTab, AssistantMessage, Language } from '../types/farm';
import { isSpeechRecognitionSupported, startVoiceRecognition } from '../utils/voice';

interface AssistantViewProps {
  lang: Language;
  messages: AssistantMessage[];
  onSendMessage: (text: string) => void;
  onSpeak: (text: string) => void;
  onNavigate: (tab: AppTab) => void;
}

export const AssistantView: React.FC<AssistantViewProps> = ({
  lang,
  messages,
  onSendMessage,
  onSpeak,
  onNavigate,
}) => {
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const stopMicRef = useRef<(() => void) | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const toggleVoiceInput = () => {
    if (listening) {
      stopMicRef.current?.();
      setListening(false);
      return;
    }

    setMicNote(null);
    if (!isSpeechRecognitionSupported()) {
      setMicNote(
        lang === 'mr'
          ? 'माइक व्हॉइस इनपुट फक्त Chrome/Edge मध्ये चालते. खालील सोपे प्रश्न दाबा किंवा टाइप करा.'
          : lang === 'hi'
            ? 'माइक वॉइस इनपुट Chrome/Edge में चलता है। नीचे दिए आसान सवाल दबाएं या टाइप करें।'
            : 'Voice mic input requires Chrome/Edge. Tap any quick question below or type your question!'
      );
      return;
    }

    setListening(true);
    stopMicRef.current = startVoiceRecognition(
      lang,
      (transcript) => {
        onSendMessage(transcript);
      },
      () => setListening(false),
      (msg) => {
        setMicNote(msg);
        setListening(false);
      }
    );
  };

  return (
    <div className="space-y-5">
      {/* Assistant Header */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
              <Bot className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                {t(UI_TEXT.assistant.title, lang)}
              </h2>
              <p className="text-xs text-slate-600 sm:text-sm">
                {t(UI_TEXT.assistant.subtitle, lang)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold shadow transition cursor-pointer ${
              listening
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-emerald-600 text-white hover:bg-emerald-500'
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {listening
              ? t(UI_TEXT.common.stopListening, lang)
              : t(UI_TEXT.common.speakPrompt, lang)}
          </button>
        </div>

        {micNote && (
          <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 border border-amber-200">
            {micNote}
          </div>
        )}

        {/* Quick Tap Farmer Question Chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_FARMER_PROMPTS[lang].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSendMessage(prompt)}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-emerald-600" />
              {prompt}
            </button>
          ))}
        </div>
      </section>

      {/* Conversation Feed */}
      <section className="glass-panel flex h-[470px] flex-col justify-between rounded-3xl p-4 sm:p-5">
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow">
                    <Bot className="h-5 w-5" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                    isUser
                      ? 'bg-emerald-700 text-white rounded-tr-sm'
                      : 'bg-white/95 text-slate-800 border border-emerald-100 rounded-tl-sm'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                  {!isUser && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSpeak(msg.text)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {t(UI_TEXT.common.listen, lang)}
                      </button>

                      {msg.actions?.map((act, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onNavigate(act.tab)}
                          className="rounded-xl bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          {t(act.label, lang)} →
                        </button>
                      ))}
                    </div>
                  )}

                  <div
                    className={`mt-1 text-[10px] ${
                      isUser ? 'text-emerald-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>

                {isUser && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 shadow">
                    <User className="h-5 w-5" />
                  </div>
                )}
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Chat Input Bar */}
        <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2 border-t border-emerald-100 pt-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t(UI_TEXT.assistant.inputPlaceholder, lang)}
            className="flex-1 rounded-2xl border border-emerald-200 bg-white/95 px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-500 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{t(UI_TEXT.assistant.send, lang)}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
