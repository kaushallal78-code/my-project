import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { toast } from "sonner";

export default function ConsultantChat() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get(`/bookings/${bookingId}/messages`).then(({ data }) => {
      setBooking(data.booking); setMessages(data.messages);
    });
  }, [bookingId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, sending]);

  async function send() {
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput(""); setSending(true);
    // Optimistic
    setMessages((m) => [...m, { id: `tmp-${Date.now()}`, sender: "user", text, created_at: new Date().toISOString() }]);
    try {
      const { data } = await api.post("/bookings/messages", { booking_id: bookingId, text });
      setMessages((m) => {
        const next = m.filter((x) => !String(x.id).startsWith("tmp-"));
        next.push(data.user_message);
        if (data.consultant_reply) next.push(data.consultant_reply);
        return next;
      });
    } catch (e) { toast.error(formatApiError(e)); }
    finally { setSending(false); }
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-6" data-testid="consultant-chat-page">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-bold mb-4"><ArrowLeft size={16} /> Back to dashboard</Link>
      <div className="brutal rounded-3xl bg-white overflow-hidden flex flex-col h-[76vh]">
        <div className="p-4 border-b-2 border-slate-900 bg-[#DDD6FE]">
          <div className="font-black">{booking?.consultant_name || "Mentor"}</div>
          <div className="text-xs text-slate-700">{booking?.topic} · {booking?.preferred_slot}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]" data-testid="chat-messages">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] px-3 py-2 rounded-xl whitespace-pre-wrap text-sm brutal-sm ${m.sender === "user" ? "bg-[#FEF08A]" : "bg-white"}`}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">{m.sender_name || (m.sender === "user" ? "You" : "Mentor")}</div>
                {m.text}
              </div>
            </div>
          ))}
          {sending && (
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
            placeholder="Tell your mentor about interests, subjects, concerns…"
            className="flex-1 px-3 py-2 brutal-sm rounded-xl"
            data-testid="chat-input"
          />
          <button onClick={send} disabled={sending} className="px-3 py-2 rounded-xl bg-[#0F172A] text-white brutal-sm disabled:opacity-50" data-testid="chat-send">
            <Send size={16} />
          </button>
        </div>
      </div>
    </main>
  );
}
