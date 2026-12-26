import { ProjectForm } from "@/components/project-form";
import { Card } from "@/components/ui";

export default function NewProjectPage() {
  return (
    <Card className="max-w-lg">
      <h1 className="mb-6 text-2xl font-semibold">New project</h1>
      <ProjectForm />
    </Card>
  );
}
