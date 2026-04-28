"export default function Marquee({ items = [] }) {
  const doubled = [...items, ...items];
  return (
    <div
      className=\"bg-[#F72585] text-white border-y-4 border-[#1E1E24] overflow-hidden py-2\"
      data-testid=\"hero-marquee\"
    >
      <div className=\"marquee-track font-display font-bold text-lg\">
        {doubled.map((t, i) => (
          <span key={i} className=\"px-6 flex items-center gap-3\">
            <span>{t}</span>
            <span className=\"text-[#FEE440]\">★</span>
          </span>
        ))}
      </div>
    </div>
  );
}
"