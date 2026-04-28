"import { useState, useRef, useEffect } from \"react\";
import { api } from \"@/lib/api\";
import { toast } from \"sonner\";
import { Mic, Send, Trophy, Play, RotateCcw, Loader2 } from \"lucide-react\";
import Webcam from "@/components/Webcam";

const ROLES = [
\"Python Developer\",
\"Data Analyst\",
\"Machine Learning Intern\",
\"Frontend Developer\",
\"Backend Engineer\",
\"Product Manager\",
];
const LEVELS = [\"easy\", \"medium\", \"hard\"];

export default function Interview() {
  const [stage, setStage] = useState(\"setup\"); // setup | live | done
  const [role, setRole] = useState(\"Python Developer\");
  const [difficulty, setDifficulty] = useState(\"medium\");
  const [numQuestions, setNumQuestions] = useState(5);

  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]); // {role, text, meta?}
  const [current, setCurrent] = useState({
    q: \"\", idx: 1, total: 5 });
  const [answer, setAnswer] = useState(\"\");
  const [loading, setLoading] = useState(false);
    const [report, setReport] = useState(null);

    const scrollRef = useRef(null);
    useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight, behavior: \"smooth\" });
  }, [messages]);

    const start = async () => {
      setLoading(true);
      try {
        const { data } = await api.post(\"/interview/start\", {
        role,
          difficulty,
          num_questions: numQuestions,
      });
      setSessionId(data.session_id);
      setCurrent({ q: data.question, idx: data.question_number, total: data.total });
      setMessages([{
        role: \"ai\", text: data.question }]);
      setStage(\"live\");
    } catch (e) {
        toast.error(\"Could not start interview. Try again.\");
    } finally {
        setLoading(false);
      }
    };

    const submit = async () => {
      if (!answer.trim()) return;
      const myAns = answer.trim();
      setMessages((m) => [...m, {
        role: \"user\", text: myAns }]);
    setAnswer(\"\");
    setLoading(true);
        try {
          const { data } = await api.post(\"/interview/answer\", {
        session_id: sessionId,
            answer: myAns,
      });
      setMessages((m) => [
        ...m,
        { role: \"feedback\", text: data.feedback, score: data.score },
      ]);
      if (data.finished) {
        const r = await api.post(\"/interview/end\", { session_id: sessionId });
        setReport(r.data);
        setStage(\"done\");
      } else {
        setCurrent({ q: data.next_question, idx: data.question_number, total: data.total });
        setMessages((m) => [...m, {
          role: \"ai\", text: data.next_question }]);
      }
    } catch (e) {
        toast.error(\"Something went wrong grading your answer.\");
    } finally {
        setLoading(false);
      }
    };

    const finishEarly = async () => {
      if (!sessionId) return;
      setLoading(true);
      try {
        const r = await api.post(\"/interview/end\", { session_id: sessionId });
      setReport(r.data);
        setStage(\"done\");
    } catch (e) {
        toast.error(\"Could not end interview.\");
    } finally {
        setLoading(false);
      }
    };

    const reset = () => {
      setStage(\"setup\");
    setSessionId(null);
      setMessages([]);
      setReport(null);
      setAnswer(\"\");
  };

    return (
      <div className=\"max-w-5xl mx-auto px-4 sm:px-6 py-10\" data-testid=\"interview-page\">
        < div className =\"flex items-center gap-3 mb-6\">
          < div className =\"w-12 h-12 rounded-2xl bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center\">
            < Mic className =\"w-5 h-5\" strokeWidth={3} />
        </div >
        <div>
          <h1 className=\"font-display text-3xl sm:text-4xl font-bold leading-none\">AI Interview Simulator</h1>
          <p className=\"text-[#4B5563] font-medium mt-1 text-sm\">Warm up before the real thing. Your interviewer is a little sassy.</p>
        </div >
      </div >

      { stage === \"setup\" && (
        < div className =\"nb-card p-6 sm:p-8\" data-testid=\"interview-setup-card\">
          < h2 className =\"font-display text-2xl font-bold mb-4\">Set up your mock interview</h2>

            < div className =\"grid sm:grid-cols-2 gap-5\">
              < div >
              <label className=\"text-xs font-bold uppercase tracking-[0.2em] mb-2 block\">Role</label>
                < div className =\"flex flex-wrap gap-2\">
    {
      ROLES.map((r) => (
        <button
          key={r}
          data-testid={`role-chip-${r.replace(/\s+/g, \"-\").toLowerCase()}`}
                    onClick = {() => setRole(r)}
                    className={`px-3 py-2 rounded-xl border-2 border-[#1E1E24]text - sm font - bold transition - all ${
        role === r ?\"bg-[#4361EE] text-white nb-shadow-sm\" : \"bg-white hover:bg-[#FEE440]\"
                    } `}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className=\"text-xs font-bold uppercase tracking-[0.2em] mb-2 block\">Difficulty</label>
              <div className=\"flex gap-2\">
                {LEVELS.map((l) => (
                  <button
                    key={l}
                    data-testid={`difficulty - ${ l } `}
                    onClick={() => setDifficulty(l)}
                    className={`px - 4 py - 2 rounded - xl border - 2 border - [#1E1E24] text - sm font - bold capitalize transition - all ${
      difficulty === l ?\"bg-[#F72585] text-white nb-shadow-sm\" : \"bg-white hover:bg-[#FEE440]\"
    } `}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <label className=\"text-xs font-bold uppercase tracking-[0.2em] mt-6 mb-2 block\">Questions</label>
              <div className=\"flex gap-2\">
                {[3, 5, 7].map((n) => (
                  <button
                    key={n}
                    data-testid={`num - questions - ${ n } `}
                    onClick={() => setNumQuestions(n)}
                    className={`px - 4 py - 2 rounded - xl border - 2 border - [#1E1E24] text - sm font - bold transition - all ${
      numQuestions === n ?\"bg-[#06D6A0] text-[#1E1E24] nb-shadow-sm\" : \"bg-white hover:bg-[#FEE440]\"
    } `}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={start}
            disabled={loading}
            data-testid=\"start-interview-btn\"
            className=\"mt-8 inline-flex items-center gap-2 bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all disabled:opacity-60\"
          >
            {loading ? <Loader2 className=\"w-4 h-4 animate-spin\" /> : <Play className=\"w-4 h-4\" strokeWidth={3} />}
            Start Interview
          </button>
        </div>
      )}

      {stage === \"live\" && (
        <div className=\"grid lg:grid-cols-12 gap-6\" data-testid=\"interview-live\">
          <div className=\"lg:col-span-8 nb-card p-0 overflow-hidden flex flex-col min-h-[520px]\">
            <div className=\"px-5 py-3 border-b-2 border-[#1E1E24] bg-[#FEE440] flex items-center justify-between\">
              <div className=\"font-display font-bold\">Question {current.idx} / {current.total}</div>
              <button onClick={finishEarly} className=\"text-xs font-bold uppercase tracking-[0.15em] underline\" data-testid=\"finish-early-btn\">End early</button>
            </div>
            <div ref={scrollRef} className=\"flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFAFA]\">
              {messages.map((m, i) => (
                <Bubble key={i} m={m} />
              ))}
              {loading && (
                <div className=\"flex items-center gap-2 text-sm font-bold text-[#4B5563]\">
                  <Loader2 className=\"w-4 h-4 animate-spin\" /> Thinking…
                </div>
              )}
            </div>
            <div className=\"p-4 border-t-2 border-[#1E1E24] bg-white flex items-end gap-3\">
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={2}
                data-testid=\"interview-answer-input\"
                placeholder=\"Type your answer… (Ctrl/⌘ + Enter to send)\"
                className=\"flex-1 resize-none bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]\"
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === \"Enter\") submit();
                }}
              />
              <button
                onClick={submit}
                disabled={loading || !answer.trim()}
                data-testid=\"submit-answer-btn\"
                className=\"bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-4 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all disabled:opacity-60 inline-flex items-center gap-2\"
              >
                <Send className=\"w-4 h-4\" strokeWidth={3} /> Send
              </button>
            </div>
          </div>

          <aside className=\"lg:col-span-4 nb-card p-6\">
            <div className=\"font-display text-lg font-bold\">Your session</div>
            <dl className=\"mt-3 text-sm font-medium space-y-2\">
              <div className=\"flex justify-between\"><dt className=\"text-[#4B5563]\">Role</dt><dd className=\"font-bold\">{role}</dd></div>
              <div className=\"flex justify-between\"><dt className=\"text-[#4B5563]\">Difficulty</dt><dd className=\"font-bold capitalize\">{difficulty}</dd></div>
              <div className=\"flex justify-between\"><dt className=\"text-[#4B5563]\">Questions</dt><dd className=\"font-bold\">{numQuestions}</dd></div>
            </dl>
            <div className=\"mt-5 p-3 rounded-xl bg-[#FEE440] border-2 border-[#1E1E24] text-sm font-bold\">
              Tip: Answer as if you're actually in the room. Concrete examples beat buzzwords.
            </div>
          </aside>
        </div>
      )}

      {stage === \"done\" && report && (
        <div className=\"space-y-6\" data-testid=\"interview-report\">
          <div className=\"nb-card p-8 grid sm:grid-cols-3 gap-6 items-center\">
            <div className=\"sm:col-span-2\">
              <div className=\"flex items-center gap-3\">
                <Trophy className=\"w-6 h-6\" strokeWidth={3} />
                <h2 className=\"font-display text-3xl font-bold\">Interview wrapped!</h2>
              </div>
              <p className=\"mt-2 text-[#4B5563] font-medium\">{report.summary?.verdict}</p>
              <div className=\"mt-4 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-[0.2em]\">
                <span className=\"bg-[#06D6A0] border-2 border-[#1E1E24] rounded-full px-3 py-1\">{report.summary?.rating || \"Solid\"}</span>
                <span className=\"bg-[#FEE440] border-2 border-[#1E1E24] rounded-full px-3 py-1\">{report.role}</span>
                <span className=\"bg-white border-2 border-[#1E1E24] rounded-full px-3 py-1\">{report.difficulty}</span>
              </div>
            </div>
            <div className=\"text-center p-5 rounded-2xl border-2 border-[#1E1E24] bg-[#4361EE] text-white nb-shadow-sm\">
              <div className=\"text-xs font-bold uppercase tracking-[0.2em]\">Final score</div>
              <div className=\"font-display text-6xl font-bold leading-none mt-1\">{report.percentage}%</div>
              <div className=\"text-xs font-bold mt-1\">{report.total_score} / {report.max_score} points</div>
            </div>
          </div>

          <div className=\"grid md:grid-cols-2 gap-6\">
            <div className=\"nb-card p-6\">
              <div className=\"font-display text-xl font-bold\">Strengths</div>
              <p className=\"text-[#4B5563] font-medium mt-2\">{report.summary?.strengths || \"—\"}</p>
            </div>
            <div className=\"nb-card p-6\">
              <div className=\"font-display text-xl font-bold\">Improvements</div>
              <p className=\"text-[#4B5563] font-medium mt-2\">{report.summary?.improvements || \"—\"}</p>
            </div>
          </div>

          <div className=\"nb-card p-6\">
            <div className=\"font-display text-xl font-bold mb-4\">Transcript</div>
            <div className=\"space-y-4\">
              {report.qa.map((x, i) => (
                <div key={i} className=\"p-4 rounded-xl border-2 border-[#1E1E24] bg-[#FAFAFA]\">
                  <div className=\"text-xs font-bold uppercase tracking-[0.2em] text-[#4B5563]\">Q{i + 1} · Score {x.score ?? \"-\"}/10</div>
                  <div className=\"font-display text-lg font-bold mt-1\">{x.question}</div>
                  <div className=\"mt-2 text-sm font-medium\"><span className=\"font-bold\">You:</span> {x.answer || \"(no answer)\"}</div>
                  <div className=\"mt-1 text-sm font-medium text-[#4B5563]\"><span className=\"font-bold\">Feedback:</span> {x.feedback}</div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={reset}
            data-testid=\"restart-interview-btn\"
            className=\"inline-flex items-center gap-2 bg-[#F72585] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all\"
          >
            <RotateCcw className=\"w-4 h-4\" strokeWidth={3} /> Try another interview
          </button>
        </div>
      )}
    </div>
  );
}

function Bubble({ m }) {
  if (m.role === \"ai\") {
    return (
      <div className=\"flex gap-3 items-start\">
        <div className=\"w-9 h-9 rounded-xl bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center font-bold\">AI</div>
        <div className=\"max-w-[85%] bg-white border-2 border-[#1E1E24] rounded-2xl rounded-tl-sm p-3 font-medium\">{m.text}</div>
      </div>
    );
  }
  if (m.role === \"user\") {
    return (
      <div className=\"flex gap-3 items-start justify-end\">
        <div className=\"max-w-[85%] bg-[#FEE440] border-2 border-[#1E1E24] rounded-2xl rounded-tr-sm p-3 font-medium\">{m.text}</div>
        <div className=\"w-9 h-9 rounded-xl bg-[#1E1E24] text-white border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center font-bold\">You</div>
      </div>
    );
  }
  // feedback
  return (
    <div className=\"flex gap-3 items-start\">
      <div className=\"w-9 h-9 rounded-xl bg-[#06D6A0] border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center font-bold\">+{m.score}</div>
      <div className=\"max-w-[85%] bg-[#06D6A0]/40 border-2 border-[#1E1E24] rounded-2xl rounded-tl-sm p-3 font-medium\">
        <div className=\"text-xs font-bold uppercase tracking-[0.2em] mb-1\">Feedback · Score {m.score}/10</div>
        {m.text}
      </div>
    </div>
  );
}
"