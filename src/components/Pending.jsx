// Shows a value, or a visible amber mark when the team has not filled it in yet.
export default function Pending({ value, label, href }) {
  if (value) {
    return href ? (
      <a href={href} className="font-semibold text-leather-700 hover:underline">
        {value}
      </a>
    ) : (
      <>{value}</>
    );
  }
  return (
    <mark className="rounded border border-dashed border-amber-500 bg-amber-50 px-1.5 py-0.5 text-amber-900">
      [Pendiente: {label}]
    </mark>
  );
}
