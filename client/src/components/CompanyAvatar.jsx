// A neutral monogram for a company. Every avatar uses the same quiet colours,
// so the only colours on a card are the ones that mean something (stage, urgency).
export default function CompanyAvatar({ name = '', size = 'md' }) {
  const letters = name
    .replace(/[^A-Za-z0-9 ]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';

  return (
    <span className={`company-avatar company-avatar-${size}`} aria-hidden="true">
      {letters}
    </span>
  );
}
