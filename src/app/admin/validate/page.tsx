import { CodeValidator } from "@/components/admin/code-validator";
import { requireAdminSession } from "@/lib/session";

// Auth gating reads request data high in the tree, so this segment blocks.
export const instant = false;

export default async function ValidatePage() {
  await requireAdminSession();

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl leading-tight tracking-tight">
          Counter Code Validation
        </h1>
        <p className="text-sm text-muted-foreground">
          Stamp a visit by entering the code shown at the till.
        </p>
      </div>
      <CodeValidator />
    </section>
  );
}
