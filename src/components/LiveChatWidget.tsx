import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, 
  X, 
  Send, 
  Sparkles, 
  CheckCheck, 
  Loader2, 
  PhoneCall, 
  Clock,
  HelpCircle
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const LiveChatWidget: React.FC = () => {
  const { 
    chatMessages, 
    sendChatMessage, 
    isChatOpen, 
    setIsChatOpen, 
    isAgentTyping, 
    currentUser 
  } = useStore();

  const [inputVal, setInputVal] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen, isAgentTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    sendChatMessage(inputVal);
    setInputVal('');
  };

  const handleQuickChip = (text: string) => {
    sendChatMessage(text);
  };

  return (
    <>
      {/* Floating Chat Trigger Button */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-18 md:bottom-6 right-4 sm:right-6 z-40 p-3.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white rounded-2xl shadow-xl shadow-sky-500/30 transition-all duration-200 hover:scale-105 active:scale-95 flex items-center gap-2 group"
          aria-label="Buka Live Chat Layanan Pelanggan"
        >
          <div className="relative">
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-blue-900" />
          </div>
          <span className="font-bold text-xs pr-1 hidden group-hover:inline-block sm:inline-block">
            Tanya CS Toko Galas
          </span>
        </button>
      )}

      {/* Floating Chat Box Window */}
      {isChatOpen && (
        <div className="fixed bottom-16 md:bottom-6 right-3 sm:right-6 z-50 w-full sm:w-96 max-w-[calc(100vw-24px)] bg-white dark:bg-[#091528] rounded-3xl border border-sky-200 dark:border-sky-900 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-[#060e1f] via-[#0c2246] to-[#0284c7] text-white flex items-center justify-between border-b border-sky-900/60">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-sky-400 text-slate-950 font-bold flex items-center justify-center text-xs shadow-md">
                  CS
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900" />
              </div>
              <div>
                <h3 className="font-bold text-xs sm:text-sm flex items-center gap-1.5">
                  CS Toko Galas
                </h3>
                <p className="text-[11px] text-sky-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Online & Siap Membantu 24/7
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsChatOpen(false)}
              className="p-1 rounded-full text-sky-200 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick FAQ Chips */}
          <div className="p-2.5 bg-sky-50/50 dark:bg-[#071329] border-b border-sky-100 dark:border-sky-950/60 flex gap-1.5 overflow-x-auto text-[11px] no-scrollbar">
            <button
              onClick={() => handleQuickChip('Cek status pesanan terakhir saya')}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0c182c] text-slate-700 dark:text-slate-200 border border-sky-200 dark:border-sky-800/80 hover:bg-sky-50 whitespace-nowrap"
            >
              📦 Cek Resi Pesanan
            </button>
            <button
              onClick={() => handleQuickChip('Apakah ada promo atau voucher gratis ongkir?')}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0c182c] text-slate-700 dark:text-slate-200 border border-sky-200 dark:border-sky-800/80 hover:bg-sky-50 whitespace-nowrap"
            >
              🎟️ Info Voucher Galas
            </button>
            <button
              onClick={() => handleQuickChip('Bagaimana ketersediaan stok minyak goreng dan kabel listrik?')}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0c182c] text-slate-700 dark:text-slate-200 border border-sky-200 dark:border-sky-800/80 hover:bg-sky-50 whitespace-nowrap"
            >
              ⚡ Tanya Stok Barang
            </button>
          </div>

          {/* Messages Flow Area */}
          <div className="h-[min(18rem,45vh)] sm:h-72 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-[#070e1c] text-xs">
            {chatMessages.map((msg) => {
              const isMe = msg.sender === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl ${
                      isMe
                        ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white font-medium rounded-br-none shadow-sm'
                        : 'bg-white dark:bg-[#0c182c] text-slate-800 dark:text-slate-100 rounded-bl-none border border-sky-100 dark:border-sky-900/60 shadow-sm'
                    }`}
                  >
                    {msg.orderReference && (
                      <span className="block text-[10px] opacity-80 font-mono mb-1">
                        Ref: #{msg.orderReference}
                      </span>
                    )}
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1 font-mono tabular-nums">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {isAgentTyping && (
              <div className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400 text-xs p-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>CS sedang mengetik tanggapan...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-white dark:bg-[#091528] border-t border-sky-100 dark:border-sky-950/80 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ketik pertanyaan untuk CS Toko Galas..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 px-3 py-2 text-xs bg-slate-100 dark:bg-[#0c182c] border-0 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={!inputVal.trim()}
              className="p-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white disabled:opacity-40 transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
};
