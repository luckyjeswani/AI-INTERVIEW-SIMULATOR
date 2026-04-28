"import { Header } from \"@/pages/Sentiment\";
import { GraduationCap } from \"lucide-react\";

const STUDENT_IMG =
  \"https://images.pexels.com/photos/8500310/pexels-photo-8500310.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940\";

export default function About() {
  return (
    <div className=\"max-w-5xl mx-auto px-4 sm:px-6 py-10\" data-testid=\"about-page\">
      <Header title=\"About this playground\" subtitle=\"Why it exists, and how to hack on it.\" bg=\"#4361EE\" icon={<GraduationCap strokeWidth={3} className=\"w-5 h-5\" />} />

      <div className=\"grid lg:grid-cols-12 gap-6 items-start\">
        <div className=\"lg:col-span-7 nb-card p-6\">
          <h2 className=\"font-display text-2xl font-bold\">Made for AIML beginners</h2>
          <p className=\"mt-3 font-medium text-[#1E1E24]\">
            Six tiny projects that each do one thing well. Behind the scenes they use a single LLM (Claude Sonnet 4.5 via the Emergent Universal Key) with carefully crafted prompts. That means you can fork any demo, tweak the system prompt, and watch the behavior change instantly — no model training required.
          </p>
          <ul className=\"mt-4 space-y-2 font-medium\">
            <li>• <b>AI Interview Simulator</b> — role-based mock interviews with scoring & final report.</li>
            <li>• <b>Sentiment Analyzer</b> — classify any text as Positive, Negative or Neutral with confidence.</li>
            <li>• <b>Text Summarizer</b> — TL;DR for your notes, in 3 styles.</li>
            <li>• <b>Spam Classifier</b> — spots signal words & gives reasoning.</li>
            <li>• <b>Study Buddy Chatbot</b> — conversational tutor for AI/ML concepts.</li>
            <li>• <b>Number Guessing AI</b> — classic binary-search agent demo.</li>
          </ul>

          <div className=\"mt-6 p-4 rounded-xl border-2 border-[#1E1E24] bg-[#FEE440] font-medium\">
            <b>Classroom tip:</b> open each project, hit the \"Try\" samples, and compare how the prompt shapes the answer. That prompt is your model's personality.
          </div>
        </div>

        <div className=\"lg:col-span-5\">
          <div className=\"nb-card p-3\">
            <img src={STUDENT_IMG} alt=\"Student learning AI\" className=\"w-full h-auto rounded-2xl border-2 border-[#1E1E24]\" />
          </div>
          <div className=\"nb-card p-5 mt-5\">
            <div className=\"font-display text-lg font-bold\">Tech stack</div>
            <ul className=\"mt-2 text-sm font-bold space-y-1\">
              <li>Frontend · React + Tailwind + shadcn/ui</li>
              <li>Backend · FastAPI + MongoDB</li>
              <li>LLM · Claude Sonnet 4.5 (Emergent Universal Key)</li>
              <li>Aesthetic · Neo-brutalist sticker book</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
"