import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { io } from "next/cache";
import { ArrowRight, Check } from "lucide-react";
import { PublicHeader } from "@/components/customer/public-header";
import { StoreCatalog } from "@/components/customer/store-catalog";
import { StreakShowcase } from "@/components/customer/streak-showcase";
import { buttonVariants } from "@/components/ui/button";
import { NavLink } from "@/components/ui/nav-link";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { SHOP_CONFIG } from "@/config/shop";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export const instant = false;

export default async function HomePage() {
  const session = await getSession();

  const userRole =
    session?.user.role === "admin"
      ? "admin"
      : session?.user.role === "user"
        ? "user"
        : null;
  const userName = session?.user.name ?? null;

  let activeProgress: { bonusCount: number; validatedCount: number } | null =
    null;
  if (session?.user.role === "user") {
    const activeCard = await prisma.streakCard.findFirst({
      where: { userId: session.user.id, status: "ACTIVE" },
      select: {
        bonusCount: true,
        _count: {
          select: { checkIns: { where: { status: "VALIDATED" } } },
        },
      },
    });

    if (activeCard) {
      activeProgress = {
        bonusCount: activeCard.bonusCount,
        validatedCount: activeCard._count.checkIns,
      };
    }
  }

  return (
    <>
      <PublicHeader userRole={userRole} userName={userName} />

      <main className="flex-1">
        <section className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <h1 className="font-serif text-4xl sm:text-5xl tracking-tight text-foreground">
                {SHOP_CONFIG.tagline}
              </h1>
              <p className="max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
                {SHOP_CONFIG.description}
              </p>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-foreground tabular-nums">
                <span>{SHOP_CONFIG.address}</span>
                <span aria-hidden="true" className="text-muted-foreground">
                  ·
                </span>
                <span>{SHOP_CONFIG.hours}</span>
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <NavLink
                  href={userRole === "user" ? "/tracker" : "#streaks"}
                  className={buttonVariants({
                    className: "h-11 w-full sm:w-auto",
                  })}
                >
                  Start Your Streak
                  <ArrowRight className="size-4" aria-hidden="true" />
                </NavLink>
                <Link
                  href="#collections"
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-11 w-full sm:w-auto",
                  })}
                >
                  Browse Collections
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Image
                src="/images/boutique-hero.png"
                alt="City Fashion boutique interior"
                width={1376}
                height={768}
                preload
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="w-full h-72 sm:h-96 object-cover rounded-2xl border border-border/80"
              />
            </div>
          </div>
        </section>

        <section
          id="about"
          className="scroll-mt-20 border-t border-border/80"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-3xl sm:text-4xl tracking-tight leading-tight text-foreground">
                {SHOP_CONFIG.about.headline}
              </h2>
            </div>
            <div className="lg:col-span-7 flex flex-col gap-6">
              <p className="text-base leading-relaxed text-muted-foreground">
                {SHOP_CONFIG.about.body}
              </p>
              <ul className="flex flex-col gap-3">
                {SHOP_CONFIG.about.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-3 text-sm leading-relaxed text-foreground"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section
          id="collections"
          className="scroll-mt-20 border-t border-border/80"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <StoreCatalog />
          </div>
        </section>

        <section
          id="streaks"
          className="scroll-mt-20 border-t border-border/80"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-2xl">
              <h2 className="font-serif text-3xl sm:text-4xl tracking-tight text-foreground">
                In-Store Streak Cards
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                Pick a 10-visit digital punch card with no expiry or daily
                streak reset. Generate a 6-character code at checkout, show it
                at the billing counter to stamp your card, and unlock instant
                discounts on your purchases.
              </p>
            </div>
            <StreakShowcase
              isLoggedIn={session !== null}
              userRole={userRole}
              activeProgress={activeProgress}
            />
          </div>
        </section>

        <section id="visit" className="scroll-mt-20 border-t border-border/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-2xl">
              <h2 className="font-serif text-3xl sm:text-4xl tracking-tight text-foreground">
                Visit Us
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                Drop by our Charkhi Dadri store to browse ready-to-wear styles and new
                seasonal arrivals, or reach the counter team directly by phone
                or WhatsApp before you visit.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-6">
                <h3 className="font-serif text-xl text-foreground">
                  Store Location
                </h3>
                <p className="text-sm leading-relaxed text-foreground">
                  {SHOP_CONFIG.address}, {SHOP_CONFIG.city}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {SHOP_CONFIG.hours}
                </p>
                <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
                  Try on sizes in store and walk out ready to wear during all
                  store hours.
                </p>
              </div>

              <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-6">
                <h3 className="font-serif text-xl text-foreground">
                  Phone &amp; WhatsApp
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Call or message the floor desk to check size availability or
                  hold an item for pickup.
                </p>
                <a
                  href={SHOP_CONFIG.phoneHref}
                  className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {SHOP_CONFIG.phone}
                </a>
                <a
                  href={`https://wa.me/${SHOP_CONFIG.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: "outline",
                    className: "mt-1 h-11 w-full gap-2",
                  })}
                >
                  <WhatsAppIcon />
                  Message on WhatsApp
                </a>
              </div>

              <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-6">
                <h3 className="font-serif text-xl text-foreground">
                  Email &amp; Counter Help
                </h3>
                <a
                  href={`mailto:${SHOP_CONFIG.email}`}
                  className="inline-flex min-h-11 items-center break-all text-sm text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {SHOP_CONFIG.email}
                </a>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {SHOP_CONFIG.counterNote}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-card/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-2">
              <p className="font-serif text-xl text-foreground">
                {SHOP_CONFIG.name}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {SHOP_CONFIG.address}, {SHOP_CONFIG.city}
              </p>
              <a
                href={SHOP_CONFIG.phoneHref}
                className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {SHOP_CONFIG.phone}
              </a>
            </div>
            <nav
              aria-label="Footer"
              className="flex flex-wrap items-start gap-x-6 gap-y-1 text-sm text-muted-foreground"
            >
              {[
                { href: "#about", label: "About" },
                { href: "#collections", label: "Collections" },
                { href: "#streaks", label: "Streak Cards" },
                { href: "#visit", label: "Visit Us" },
                { href: "/login", label: "Sign In" },
                { href: "/tracker", label: "My Tracker" },
              ].map((item) => (
                <NavLink
                  key={item.label}
                  href={item.href}
                  className="inline-flex min-h-11 items-center transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <Suspense
            fallback={
              <p className="text-sm text-muted-foreground">© City Fashion</p>
            }
          >
            <Copyright />
          </Suspense>
        </div>
      </footer>
    </>
  );
}

async function Copyright() {
  await io();
  return (
    <p className="text-sm text-muted-foreground">
      © {new Date().getFullYear()} City Fashion
    </p>
  );
}
