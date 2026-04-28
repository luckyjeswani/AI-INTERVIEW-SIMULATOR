"import { useState } from \"react\";
import { api } from \"@/lib/api\";
import { toast } from \"sonner\";
import { BookOpen, Loader2 } from \"lucide-react\";
import { Header, Placeholder } from \"@/pages/Sentiment\";

const STYLES = [
  { k: \"short\", label: \"Short paragraph\" },
  { k: \"bullets\", label: \"Bullet points\" },
  { k: \"eli5\", label: \"Explain like I'm 5\" },
];

export default function Summarizer() {
  const [text, setText] = useState(\"\");
  const [style, setStyle] = useState(\"short\");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const run = async () => {
    if (text.trim().length < 20) {
      toast.error(\"Paste at least 20 characters.\");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post(\"/summarize\", { text, style });
      setResult(data);
    } catch (e) {
      toast.error(\"Could not summarize.\");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className=\"max-w-5xl mx-auto px-4 sm:px-6 py-10\" data-testid=\"summarizer-page\">
      <Header title=\"Text Summarizer\" subtitle=\"Long reading? Let AI give you the TL;DR.\" bg=\"#06D6A0\" icon={<BookOpen strokeWidth={3} className=\"w-5 h-5\" />} />

      <div className=\"grid lg:grid-cols-2 gap-6\">
        <div className=\"nb-card p-6\">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            data-testid=\"summarizer-input\"
            placeholder=\"Paste an article, notes, or long message…\"
            className=\"w-full resize-none bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]\"
          />
          <div className=\"mt-4 flex flex-wrap gap-2\">
            {STYLES.map((s) => (
              <button
                key={s.k}
                data-testid={`summ-style-${s.k}`}
                onClick={() => setStyle(s.k)}
                className={`px-3 py-2 rounded-xl border-2 border-[#1E1E24] text-sm font-bold transition-all ${
                  style === s.k ? \"bg-[#4361EE] text-white nb-shadow-sm\" : \"bg-white hover:bg-[#FEE440]\"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            onClick={run}
            disabled={loading}
            data-testid=\"summ-run-btn\"
            className=\"mt-4 inline-flex items-center gap-2 bg-[#06D6A0] text-[#1E1E24] border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all disabled:opacity-60\"
          >
            {loading ? <Loader2 className=\"w-4 h-4 animate-spin\" /> : null} Summarize
          </button>
        </div>

        <div className=\"nb-card p-6\" data-testid=\"summ-result\">
          {!result && <Placeholder label=\"Your summary will appear here.\" />}
          {result && (
            <div>
              <div className=\"text-xs font-bold uppercase tracking-[0.2em] text-[#4B5563]\">TL;DR</div>
              <div className=\"mt-2 font-medium whitespace-pre-wrap leading-relaxed\">{result.summary}</div>
              <div className=\"mt-5 flex gap-3 text-xs font-bold uppercase tracking-[0.15em]\">
                <span className=\"bg-white border-2 border-[#1E1E24] rounded-full px-3 py-1\">Words before: {result.word_count_before}</span>
                <span className=\"bg-[#FEE440] border-2 border-[#1E1E24] rounded-full px-3 py-1\">Words after: {result.word_count_after}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
"