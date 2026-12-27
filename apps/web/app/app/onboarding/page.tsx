import Link from "next/link";
import { Card } from "@/components/ui";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function OnboardingPage() {
  const supabase = await createServerSupabase();
  const { count, error } = await supabase.from("projects").select("id", { count: "exact", head: true });
  if (error) throw new Error("Could not load onboarding.");

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Give your first bug a backstory.</h1>
      <p className="text-sm muted">This is the real local workflow. Want a quick look first? <Link href="/demo" className="accent">Explore the no-setup playground ↗</Link></p>
      <Card>
        <h2 className="font-medium">Choose a project</h2>
        <p className="mt-2 text-sm muted">{count ? "Your workspace has a project ready for reports." : "Create a project to organize reports for one site or product."}</p>
        <Link href={count ? "/app/projects" : "/app/projects/new"} className="btn mt-3">{count ? "Open projects" : "Create a project"}</Link>
      </Card>
      <Card>
        <h2 className="font-medium">Load the Chrome extension</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm muted">
          <li>Build the extension for this Reprism instance.</li>
          <li>In Chrome, open <code>chrome://extensions</code> and enable Developer mode.</li>
          <li>Select <strong>Load unpacked</strong> and choose <code className="url-wrap">apps/extension/.output/chrome-mv3</code>.</li>
          <li>Open the extension and sign in with your Reprism email and password.</li>
        </ol>
        <Link href="/app/settings" className="mt-3 inline-block ice">Set a password if you signed in with Google</Link>
      </Card>
      <Card>
        <h2 className="font-medium">Capture and submit</h2>
        <p className="mt-2 text-sm muted">Open the page with the bug. Start recording in the extension, reproduce the bug, then mark it. Take screenshots if needed. Stop to review the evidence and submit it to your project.</p>
        <Link href="/app" className="btn mt-3">Open reports</Link>
      </Card>
    </div>
  );
}
