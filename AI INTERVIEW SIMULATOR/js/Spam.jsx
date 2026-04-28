"import { useState } from \"react\";
import { api } from \"@/lib/api\";
import { toast } from \"sonner\";
import { ShieldAlert, Loader2 } from \"lucide-react\";
import { Header, Placeholder } from \"@/pages/Sentiment\";

const SAMPLES = [
  \"WIN a FREE iPhone! Click http://bit.ly/xyz NOW to claim your $1000 gift card!!!\",
  \"Hey mom, running a little late to lunch, see you at 2pm\",
  \"URGENT: Your account has been suspended. Verify password at secure-login.xyz\",
];

export default function Spam() {
  const [text, setText] = useState(\"\");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const run = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post(\"/spam\", { text });
      setResult(data);
    } catch (e) {
      toast.error(\"Could not classify.\");
    } finally {
      setLoading(false);
    }
  };

  const isSpam = result?.label === \"Spam\";

  return (
    <div className=\"max-w-5xl mx-auto px-4 sm:px-6 py-10\" data-testid=\"spam-page\">
      <Header title=\"Spam Classifier\" subtitle=\"Spam or legit? Paste and find out.\" bg=\"#FEE440\" icon={<ShieldAlert strokeWidth={3} className=\"w-5 h-5 text-[#1E1E24]\" />} />

      <div className=\"grid lg:grid-cols-2 gap-6\">
        <div className=\"nb-card p-6\">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            data-testid=\"spam-input\"
            placeholder=\"Paste an SMS, email, or DM here…\"
            className=\"w-full resize-none bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]\"
          />
          <div className=\"mt-4 flex flex-wrap gap-2\">
            {SAMPLES.map((s, i) => (
              <button
                key={i}
                data-testid={`spam-sample-${i}`}
                onClick={() => setText(s)}
                className=\"text-xs font-bold bg-white border-2 border-[#1E1E24] rounded-full px-3 py-1 hover:translate-y-[2px] transition-all\"
              >
                Sample #{i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={run}
            disabled={loading || !text.trim()}
            data-testid=\"spam-run-btn\"
            className=\"mt-4 inline-flex items-center gap-2 bg-[#FEE440] text-[#1E1E24] border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all disabled:opacity-60\"
          >
            {loading ? <Loader2 className=\"w-4 h-4 animate-spin\" /> : null} Classify
          </button>
        </div>

        <div className=\"nb-card p-6\" data-testid=\"spam-result\">
          {!result && <Placeholder label=\"Your verdict will appear here.\" />}
          {result && (
            <div>
              <div className=\"text-xs font-bold uppercase tracking-[0.2em] text-[#4B5563]\">Verdict</div>
              <div
                className=\"mt-2 inline-block font-display text-4xl font-bold px-4 py-2 border-2 border-[#1E1E24] rounded-xl nb-shadow-sm\"
                style={{ background: isSpam ? \"#F72585\" : \"#06D6A0\", color: isSpam ? \"#fff\" : \"#1E1E24\" }}
              >
                {result.label}
              </div>
              <div className=\"mt-3 text-sm font-bold uppercase tracking-[0.2em] text-[#4B5563]\">
                Confidence {Math.round((result.confidence || 0) * 100)}%
              </div>
              <div className=\"mt-5\">
                <div className=\"text-xs font-bold uppercase tracking-[0.2em]\">Reasoning</div>
                <p className=\"text-[#1E1E24] font-medium mt-1\">{result.reason}</p>
              </div>
              {result.signals?.length > 0 && (
                <div className=\"mt-5\">
                  <div className=\"text-xs font-bold uppercase tracking-[0.2em]\">Suspicious signals</div>
                  <div className=\"mt-2 flex flex-wrap gap-2\">
                    {result.signals.map((k, i) => (
                      <span key={i} className=\"text-xs font-bold bg-[#FEE440] border-2 border-[#1E1E24] rounded-full px-3 py-1\">{k}</span>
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
"