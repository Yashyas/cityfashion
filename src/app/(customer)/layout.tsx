import { CustomerHeader } from "@/components/customer/customer-header";
import { requireCustomerSession } from "@/lib/session";

export const instant = false;

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireCustomerSession();

  return (
    <>
      <CustomerHeader />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </>
  );
}
