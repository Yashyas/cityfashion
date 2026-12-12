"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import catalog from "@/data/catalog.json";

interface CatalogCategory {
  id: string;
  name: string;
  summary: string;
  items: string[];
}

const categories = catalog.categories as CatalogCategory[];

export function StoreCatalog() {
  const [activeCategory, setActiveCategory] =
    useState<CatalogCategory | null>(null);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl tracking-tight text-foreground">
          In-Store Categories
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground">
          Every rack is stocked for daily wear, office formals, and weekend
          layering. Tap any category below to view the fabrics, fits, and
          styles currently available on the floor.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <Image
            src="/images/boutique-collection.png"
            alt="City Fashion shirts, denim and knitwear in store"
            width={1200}
            height={896}
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="w-full h-64 sm:h-80 object-cover rounded-xl border border-border/80"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 lg:col-span-7">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category)}
              className="flex min-h-28 flex-col items-start justify-between gap-2 rounded-xl border border-border/80 bg-card p-4 text-left touch-manipulation transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary/60 active:translate-y-0 active:scale-[0.99] active:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <div className="flex flex-col gap-1">
                <span className="font-serif text-lg leading-snug text-foreground">
                  {category.name}
                </span>
                <span className="hidden sm:block text-xs leading-relaxed text-muted-foreground line-clamp-2">
                  {category.summary}
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-medium text-foreground tabular-nums">
                {category.items.length} styles
                <ArrowUpRight
                  className="size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      <Dialog
        open={activeCategory !== null}
        onOpenChange={(open) => {
          if (!open) setActiveCategory(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              {activeCategory?.name}
            </DialogTitle>
            <DialogDescription>{activeCategory?.summary}</DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-2.5">
            {activeCategory?.items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-sm leading-relaxed text-foreground"
              >
                <Check
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-lg bg-secondary/60 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
            Ask at the counter for available sizes and colours.
          </p>
        </DialogContent>
      </Dialog>
    </section>
  );
}
