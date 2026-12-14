// components/products/ProductCatalogView.tsx
"use client";

import React, { useState, useMemo } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Filter, Search, X } from "lucide-react";
import { products } from "@/data/products";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/products/ProductCard";
import { HeroMotion } from "@/components/motion/MotionPrimitives";

export function ProductCatalogView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  }, []);

  const urlCategory = searchParams.get("category") || "All";
  const urlSearch = searchParams.get("search") || "";

  const selectedCategory = categories.includes(urlCategory) ? urlCategory : "All";
  const [prevUrlSearch, setPrevUrlSearch] = useState<string>(urlSearch);
  const [searchQuery, setSearchQuery] = useState<string>(urlSearch);

  if (prevUrlSearch !== urlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchQuery(urlSearch);
  }

  const updateUrlParams = (cat: string, query: string) => {
    const params = new URLSearchParams();
    if (cat && cat !== "All") params.set("category", cat);
    if (query.trim()) params.set("search", query.trim());
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleCategoryChange = (cat: string) => {
    updateUrlParams(cat, searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    router.replace(pathname, { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.keySpecs.some(
          (s) => s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)
        )
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="w-full bg-[#09090b] text-slate-100 min-h-screen">
      <Container size="wide" className="pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24">
        {/* CATALOG HEADER */}
        <HeroMotion className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0f2a4a]/80 border border-[#4A7EB8]/40 text-[#7bb0ed] text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#4A7EB8]" />
              <span>SRTRONIX Instrument Catalog</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
              Precision Test &amp; Measurement Equipment
            </h1>

            <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-normal">
              Explore our complete range of smart workbench systems, digital oscilloscopes, linear DC power supplies, and calibration instruments engineered &amp; assembled in India.
            </p>
          </div>

          {/* SEARCH INPUT */}
          <div className="w-full lg:w-80 shrink-0">
            <label htmlFor="catalog-search" className="sr-only">
              Search instruments
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search model, category, or spec..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#4A7EB8] focus:border-[#4A7EB8] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </HeroMotion>

        {/* CATEGORY FILTER TABS (Scrollable on mobile) */}
        <HeroMotion
          delay={0.08}
          role="tablist"
          aria-label="Filter instruments by category"
          className="mb-8 sm:mb-10 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-400 pr-2 shrink-0">
            <Filter className="w-3.5 h-3.5 text-[#4A7EB8]" />
            <span>Filter:</span>
          </span>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleCategoryChange(cat)}
                className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                  isSelected
                    ? "text-white"
                    : "border border-neutral-800 bg-neutral-900/60 text-neutral-300 hover:border-neutral-700 hover:text-white"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="catalog-active-category"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#4A7EB8] shadow-md shadow-[#4A7EB8]/30"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </HeroMotion>

        {/* PRODUCT GRID */}
        <section aria-label="Instruments catalog grid" className="grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex"
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </section>

        <AnimatePresence>
          {filteredProducts.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="text-center py-16 space-y-4"
            >
              <p className="text-slate-400 text-sm sm:text-base">
                No instruments matched your current filter or search query.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2a4a] border border-[#4A7EB8]/50 px-4 py-2 text-xs font-semibold text-[#7bb0ed] hover:bg-[#173b64] hover:text-white transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </div>
  );
}
