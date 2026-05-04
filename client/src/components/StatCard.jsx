export const StatCard = ({ label, value, tone = "neutral" }) => (
  <article className={`stat-card ${tone}`}>
    <span>{value}</span>
    <p>{label}</p>
  </article>
);
