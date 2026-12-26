"use client";

import { Button, Card } from "@/components/ui";

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return (
    <Card>
      <h1 className="text-xl">Could not load this part of the workspace</h1>
      <Button className="mt-4" onClick={reset}>Try again</Button>
    </Card>
  );
}
