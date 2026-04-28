"import { useState } from \"react\";
import { api } from \"@/lib/api\";
import { toast } from \"sonner\";
import { Heart, Loader2 } from \"lucide-react\";

const SAMPLES = [
  \"I absolutely love this new phone! Battery life is insane.\",
  \"The service was awful and the food was cold.\",
  \"It's a Tuesday. Things happened. I had a sandwich.\",
];

export default function Sentiment() {
  const [text, setText] = useState(\"\");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const run = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post(\"/sentiment\", { text });
      setResult(data);
    } catch (e) {
      toast.error(\"Could not analyze sentiment.\");
    } finally {
      setLoading(false);
    }
  };

  const color =
    result?.label === \"Positive\" ? \"#06D6A0\" : result?.label === \"Negative\" ? \"#F72585\" : \"#FEE440\";

  return (
    <div className=\"max-w-5xl mx-auto px-4 sm:px-6 py-10\" data-testid=\"sentiment-page\">
      <Header title=\"Sentiment Analyzer\" subtitle=\"Decode the mood of any sentence.\" bg=\"#F72585\" icon={<Heart strokeWidth={3} className=\"w-5 h-5\" />} />

      <div className=\"grid lg:grid-cols-2 gap-6\">
        <div className=\"nb-card p-6\">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            placeholder=\"Paste a tweet, review or message here…\"
            data-testid=\"sentiment-input\"
            className=\"w-full resize-none bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]\"
          />
          <div className=\"mt-4 flex flex-wrap gap-2\">
            {SAMPLES.map((s, i) => (
              <button
                key={i}
                data-testid={`sentiment-sample-${i}`}
                onClick={() => setText(s)}
                className=\"text-xs font-bold bg-[#FEE440] border-2 border-[#1E1E24] rounded-full px-3 py-1 hover:translate-y-[2px] transition-all\"
              >
                Try: \"{s.slice(0, 24)}…\"
              </button>
            ))}
          </div>
          <button
            onClick={run}
            disabled={loading || !text.trim()}
            data-testid=\"sentiment-run-btn\"
            className=\"mt-4 inline-flex items-center gap-2 bg-[#F72585] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all disabled:opacity-60\"
          >
            {loading ? <Loader2 className=\"w-4 h-4 animate-spin\" /> : null} Analyze
          </button>
        </div>

        <div className=\"nb-card p-6\" data-testid=\"sentiment-result\">
          {!result && <Placeholder label=\"Run it and the mood will appear here.\" />}
          {result && (
            <div>
              <div className=\"text-xs font-bold uppercase tracking-[0.2em] text-[#4B5563]\">Verdict</div>
              <div className=\"mt-2 flex items-center gap-3\">
                <div
                  className=\"w-16 h-16 rounded-2xl border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center text-3xl\"
                  style={{ background: color }}
                >
                  {result.emoji || \"🎭\"}
                </div>
                <div>
                  <div className=\"font-display text-3xl font-bold\">{result.label}</div>
                  <div className=\"text-sm font-bold uppercase tracking-[0.2em] text-[#4B5563]\">
                    Confidence {Math.round((result.confidence || 0) * 100)}%
                  </div>
                </div>
              </div>
              <div className=\"mt-5\">
                <div className=\"text-xs font-bold uppercase tracking-[0.2em]\">Why</div>
                <p className=\"text-[#1E1E24] font-medium mt-1\">{result.explanation}</p>
              </div>
              {result.keywords?.length > 0 && (
                <div className=\"mt-5\">
                  <div className=\"text-xs font-bold uppercase tracking-[0.2em]\">Signal words</div>
                  <div className=\"mt-2 flex flex-wrap gap-2\">
                    {result.keywords.map((k, i) => (
                      <span key={i} className=\"text-xs font-bold bg-white border-2 border-[#1E1E24] rounded-full px-3 py-1\">{k}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Header({ title, subtitle, bg, icon }) {
  return (
    <div className=\"flex items-center gap-3 mb-6\">
      <div className=\"w-12 h-12 rounded-2xl text-white border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center\" style={{ background: bg }}>
        {icon}
      </div>
      <div>
        <h1 className=\"font-display text-3xl sm:text-4xl font-bold leading-none\">{title}</h1>
        <p className=\"text-[#4B5563] font-medium mt-1 text-sm\">{subtitle}</p>
      </div>
    </div>
  );
}

export function Placeholder({ label }) {
  return (
    <div className=\"h-full min-h-[220px] border-2 border-dashed border-[#1E1E24] rounded-xl flex items-center justify-center text-[#4B5563] font-bold\">
      {label}
    </div>
  );
}
"