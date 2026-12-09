import { ValidationHistory } from "@/components/admin/validation-history";

export default function HistoryPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl leading-tight tracking-tight">
          Validation History
        </h1>
        <p className="text-sm text-muted-foreground">
          Chronological log of counter-validated check-in codes.
        </p>
      </div>
      <ValidationHistory />
    </section>
  );
}
