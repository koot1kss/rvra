import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <Icon className="w-16 h-16 text-white/30 mx-auto mb-4" />
      <p className="text-white/70 text-lg">{title}</p>
      {description && <p className="text-white/50 text-sm mt-2">{description}</p>}
    </div>
  );
}
