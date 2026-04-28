"import { Link, NavLink } from \"react-router-dom\";
import { Sparkles } from \"lucide-react\";

const links = [
  { to: \"/\", label: \"Home\" },
  { to: \"/interview\", label: \"Interview\" },
  { to: \"/sentiment\", label: \"Sentiment\" },
  { to: \"/summarizer\", label: \"Summarizer\" },
  { to: \"/spam\", label: \"Spam\" },
  { to: \"/chatbot\", label: \"Chatbot\" },
  { to: \"/guess\", label: \"Number AI\" },
  { to: \"/about\", label: \"About\" },
];

export default function Navbar() {
  return (
    <header
      className=\"sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b-4 border-[#1E1E24]\"
      data-testid=\"app-navbar\"
    >
      <div className=\"max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4\">
        <Link to=\"/\" className=\"flex items-center gap-2\" data-testid=\"nav-logo-link\">
          <div className=\"w-10 h-10 rounded-xl bg-[#FEE440] border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center wiggle\">
            <Sparkles className=\"w-5 h-5\" strokeWidth={3} />
          </div>
          <div className=\"leading-tight\">
            <div className=\"font-display font-bold text-lg sm:text-xl\">AIML Playground</div>
            <div className=\"text-[11px] uppercase tracking-[0.2em] font-bold text-[#4B5563]\">Student Edition</div>
          </div>
        </Link>

        <nav className=\"hidden md:flex items-center gap-1\">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === \"/\"}
              data-testid={`nav-link-${l.label.toLowerCase()}`}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-bold transition-all ${
                  isActive
                    ? \"bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm\"
                    : \"text-[#1E1E24] hover:bg-[#FEE440] hover:border-2 hover:border-[#1E1E24]\"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to=\"/interview\"
          className=\"hidden sm:inline-flex items-center gap-2 bg-[#F72585] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-4 py-2 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all\"
          data-testid=\"nav-cta-try-interview\"
        >
          Try Interview
        </Link>
      </div>
      {/* mobile nav */}
      <div className=\"md:hidden border-t-2 border-[#1E1E24] bg-white overflow-x-auto no-scrollbar\">
        <div className=\"flex items-center gap-2 px-3 py-2\">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === \"/\"}
              data-testid={`mobile-nav-link-${l.label.toLowerCase()}`}
              className={({ isActive }) =>
                `whitespace-nowrap px-3 py-1.5 rounded-lg text-sm font-bold border-2 ${
                  isActive
                    ? \"bg-[#4361EE] text-white border-[#1E1E24]\"
                    : \"bg-white text-[#1E1E24] border-[#1E1E24]\"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  );
}
"