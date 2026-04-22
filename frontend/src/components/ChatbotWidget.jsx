import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { api, formatApiError } from "@/lib/api";

const WELCOME = "Hi! I can help you find the best MCA colleges in Mumbai based on your MAH MCA CET expected score or budget. What are your criteria?";

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ sender: "advisor", text: WELCOME }]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, loading]);

  async function send() {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setMsgs((m) => [...m, { sender: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const { data } = await api.post("/chat/advisor", { message: text, session_id: sessionId });
      setSessionId(data.session_id);
      setMsgs((m) => [...m, { sender: "advisor", text: data.reply }]);
    } catch (e) {
      setMsgs((m) => [...m, { sender: "advisor", text: `Sorry, I had trouble replying: ${formatApiError(e)}` }]);
    } finally { setLoading(false); }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 rounded-full bg-[#DDD6FE] brutal p-4 hover:-translate-y-1 hover:shadow-[6px_6px_0_#0f172a] transition-all"
        data-testid="chatbot-open-btn"
        aria-label="Open AI advisor"
      >
        <MessageCircle size={26} strokeWidth={2.5} />
      </button>

      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[94vw] max-w-md h-[82vh] max-h-[640px] flex flex-col bg-white brutal rounded-2xl overflow-hidden" data-testid="chatbot-panel">
          <div className="flex items-center justify-between px-4 py-3 bg-[#DDD6FE] border-b-2 border-slate-900">
            <div className="flex items-center gap-2">
              <Sparkles size={18} strokeWidth={2.5} />
              <div>
                <div className="font-black text-sm tracking-tight">CollegeLens Advisor</div>
                <div className="text-xs text-slate-700">AI-powered • Claude Sonnet 4.5</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-white/60" data-testid="chatbot-close-btn">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]" data-testid="chatbot-messages">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed whitespace-pre-wrap brutal-sm ${
                    m.sender === "user" ? "bg-[#FEF08A]" : "bg-white"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start"><div className="bg-white brutal-sm px-3 py-2 rounded-xl">
                <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
              </div></div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-3 border-t-2 border-slate-900 bg-white flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Budget, score, city, course…"
              className="flex-1 px-3 py-2 border-2 border-slate-900 rounded-xl outline-none focus:ring-4 focus:ring-[#DDD6FE] text-sm"
              data-testid="chatbot-input"
            />
            <button
              onClick={send}
              disabled={loading}
              className="px-3 py-2 rounded-xl bg-[#0F172A] text-white brutal-sm disabled:opacity-50"
              data-testid="chatbot-send-btn"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
