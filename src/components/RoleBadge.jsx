import { ROLE_LABELS, ROLE_ICONS } from "../utils/permissions";

export default function RoleBadge({ role, size = "md" }) {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  const colorClasses = {
    admin:
      "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
    medico: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    fisioterapista:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    allenatore:
      "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
    giocatore: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${sizeClasses[size]} ${colorClasses[role]}`}
    >
      <span>{ROLE_ICONS[role]}</span>
      <span>{ROLE_LABELS[role]}</span>
    </span>
  );
}
