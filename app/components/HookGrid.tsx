import HookCard from "./HookCard";

interface Hook {
  id: string;
  name: string;
  category: string;
  description: string;
  repoUrl: string;
  author: string;
}

interface HookGridProps {
  hooks: Hook[];
}

export default function HookGrid({ hooks }: HookGridProps) {
  if (hooks.length === 0) {
    return (
      <p className="py-12 text-center text-gray-500 dark:text-gray-400">
        No hooks found for this category.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {hooks.map((hook) => (
        <HookCard key={hook.id} {...hook} />
      ))}
    </div>
  );
}
