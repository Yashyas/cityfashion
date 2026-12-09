import { CodeValidator } from "@/components/admin/code-validator";

export default function ValidatePage() {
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
