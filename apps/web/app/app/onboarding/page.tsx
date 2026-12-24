import Link from "next/link";
import { Card } from "@/components/ui";

export default function OnboardingPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Welcome to Reprism</h1>
      <Card>
        <h2 className="font-medium">1. Create your first project</h2>
        <p className="mt-2 text-sm muted">Projects hold reports for one product or site.</p>
        <Link href="/app/projects/new" className="mt-3 inline-block text-[var(--ice)]">Create a project</Link>
      </Card>
      <Card>
        <h2 className="font-medium">2. Install the extension</h2>
        <p className="mt-2 text-sm muted">
          Build with <code>pnpm --filter @reprism/extension build</code>, then load
          <code> apps/extension/.output/chrome-mv3</code> as an unpacked extension.
        </p>
      </Card>
      <Card>
        <h2 className="font-medium">3. Record the first bug</h2>
        <p className="mt-2 text-sm muted">
          Open the demo target at http://127.0.0.1:4173, start a recording, reproduce checkout, mark the bug, and submit.
        </p>
      </Card>
    </div>
  );
}
