import { Info } from "lucide-react";

export function DevSampleBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div className="bg-[#FFF4E0] border-b border-[#FAD594] px-4 py-2 text-xs text-[#8F5100]">
      <div className="mx-auto flex max-w-7xl items-center gap-2">
        <Info className="h-4 w-4 shrink-0" />
        <p>
          <strong>Development Sample Preview:</strong> Sample demo properties
          are displayed locally because Supabase credentials are not configured
          yet in <code className="font-mono">.env.local</code>. Sample data is
          never published in production.
        </p>
      </div>
    </div>
  );
}
