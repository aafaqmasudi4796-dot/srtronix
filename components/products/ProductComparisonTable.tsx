'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  GitCompareArrows,
  RotateCcw,
} from 'lucide-react';
import type { Product } from '@/types/product';

interface ProductComparisonTableProps {
  products: Product[];
  selectedCategory: string;
}

function getSpecValue(product: Product, label: string): string {
  const fromKey = product.keySpecs.find(
    (s) => s.label.toLowerCase() === label.toLowerCase()
  );
  if (fromKey) return fromKey.value;

  for (const group of product.fullSpecs) {
    const match = group.items.find(
      (s) => s.label.toLowerCase() === label.toLowerCase()
    );
    if (match) return match.value;
  }
  return '—';
}

export function ProductComparisonTable({
  products,
  selectedCategory,
}: ProductComparisonTableProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareOnlySelected, setCompareOnlySelected] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const visibleProducts = useMemo(() => {
    if (compareOnlySelected && selectedIds.length >= 2) {
      const filtered = products.filter((p) => selectedIds.includes(p.id));
      if (filtered.length >= 2) return filtered;
    }
    return products;
  }, [products, compareOnlySelected, selectedIds]);

  const toggleProductSelection = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((item) => item !== id);
        if (next.length < 2) setCompareOnlySelected(false);
        return next;
      }
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const slideColumns = (direction: 'prev' | 'next') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const step = 180;
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const sideBySideRows = useMemo(() => {
    const labelSet = new Set<string>();
    for (const p of visibleProducts) {
      for (const s of p.keySpecs) {
        labelSet.add(s.label);
      }
    }
    return Array.from(labelSet);
  }, [visibleProducts]);

  if (products.length === 0) return null;

  const isSideBySide = compareOnlySelected && visibleProducts.length >= 2;

  return (
    <section
      id="product-comparison"
      aria-label="Product comparison table"
      className="mt-14 sm:mt-20 pt-10 sm:pt-14 border-t border-white/10"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#4A7EB8]/15 border border-[#4A7EB8]/35 text-sky-200 text-xs font-semibold uppercase tracking-wider">
            <GitCompareArrows className="w-3.5 h-3.5 text-[#4A7EB8]" />
            <span>Technical Comparison</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Compare {selectedCategory === 'All' ? 'All Instruments' : selectedCategory}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
            Compare key specifications side by side using verified catalog data. Select 2 to 4 instruments to switch into a focused column-by-column view.
          </p>
        </div>

        {/* Comparison Controls + Mobile Slide Arrows */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 sm:gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-neutral-400 px-3 py-1.5 rounded-full border border-white/10 bg-[#0E0E12]">
              Selected: <strong className="text-white">{selectedIds.length}</strong> / 4
            </span>

            {selectedIds.length >= 2 && (
              <button
                type="button"
                onClick={() => setCompareOnlySelected((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isSideBySide
                    ? 'bg-[#4A7EB8] text-white hover:bg-[#3B6CA3]'
                    : 'bg-[#FF6B00] text-white hover:bg-[#E55D00]'
                }`}
              >
                <GitCompareArrows className="w-3.5 h-3.5" />
                <span>
                  {isSideBySide
                    ? 'Show Full Table'
                    : `Compare Selected (${selectedIds.length})`}
                </span>
              </button>
            )}

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setCompareOnlySelected(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0E0E12] px-3.5 py-1.5 text-xs font-semibold text-neutral-300 hover:border-white/30 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Column slide buttons for touch/small screens */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={() => slideColumns('prev')}
              aria-label="Slide table to previous column"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0E0E12] text-white hover:border-[#4A7EB8] hover:text-[#4A7EB8] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => slideColumns('next')}
              aria-label="Slide table to next column"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0E0E12] text-white hover:border-[#4A7EB8] hover:text-[#4A7EB8] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Unified Smooth Horizontal Sliding Table (Mobile + Tablet + Desktop) */}
      <div className="relative rounded-2xl border border-white/10 bg-[#0E0E12] overflow-hidden shadow-2xl shadow-black/60">
        {/* Subtle right-edge scroll hint fade on mobile/tablet */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-[#0E0E12] to-transparent lg:hidden"
          aria-hidden="true"
        />

        <div
          ref={scrollContainerRef}
          style={{ WebkitOverflowScrolling: 'touch' }}
          className="overflow-x-auto scroll-smooth snap-x snap-mandatory overscroll-x-contain"
        >
          {isSideBySide ? (
            <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-[#08080C]">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-[132px] min-w-[132px] sm:w-44 lg:w-52 bg-[#08080C] px-3 sm:px-5 py-4 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-400 border-r border-white/10 shadow-[4px_0_12px_rgba(0,0,0,0.45)]"
                  >
                    Specification
                  </th>
                  {visibleProducts.map((product) => (
                    <th
                      key={product.id}
                      scope="col"
                      className="snap-start min-w-[185px] sm:min-w-[210px] px-3.5 sm:px-5 py-4 align-top border-r border-white/5 last:border-r-0"
                    >
                      <div className="flex flex-col gap-2.5">
                        <Link
                          href={`/products/${product.slug}`}
                          className="relative h-20 sm:h-24 w-full rounded-xl border border-white/10 bg-[#16161C] overflow-hidden block"
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            unoptimized
                            sizes="220px"
                            className="object-contain p-2"
                          />
                        </Link>
                        <div>
                          <span className="inline-block rounded-full border border-[#4A7EB8]/35 bg-[#4A7EB8]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-200 mb-1">
                            {product.category}
                          </span>
                          <Link
                            href={`/products/${product.slug}`}
                            className="block text-xs sm:text-sm font-bold text-white hover:text-[#4A7EB8] transition-colors leading-snug"
                          >
                            {product.name}
                          </Link>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr className="hover:bg-white/[0.02]">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-[#0E0E12] px-3 sm:px-5 py-3.5 text-[11px] sm:text-xs font-semibold text-neutral-300 border-r border-white/10 shadow-[4px_0_12px_rgba(0,0,0,0.45)]"
                  >
                    Overview
                  </th>
                  {visibleProducts.map((product) => (
                    <td
                      key={`${product.id}-overview`}
                      className="snap-start px-3.5 sm:px-5 py-3.5 text-xs text-neutral-400 leading-relaxed border-r border-white/5 last:border-r-0"
                    >
                      {product.shortDescription}
                    </td>
                  ))}
                </tr>

                {sideBySideRows.map((label) => (
                  <tr key={label} className="hover:bg-white/[0.02] transition-colors">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-[#0E0E12] px-3 sm:px-5 py-3 text-[11px] sm:text-xs font-semibold text-[#FF8A33] border-r border-white/10 shadow-[4px_0_12px_rgba(0,0,0,0.45)]"
                    >
                      {label}
                    </th>
                    {visibleProducts.map((product) => {
                      const val = getSpecValue(product, label);
                      return (
                        <td
                          key={`${product.id}-${label}`}
                          className={`snap-start px-3.5 sm:px-5 py-3 text-xs font-medium border-r border-white/5 last:border-r-0 ${
                            val === '—' ? 'text-neutral-600' : 'text-white'
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                <tr className="hover:bg-white/[0.02]">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-[#0E0E12] px-3 sm:px-5 py-3.5 text-[11px] sm:text-xs font-semibold text-neutral-300 border-r border-white/10 shadow-[4px_0_12px_rgba(0,0,0,0.45)]"
                  >
                    Primary Application
                  </th>
                  {visibleProducts.map((product) => (
                    <td
                      key={`${product.id}-app`}
                      className="snap-start px-3.5 sm:px-5 py-3.5 text-xs text-neutral-300 leading-relaxed border-r border-white/5 last:border-r-0"
                    >
                      {product.applications?.[0] || '—'}
                    </td>
                  ))}
                </tr>

                <tr className="bg-[#08080C]">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-[#08080C] px-3 sm:px-5 py-4 text-[11px] sm:text-xs font-semibold text-neutral-400 border-r border-white/10 shadow-[4px_0_12px_rgba(0,0,0,0.45)]"
                  >
                    Actions
                  </th>
                  {visibleProducts.map((product) => (
                    <td
                      key={`${product.id}-actions`}
                      className="snap-start px-3.5 sm:px-5 py-4 border-r border-white/5 last:border-r-0"
                    >
                      <div className="flex flex-col gap-2">
                        <Link
                          href={`/contact?product=${encodeURIComponent(product.name)}#inquire`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FF6B00] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#E55D00] transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Request Quote</span>
                        </Link>
                        <Link
                          href={`/products/${product.slug}`}
                          className="inline-flex items-center justify-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-neutral-200 hover:border-[#4A7EB8] hover:text-white transition-colors"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[980px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-[#08080C] text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-[184px] min-w-[184px] sm:w-[250px] sm:min-w-[250px] bg-[#08080C] px-3 sm:px-4 py-3.5 border-r border-white/10 shadow-[4px_0_12px_rgba(0,0,0,0.45)]"
                  >
                    <span className="sm:hidden">Instrument</span>
                    <span className="hidden sm:inline">Instrument (Select 2–4 to Compare)</span>
                  </th>
                  <th scope="col" className="snap-start px-3.5 sm:px-4 py-3.5 min-w-[155px]">
                    Category
                  </th>
                  <th scope="col" className="snap-start px-3.5 sm:px-4 py-3.5 min-w-[165px]">
                    Key Spec 1
                  </th>
                  <th scope="col" className="snap-start px-3.5 sm:px-4 py-3.5 min-w-[165px]">
                    Key Spec 2
                  </th>
                  <th scope="col" className="snap-start px-3.5 sm:px-4 py-3.5 min-w-[165px]">
                    Key Spec 3
                  </th>
                  <th scope="col" className="snap-start px-3.5 sm:px-4 py-3.5 min-w-[175px]">
                    Primary Application
                  </th>
                  <th scope="col" className="snap-start px-3.5 sm:px-4 py-3.5 text-right min-w-[148px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {visibleProducts.map((product) => {
                  const isChecked = selectedIds.includes(product.id);
                  const limitReached = !isChecked && selectedIds.length >= 4;

                  return (
                    <tr
                      key={product.id}
                      className={`transition-colors ${
                        isChecked ? 'bg-[#4A7EB8]/10' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <th
                        scope="row"
                        className={`sticky left-0 z-10 px-2.5 sm:px-4 py-3 sm:py-3.5 border-r border-white/10 font-normal shadow-[4px_0_12px_rgba(0,0,0,0.45)] ${
                          isChecked ? 'bg-[#111C2C]' : 'bg-[#0E0E12]'
                        }`}
                      >
                        <div className="flex items-center gap-2 sm:gap-3">
                          <button
                            type="button"
                            onClick={() => toggleProductSelection(product.id)}
                            disabled={limitReached}
                            aria-pressed={isChecked}
                            aria-label={
                              isChecked
                                ? `Remove ${product.name} from comparison`
                                : `Select ${product.name} to compare`
                            }
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                              isChecked
                                ? 'border-[#4A7EB8] bg-[#4A7EB8] text-white'
                                : 'border-white/25 bg-black/60 hover:border-[#4A7EB8]'
                            }`}
                          >
                            {isChecked && <Check className="h-3.5 w-3.5" />}
                          </button>

                          <Link
                            href={`/products/${product.slug}`}
                            className="group flex items-center gap-2 sm:gap-3 min-w-0"
                          >
                            <div className="relative h-10 w-11 sm:h-11 sm:w-14 shrink-0 rounded-lg border border-white/10 bg-[#16161C] overflow-hidden">
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                unoptimized
                                sizes="56px"
                                className="object-contain p-1"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11.5px] sm:text-sm font-bold text-white group-hover:text-[#FF8A33] transition-colors truncate max-w-[92px] sm:max-w-[155px]">
                                {product.name}
                              </div>
                              {product.badge && (
                                <div className="text-[9.5px] sm:text-[10px] font-medium text-[#4A7EB8] truncate max-w-[92px] sm:max-w-[155px]">
                                  {product.badge}
                                </div>
                              )}
                            </div>
                          </Link>
                        </div>
                      </th>

                      <td className="snap-start px-3.5 sm:px-4 py-3.5">
                        <span className="inline-block rounded-full border border-white/10 bg-black/60 px-2.5 py-0.5 text-[10.5px] font-medium text-neutral-300 whitespace-nowrap">
                          {product.category}
                        </span>
                      </td>

                      {[0, 1, 2].map((idx) => {
                        const spec = product.keySpecs[idx];
                        return (
                          <td
                            key={`${product.id}-ks-${idx}`}
                            className="snap-start px-3.5 sm:px-4 py-3.5 align-middle"
                          >
                            {spec ? (
                              <div>
                                <div className="text-[10px] uppercase tracking-wider text-neutral-500">
                                  {spec.label}
                                </div>
                                <div className="text-xs font-semibold text-white">
                                  {spec.value}
                                </div>
                              </div>
                            ) : (
                              <span className="text-neutral-600">—</span>
                            )}
                          </td>
                        );
                      })}

                      <td className="snap-start px-3.5 sm:px-4 py-3.5 text-xs text-neutral-400 leading-snug max-w-[200px]">
                        {product.applications?.[0] || '—'}
                      </td>

                      <td className="snap-start px-3.5 sm:px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/contact?product=${encodeURIComponent(product.name)}#inquire`}
                            className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-[#FF6B00] hover:text-white transition-colors"
                          >
                            Quote
                          </Link>
                          <Link
                            href={`/products/${product.slug}`}
                            aria-label={`View details for ${product.name}`}
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-neutral-200 hover:border-[#FF6B00] hover:text-[#FF8A33] transition-colors"
                          >
                            <span>Specs</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#08080C] px-4 sm:px-5 py-3 text-[11px] text-neutral-400">
          <span>
            Showing <strong className="text-white">{visibleProducts.length}</strong>{' '}
            {visibleProducts.length === 1 ? 'instrument' : 'instruments'} · Verified SRTRONIX catalog specs.
          </span>
          <span className="lg:hidden text-[#4A7EB8] font-medium">
            Swipe or use ← → to slide columns
          </span>
        </div>
      </div>
    </section>
  );
}
