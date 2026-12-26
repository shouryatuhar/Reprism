import { SiteFooter, SiteHeader } from "@/components/site-header";
import Link from "next/link";
import { Card } from "@/components/ui";

export default function DemoPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <p className="text-sm accent">Seeded demo · no account required</p>
        <h1 className="mt-2 text-3xl font-semibold">Checkout returns 500</h1>
        <p className="mt-2 muted">
          A sample report for the intentionally broken checkout in the local demo shop.
        </p>
        <div className="mt-8 grid gap-4">
          <Card>
            <h2 className="font-medium">Expected / actual</h2>
            <p className="mt-2 text-sm">Expected: POST /api/checkout returns 200 and the order is placed.</p>
            <p className="mt-1 text-sm">Actual: POST /api/checkout returns 500. Console error: Checkout failed 500.</p>
          </Card>
          <Card>
            <h2 className="font-medium">Steps</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
              <li><Link href="http://127.0.0.1:4173" className="ice">Open the local demo shop</Link></li>
              <li>Add Aurora desk lamp</li>
              <li>Open cart, then checkout</li>
              <li>Submit Pay now</li>
            </ol>
          </Card>
          <Card>
            <h2 className="font-medium">Environment</h2>
            <p className="mt-2 text-sm muted">Chrome · Linux · 1280×800 · /checkout</p>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
