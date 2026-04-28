"import { useState, useRef, useEffect } from \"react\";
import { api } from \"@/lib/api\";
import { toast } from \"sonner\";
import { Bot, Send, Loader2 } from \"lucide-react\";
import { Header } from \"@/pages/Sentiment\";

export default function Chatbot() {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([
    { role: \"ai\", text: \"Hey! I'm Study Buddy. Ask me anything about AI, ML or Python — I'll keep it simple and fun.\" },
  ]);
  const [input, setInput] = useState(\"\");
  const [loading, setLoading] = useState(false);

  const scrollRef = useRef(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: \"smooth\" });
  }, [messages, loading]);

  const send = async () => {
    if (!input.trim()) return;
    const txt = input.trim();
    setMessages((m) => [...m, { role: \"user\", text: txt }]);
    setInput(\"\");
    setLoading(true);
    try {
      const { data } = await api.post(\"/chat\", { session_id: sessionId, message: txt });
      setSessionId(data.session_id);
      setMessages((m) => [...m, { role: \"ai\", text: data.reply }]);
    } catch (e) {
      toast.error(\"Buddy couldn't respond. Try again.\");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className=\"max-w-3xl mx-auto px-4 sm:px-6 py-10\" data-testid=\"chatbot-page\">
      <Header title=\"Study Buddy Chatbot\" subtitle=\"Your friendly AIML tutor — with opinions.\" bg=\"#7209B7\" icon={<Bot strokeWidth={3} className=\"w-5 h-5\" />} />

      <div className=\"nb-card p-0 overflow-hidden flex flex-col min-h-[540px]\">
        <div ref={scrollRef} className=\"flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAFAFA]\">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2 items-start ${m.role === \"user\" ? \"justify-end\" : \"\"}`}>
              {m.role === \"ai\" && (
                <div className=\"w-9 h-9 rounded-xl bg-[#7209B7] text-white border-2 border-[#1E1E24] flex items-center justify-center font-bold text-xs\">SB</div>
              )}
              <div
                className={`max-w-[85%] border-2 border-[#1E1E24] rounded-2xl p-3 font-medium whitespace-pre-wrap ${
                  m.role === \"user\" ? \"bg-[#FEE440] rounded-tr-sm\" : \"bg-white rounded-tl-sm\"
                }`}
              >
                {m.text}
              </div>
              {m.role === \"user\" && (
                <div className=\"w-9 h-9 rounded-xl bg-[#1E1E24] text-white border-2 border-[#1E1E24] flex items-center justify-center font-bold text-xs\">YOU</div>
              )}
            </div>
          ))}
          {loading && (
            <div className=\"flex items-center gap-2 text-sm font-bold text-[#4B5563]\">
              <Loader2 className=\"w-4 h-4 animate-spin\" /> Buddy is typing…
            </div>
          )}
        </div>
        <div className=\"p-4 border-t-2 border-[#1E1E24] bg-white flex items-end gap-3\">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={2}
            data-testid=\"chatbot-input\"
            placeholder=\"Ask about gradient descent, overfitting, Python loops…\"
            className=\"flex-1 resize-none bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]\"
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === \"Enter\") send();
            }}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            data-testid=\"chatbot-send-btn\"
            className=\"bg-[#7209B7] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-4 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all disabled:opacity-60 inline-flex items-center gap-2\"
          >
            <Send className=\"w-4 h-4\" strokeWidth={3} />
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
"