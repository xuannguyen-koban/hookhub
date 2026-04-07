const categoryColors: Record<string, string> = {
  PreToolUse:
    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  PostToolUse:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  SessionStart:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Stop: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  Notification:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  UserPromptSubmit:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  FileChanged:
    "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
};

interface HookCardProps {
  name: string;
  category: string;
  description: string;
  repoUrl: string;
  author: string;
}

export default function HookCard({
  name,
  category,
  description,
  repoUrl,
  author,
}: HookCardProps) {
  const badgeClass =
    categoryColors[category] ??
    "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";

  return (
    <a
      href={repoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col gap-3 rounded-xl border border-gray-200 p-5 transition-shadow hover:shadow-lg dark:border-gray-800"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold leading-snug">{name}</h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
        >
          {category}
        </span>
      </div>
      <p className="flex-1 text-sm text-gray-600 dark:text-gray-400">
        {description}
      </p>
      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-500">
        <span>by {author}</span>
        <span className="font-medium text-foreground">View on GitHub &rarr;</span>
      </div>
    </a>
  );
}
