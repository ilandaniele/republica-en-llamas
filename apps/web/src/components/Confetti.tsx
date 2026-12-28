const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: ['#8cbce6', '#ffffff', '#f7b733'][i % 3],
  animationDelay: `${(i * 53) % 700}ms`,
  animationDuration: `${1500 + ((i * 71) % 900)}ms`,
}));

/** Paper thrown from the galleries: a law has passed, or a chapter has closed. */
export function Confetti() {
  return (
    <div className="law-confetti" aria-hidden="true">
      {CONFETTI.map((style, index) => (
        <span key={index} style={style} />
      ))}
    </div>
  );
}
