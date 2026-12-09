import { CustomerList } from "@/components/admin/customer-list";

export default function CustomersPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl leading-tight tracking-tight">
          Customers
        </h1>
        <p className="text-sm text-muted-foreground">
          Look up a streak card or reset a customer password.
        </p>
      </div>
      <CustomerList />
    </section>
  );
}
