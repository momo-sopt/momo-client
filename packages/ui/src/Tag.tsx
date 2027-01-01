import { cn } from "./lib/cn";

interface TagProps {
  children: string;
}

export function Tag({ children }: TagProps) {
  return (
    <span className={cn("rounded-md bg-gray-100 px-2 py-1 text-caption-m-12")}>
      {children}
    </span>
  );
}
