import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Warm greetings! I am your MindEase Sanctuary Guide. I am here to listen, answer your therapy questions, and guide you toward inner peace. How can I support your heart and mind today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg = {
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      let botReply = '';
      const lower = query.toLowerCase();

      if (lower.includes('book') || lower.includes('appointment') || lower.includes('schedule')) {
        botReply = "I can gladly guide you to schedule a private consultation. We provide both calming in-person sanctuary sessions and secure online video appointments. Click 'Book a Session' in the menu to get started.";
      } else if (lower.includes('doctor') || lower.includes('therapist') || lower.includes('specialist')) {
        botReply = "Our compassionate clinical guides include Dr. Emily Chen (Anxiety & Burnout), Dr. Marcus Johnson (Couples & Relationships), and Sarah Williams (Trauma & Emotional Restoration). You can read their profiles on our Therapists page.";
      } else if (lower.includes('anxiety') || lower.includes('stress') || lower.includes('panic') || lower.includes('overwhelm')) {
        botReply = "Pause gently with me. Inhale slowly for 4 seconds... hold for 4... and softly exhale. You are safe in this moment. Our evidence-based CBT and mindfulness therapies can help you find steady calm.";
      } else if (lower.includes('cost') || lower.includes('fee') || lower.includes('insurance') || lower.includes('price')) {
        botReply = "MindEase offers transparent session pricing and flexible care options. Please reach out to our intake team via the Contact page for details.";
      } else if (lower.includes('hours') || lower.includes('open') || lower.includes('location')) {
        botReply = `Our sanctuary is open ${SITE_CONFIG.contact.hoursWeekday}, and ${SITE_CONFIG.contact.hoursWeekend}.`;
      } else if (lower.includes('crisis') || lower.includes('help') || lower.includes('suicide') || lower.includes('emergency')) {
        botReply = `If you are in acute distress or need immediate support, please call ${SITE_CONFIG.crisisHelpline.name} at ${SITE_CONFIG.crisisHelpline.number} (or ${SITE_CONFIG.crisisHelpline.tollFree}). Support is free, confidential, and available 24/7.`;
      } else {
        botReply = "Thank you for sharing your thoughts. At MindEase Sanctuary, you never have to carry your journey alone. Explore our mindful guides, therapeutic services, or book a session whenever you feel ready.";
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: botReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <>
      {/* Floating launcher button — kept 16px inside viewport with high z-index */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 sm:bottom-4 right-4 z-[70] w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white flex items-center justify-center shadow-xl shadow-dustyRose/40 hover:scale-105 active:scale-95 transition-all group cursor-pointer"
          aria-label="Open MindEase Support Chat"
        >
          <MessageSquare aria-hidden="true" className="w-5 h-5 sm:w-6 sm:h-6 group-hover:rotate-6 transition-transform" />
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white dark:border-[#140b12]"
          />
        </button>
      )}

      {/* Chat Window modal — stays 16px inside viewport at 360px, 768px, and 1280px */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="MindEase Sanctuary Guide Chat"
          className="fixed bottom-4 right-4 left-4 sm:left-auto z-[70] w-auto sm:w-[400px] max-w-[calc(100vw-2rem)] h-[min(520px,calc(100vh-2rem))] bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/30 rounded-3xl shadow-2xl shadow-dustyRose/20 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#fbf4f2] dark:bg-[#251222] p-4 border-b border-[#ecd8d4] dark:border-pink-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#faecea] dark:bg-[#2a1725] border border-[#e3c3bd] dark:border-pink-500/30 flex items-center justify-center text-[#8f2940] dark:text-rose-200 shadow-sm">
                <Sparkles aria-hidden="true" className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-editorial text-base italic text-stone-900 dark:text-rose-100 font-semibold leading-tight">
                  MindEase Sanctuary Guide
                </h2>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-medium">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Online &amp; Listening
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
              aria-label="Close MindEase Support Chat"
            >
              <X aria-hidden="true" className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Guidance Chips */}
          <div className="bg-[#fdf9f7] dark:bg-[#1a0f18] px-3 py-2 border-b border-[#ecd8d4] dark:border-pink-500/10 flex gap-1.5 overflow-x-auto text-xs whitespace-nowrap scrollbar-none">
            <button
              type="button"
              onClick={() => handleSend('How can I book a session?')}
              className="px-2.5 py-1 rounded-full bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 hover:bg-[#f5d5d1] transition-colors border border-[#e3c3bd] dark:border-pink-500/30 cursor-pointer font-medium"
            >
              <span aria-hidden="true">🗓️ </span>Book Session
            </button>
            <button
              type="button"
              onClick={() => handleSend('Help with feeling anxious')}
              className="px-2.5 py-1 rounded-full bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 hover:bg-[#f5d5d1] transition-colors border border-[#e3c3bd] dark:border-pink-500/30 cursor-pointer font-medium"
            >
              <span aria-hidden="true">🌸 </span>Calm Anxiety
            </button>
            <button
              type="button"
              onClick={() => handleSend('Meet your therapists')}
              className="px-2.5 py-1 rounded-full bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 hover:bg-[#f5d5d1] transition-colors border border-[#e3c3bd] dark:border-pink-500/30 cursor-pointer font-medium"
            >
              <span aria-hidden="true">👩‍⚕️ </span>Meet Guides
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-white dark:bg-[#160b1e]">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-dustyRose text-white rounded-tr-none shadow-sm shadow-dustyRose/20'
                      : 'bg-[#faecea] dark:bg-[#261322] text-stone-900 dark:text-stone-200 rounded-tl-none border border-[#e3c3bd] dark:border-pink-500/20'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span
                    className={`block text-[10px] mt-1 text-right ${
                      msg.sender === 'user' ? 'text-rose-100' : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start" aria-live="polite" aria-label="Guide is typing">
                <div className="bg-[#faecea] dark:bg-[#261322] px-4 py-2.5 rounded-2xl rounded-tl-none border border-[#e3c3bd] dark:border-pink-500/20 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-dustyRose animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-dustyRose animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <span className="w-2 h-2 rounded-full bg-dustyRose animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-[#fbf4f2] dark:bg-[#1e111b] border-t border-[#ecd8d4] dark:border-pink-500/20 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask a question or share how you feel"
              placeholder="Ask a question or share how you feel..."
              className="flex-1 bg-white dark:bg-[#261322] text-stone-900 dark:text-stone-100 placeholder-stone-500 text-sm px-3.5 py-2.5 rounded-full border border-[#e3c3bd] dark:border-pink-500/30 focus:outline-none focus:border-dustyRose transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="w-9 h-9 rounded-full bg-dustyRose hover:bg-dustyRose-hover disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all shadow-sm shrink-0 cursor-pointer"
              aria-label="Send message"
            >
              <Send aria-hidden="true" className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatbotWidget;
