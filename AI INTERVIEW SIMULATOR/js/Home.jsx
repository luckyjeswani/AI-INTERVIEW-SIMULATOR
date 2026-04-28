
Action: file_editor create /app/frontend/src/pages/Home.jsx --file-text "import { useEffect, useState } from \"react\";
import { Link } from \"react-router-dom\";
import { api } from \"@/lib/api\";
import Marquee from \"@/components/Marquee\";
import { ArrowRight, Brain, Rocket, Smile, Sparkles } from \"lucide-react\";

const ICONS = {
  interview_simulator_icon:
    \"https://static.prod-images.emergentagent.com/jobs/91d2b0af-7809-422d-808d-5f246f33cf8d/images/c4cc2116f5177115ca03979f81bea6bddb8a6887fd6844553a0634b5ebe195bb.png\",
  sentiment_analyzer_icon:
    \"https://static.prod-images.emergentagent.com/jobs/91d2b0af-7809-422d-808d-5f246f33cf8d/images/122b6eb9110fbe292d53ef28947a5ef4f699b4256e29f699bae785d393c07160.png\",
  spam_classifier_icon:
    \"https://static.prod-images.emergentagent.com/jobs/91d2b0af-7809-422d-808d-5f246f33cf8d/images/e364cce0e1c73d6ae81e17e166ca73a0555469132b59188603c6529525bc40bc.png\",
};

const HERO_ROBOT =
  \"https://static.prod-images.emergentagent.com/jobs/91d2b0af-7809-422d-808d-5f246f33cf8d/images/22c49ae2885c26bd5b3d2d1e1a08c1908b4d6d01ba8587e114cd9b901ac0fa9c.png\";

export default function Home() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    api.get(\"/projects\").then((r) => setProjects(r.data)).catch(() => setProjects([]));
  }, []);

  return (
    <div data-testid=\"home-page\">
      {/* Hero */}
      <section className=\"relative overflow-hidden\">
        <div className=\"max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 grid lg:grid-cols-12 gap-10 items-center\">
          <div className=\"lg:col-span-7 relative\">
            <span
              className=\"inline-block bg-[#06D6A0] border-2 border-[#1E1E24] text-[#1E1E24] text-xs font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full nb-shadow-sm\"
              data-testid=\"hero-badge\"
            >
              Python · AIML · Student Edition
            </span>
            <h1 className=\"mt-5 font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[0.95] tracking-tight\">
              Tiny AI projects that actually <span className=\"bg-[#FEE440] px-2 border-2 border-[#1E1E24]\">work.</span>
            </h1>
            <p className=\"mt-5 text-lg text-[#4B5563] max-w-xl font-medium\">
              A playground of colorful, beginner-friendly AIML demos — sentiment, summarization, spam, chatbots and a full AI Interview Simulator. Built to learn, remix and flex in your college submission.
            </p>
            <div className=\"mt-7 flex flex-wrap gap-3\">
              <Link
                to=\"/interview\"
                data-testid=\"hero-cta-interview\"
                className=\"inline-flex items-center gap-2 bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all\"
              >
                Start AI Interview <ArrowRight className=\"w-4 h-4\" strokeWidth={3} />
              </Link>
              <a
                href=\"#projects\"
                data-testid=\"hero-cta-explore\"
                className=\"inline-flex items-center gap-2 bg-white text-[#1E1E24] border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all\"
              >
                Explore projects
              </a>
            </div>
            <div className=\"mt-8 flex flex-wrap items-center gap-4 text-sm font-bold text-[#1E1E24]\">
              <span className=\"inline-flex items-center gap-2\"><Brain className=\"w-4 h-4\" strokeWidth={3}/> Powered by Claude Sonnet</span>
              <span className=\"inline-flex items-center gap-2\"><Rocket className=\"w-4 h-4\" strokeWidth={3}/> 6+ live demos</span>
              <span className=\"inline-flex items-center gap-2\"><Smile className=\"w-4 h-4\" strokeWidth={3}/> Zero setup</span>
            </div>
          </div>

          <div className=\"lg:col-span-5 relative\">
            <div className=\"absolute -top-6 -left-6 w-16 h-16 rounded-full bg-[#F72585] border-2 border-[#1E1E24] nb-shadow-sm floaty hidden sm:block\" />
            <div className=\"absolute -bottom-8 -right-4 w-20 h-20 rounded-2xl bg-[#06D6A0] border-2 border-[#1E1E24] nb-shadow-sm wiggle hidden sm:block\" />
            <div className=\"relative bg-white border-4 border-[#1E1E24] rounded-3xl nb-shadow p-4\">
              <img src={HERO_ROBOT} alt=\"Friendly AI robot\" className=\"w-full h-auto rounded-2xl\" />
              <div className=\"absolute -top-4 left-6 bg-[#FEE440] border-2 border-[#1E1E24] nb-shadow-sm rounded-lg px-3 py-1 font-display font-bold text-sm uppercase tracking-wider\">
                Hello, human!
              </div>
            </div>
          </div>
        </div>

        <Marquee
          items={[
            \"New: AI Interview Simulator\",
            \"Try the Sentiment Analyzer\",
            \"Chat with Study Buddy\",
            \"Summarize your notes in 3s\",
            \"Spot the Spam like a pro\",
          ]}
        />
      </section>

      {/* Projects grid */}
      <section id=\"projects\" className=\"max-w-7xl mx-auto px-4 sm:px-6 py-16\">
        <div className=\"flex items-end justify-between flex-wrap gap-4 mb-8\">
          <div>
            <h2 className=\"font-display text-3xl sm:text-4xl font-bold\">The Project Arcade</h2>
            <p className=\"text-[#4B5563] font-medium mt-2\">Pick a cart, click in, and watch AI do its thing.</p>
          </div>
          <span className=\"inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em]\">
            <Sparkles className=\"w-4 h-4\" strokeWidth={3}/> {projects.length} live demos
          </span>
        </div>

        <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6\">
          {projects.map((p, idx) => {
            // Tetris-ish asymmetrical spans
            const spans = [
              \"lg:col-span-7\", \"lg:col-span-5\",
              \"lg:col-span-5\", \"lg:col-span-7\",
              \"lg:col-span-4\", \"lg:col-span-4\", \"lg:col-span-4\",
            ];
            const span = spans[idx] || \"lg:col-span-4\";
            return (
              <Link
                to={p.route}
                key={p.id}
                data-testid={`project-card-${p.id}`}
                className={`nb-card p-6 sm:p-8 flex flex-col justify-between min-h-[220px] ${span}`}
                style={{ background: \"#FFFFFF\" }}
              >
                <div>
                  <div className=\"flex items-start justify-between gap-4\">
                    <div
                      className=\"w-14 h-14 rounded-2xl border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center text-white font-display font-bold text-xl\"
                      style={{ background: p.color }}
                    >
                      {p.title.charAt(0)}
                    </div>
                    {ICONS[p.icon_key] && (
                      <img src={ICONS[p.icon_key]} alt=\"\" className=\"w-16 h-16 object-contain\" />
                    )}
                  </div>
                  <div className=\"mt-5\">
                    <div className=\"flex items-center gap-2 flex-wrap\">
                      <span className=\"text-[10px] font-bold uppercase tracking-[0.2em] bg-[#FEE440] border-2 border-[#1E1E24] rounded-full px-2 py-0.5\">
                        {p.difficulty}
                      </span>
                      <span className=\"text-[10px] font-bold uppercase tracking-[0.2em] bg-white border-2 border-[#1E1E24] rounded-full px-2 py-0.5\">
                        {p.category}
                      </span>
                    </div>
                    <h3 className=\"mt-3 font-display text-2xl font-bold\">{p.title}</h3>
                    <p className=\"mt-1 text-[#4B5563] font-medium\">{p.tagline}</p>
                  </div>
                </div>
                <div className=\"mt-6 inline-flex items-center gap-2 font-bold text-[#1E1E24]\">
                  Open demo <ArrowRight className=\"w-4 h-4\" strokeWidth={3} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* About strip */}
      <section className=\"bg-[#1E1E24] text-white border-y-4 border-[#1E1E24]\">
        <div className=\"max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10 items-center\">
          <div>
            <span className=\"inline-block bg-[#FEE440] text-[#1E1E24] border-2 border-white rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.2em]\">
              For students, by a student brain
            </span>
            <h2 className=\"mt-4 font-display text-4xl sm:text-5xl font-bold leading-tight\">
              Learn AIML by <span className=\"text-[#FEE440]\">breaking things</span>, not watching tutorials.
            </h2>
            <p className=\"mt-4 text-white/80 font-medium\">
              Every project shows its prompt, its output, and its quirks. Read the code, fork it, tweak the prompt and see how the behavior changes. That's the entire lesson.
            </p>
            <div className=\"mt-6 flex flex-wrap gap-3\">
              <Link to=\"/about\" className=\"bg-[#FEE440] text-[#1E1E24] border-2 border-white rounded-xl px-5 py-3 font-bold hover:translate-y-[2px] transition-all\" data-testid=\"home-about-link\">
                What's inside
              </Link>
              <Link to=\"/chatbot\" className=\"bg-[#06D6A0] text-[#1E1E24] border-2 border-white rounded-xl px-5 py-3 font-bold hover:translate-y-[2px] transition-all\" data-testid=\"home-chatbot-link\">
                Ask Study Buddy
              </Link>
            </div>
          </div>
          <div className=\"grid grid-cols-2 gap-4\">
            {[
              { k: \"6+\", v: \"Interactive demos\" },
              { k: \"1-click\", v: \"AI Interview\" },
              { k: \"LLM\", v: \"Claude Sonnet 4.5\" },
              { k: \"Open\", v: \"Prompt recipes\" },
            ].map((s) => (
              <div key={s.k} className=\"bg-white text-[#1E1E24] border-2 border-white rounded-2xl p-5\">
                <div className=\"font-display text-3xl font-bold\">{s.k}</div>
                <div className=\"text-sm font-bold uppercase tracking-[0.2em] text-[#4B5563]\">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className=\"max-w-7xl mx-auto px-4 sm:px-6 py-8 text-sm text-[#4B5563] font-bold flex items-center justify-between flex-wrap gap-3\">
        <div>Built with Fredoka, Nunito & a lot of curiosity.</div>
        <div>© {new Date().getFullYear()} AIML Playground</div>
      </footer>
    </div>
  );
}
"