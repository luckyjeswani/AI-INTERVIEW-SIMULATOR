"import { useState } from \"react\";
import { Dice5, RotateCcw } from \"lucide-react\";
import { Header } from \"@/pages/Sentiment\";

export default function Guess() {
  const [lo, setLo] = useState(1);
  const [hi, setHi] = useState(100);
  const [guess, setGuess] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState(\"idle\"); // idle | playing | done

  const start = () => {
    setLo(1); setHi(100);
    const g = Math.floor((1 + 100) / 2);
    setGuess(g);
    setHistory([{ g, hint: \"start\" }]);
    setStatus(\"playing\");
  };

  const react = (hint) => {
    if (!guess) return;
    if (hint === \"correct\") {
      setHistory((h) => [...h, { g: guess, hint }]);
      setStatus(\"done\");
      return;
    }
    let nl = lo, nh = hi;
    if (hint === \"higher\") nl = guess + 1;
    if (hint === \"lower\") nh = guess - 1;
    if (nl > nh) {
      setStatus(\"done\");
      setHistory((h) => [...h, { g: guess, hint: \"stuck\" }]);
      return;
    }
    const g = Math.floor((nl + nh) / 2);
    setLo(nl); setHi(nh);
    setGuess(g);
    setHistory((h) => [...h, { g, hint }]);
  };

  const reset = () => {
    setLo(1); setHi(100); setGuess(null); setHistory([]); setStatus(\"idle\");
  };

  return (
    <div className=\"max-w-3xl mx-auto px-4 sm:px-6 py-10\" data-testid=\"guess-page\">
      <Header title=\"Number Guessing AI\" subtitle=\"Think of a number 1–100. I'll find it in ≤7 tries.\" bg=\"#FF8500\" icon={<Dice5 strokeWidth={3} className=\"w-5 h-5\" />} />

      <div className=\"nb-card p-6\">
        {status === \"idle\" && (
          <div className=\"text-center py-6\">
            <div className=\"font-display text-2xl font-bold\">Pick a secret number between 1 and 100.</div>
            <p className=\"text-[#4B5563] font-medium mt-2\">Ready? I'll start guessing and you tell me if I should go higher or lower.</p>
            <button
              onClick={start}
              data-testid=\"guess-start\"
              className=\"mt-5 bg-[#FF8500] text-[#1E1E24] border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all\"
            >
              Start
            </button>
          </div>
        )}

        {(status === \"playing\" || status === \"done\") && (
          <div>
            <div className=\"text-center\">
              <div className=\"text-xs font-bold uppercase tracking-[0.2em] text-[#4B5563]\">My current guess</div>
              <div className=\"font-display text-7xl font-bold mt-1\">{guess}</div>
              <div className=\"text-xs font-bold uppercase tracking-[0.2em] text-[#4B5563]\">Range {lo}–{hi}</div>
            </div>

            {status === \"playing\" && (
              <div className=\"mt-6 flex flex-wrap gap-2 justify-center\">
                <button data-testid=\"guess-lower\" onClick={() => react(\"lower\")} className=\"bg-[#F72585] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold\">Too high ▼</button>
                <button data-testid=\"guess-correct\" onClick={() => react(\"correct\")} className=\"bg-[#06D6A0] text-[#1E1E24] border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold\">Correct ✓</button>
                <button data-testid=\"guess-higher\" onClick={() => react(\"higher\")} className=\"bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold\">Too low ▲</button>
              </div>
            )}

            {status === \"done\" && (
              <div className=\"mt-6 text-center\">
                <div className=\"font-display text-2xl font-bold\">
                  {history[history.length - 1]?.hint === \"correct\" ? `Got it in ${history.length} tries!` : \"Hmm, looks like there's no valid number in range.\"}
                </div>
                <button
                  onClick={reset}
                  data-testid=\"guess-reset\"
                  className=\"mt-4 inline-flex items-center gap-2 bg-[#FEE440] text-[#1E1E24] border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold\"
                >
                  <RotateCcw className=\"w-4 h-4\" strokeWidth={3} /> Play again
                </button>
              </div>
            )}

            <div className=\"mt-6\">
              <div className=\"text-xs font-bold uppercase tracking-[0.2em]\">My search log</div>
              <div className=\"mt-2 flex flex-wrap gap-2\">
                {history.map((h, i) => (
                  <span key={i} className=\"text-xs font-bold bg-white border-2 border-[#1E1E24] rounded-full px-3 py-1\">
                    #{i + 1} → {h.g} ({h.hint})
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className=\"mt-6 nb-card p-6\">
        <div className=\"font-display text-xl font-bold\">How it works</div>
        <p className=\"mt-2 text-[#4B5563] font-medium\">
          This demo uses <span className=\"font-mono bg-[#FEE440] px-1 border border-[#1E1E24] rounded\">binary search</span> — the same idea behind decision trees. Each answer cuts the search space in half, so the worst case for 100 numbers is ⌈log₂(100)⌉ = 7 guesses.
        </p>
      </div>
    </div>
  );
}
"