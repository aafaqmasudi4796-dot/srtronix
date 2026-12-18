'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
} from 'lucide-react';

import { products, productCategories } from '@/data/products';
import { Product } from '@/types/product';

interface ProductsMegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProductsMegaMenu({
  isOpen,
  onClose,
}: ProductsMegaMenuProps) {
  const [hoveredProduct, setHoveredProduct] = useState<Product>(products[0]);

  if (!isOpen || !products.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.985 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="absolute top-full left-1/2 -translate-x-1/2 mt-2.5
        z-50 w-[92vw] max-w-5xl overflow-hidden rounded-3xl
        border border-white/15 bg-[#0B0B0F]/98 backdrop-blur-xl p-4 sm:p-5
        text-white shadow-2xl shadow-black/90"
    >
      {/* Top Header */}
      <div className="mb-3.5 flex flex-col gap-2 border-b border-white/10 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF8A33]">
            <Sparkles className="h-3.5 w-3.5 text-[#FF6B00]" />
            <span>Explore SRTRONIX Instruments</span>
          </div>

          <p className="mt-0.5 text-[11px] text-neutral-400">
            Move your cursor over any product to preview its details.
          </p>
        </div>

        <Link
          href="/products"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8A33] transition-colors hover:text-white"
        >
          <span>Open Full Catalog</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Product List */}
        <div className="lg:col-span-7">
          <div className="mb-1.5 flex items-center justify-between px-2.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
            <span>Our Products</span>
            <span className="hidden sm:inline">Category / Key Specification</span>
          </div>

          <div className="max-h-[360px] space-y-1 overflow-y-auto pr-1">
            {products.map((product) => {
              const isSelected = hoveredProduct.id === product.id;

              return (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  onClick={onClose}
                  onMouseEnter={() => setHoveredProduct(product)}
                  onFocus={() => setHoveredProduct(product)}
                  className={`group relative flex items-center justify-between gap-2.5 overflow-hidden rounded-xl border px-2.5 py-1.5 transition-all duration-150 ${
                    isSelected
                      ? 'border-[#FF6B00]/50 bg-[#FF6B00]/15 text-white'
                      : 'border-white/[0.05] bg-[#121217] text-neutral-300 hover:border-white/15 hover:bg-[#191920]'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="active-product-indicator"
                      className="absolute left-0 top-0 h-full w-[3px] rounded-full bg-[#FF6B00]"
                      transition={{ duration: 0.18 }}
                    />
                  )}

                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black p-1">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="32px"
                        className="object-contain p-0.5"
                      />
                    </div>

                    <div className="min-w-0">
                      <div
                        className={`truncate text-xs font-semibold transition-colors ${
                          isSelected ? 'text-[#FF8A33]' : 'group-hover:text-white'
                        }`}
                      >
                        {product.name}
                      </div>

                      <div className="mt-0.5 truncate text-[9.5px] text-neutral-500 sm:hidden">
                        {product.category}
                      </div>
                    </div>
                  </div>

                  <div className="hidden shrink-0 items-center gap-2 sm:flex">
                    <span className="rounded-full border border-white/10 bg-black/60 px-2.5 py-0.5 text-[9.5px] font-medium text-neutral-400">
                      {product.category}
                    </span>

                    <span className="max-w-[120px] truncate text-right font-mono text-[9.5px] text-neutral-400">
                      {product.keySpecs[0]?.value}
                    </span>

                    <ChevronRight
                      className={`h-3.5 w-3.5 transition-all duration-200 ${
                        isSelected
                          ? 'translate-x-0.5 text-[#FF8A33]'
                          : 'text-neutral-600 group-hover:text-white'
                      }`}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Dynamic Product Preview */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={hoveredProduct.id}
              initial={{ opacity: 0, y: 6, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.99 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#121217] p-3.5 sm:p-4 shadow-xl"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6B00]/35 bg-[#FF6B00]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#FF8A33]">
                    <Sparkles className="h-3 w-3 text-[#FF6B00]" />
                    {hoveredProduct.badge || hoveredProduct.category}
                  </span>

                  <span className="text-[9px] font-mono tracking-wider text-neutral-500">
                    SRTRONIX
                  </span>
                </div>

                <Link
                  href={`/products/${hoveredProduct.slug}`}
                  onClick={onClose}
                  className="group relative my-2 block aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-black p-2"
                >
                  <Image
                    src={hoveredProduct.image}
                    alt={hoveredProduct.name}
                    fill
                    quality={100}
                    unoptimized={true}
                    sizes="(max-width: 1024px) 100vw, 380px"
                    className="object-contain p-1 transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-[#121217] text-neutral-400 transition-all group-hover:border-[#FF6B00] group-hover:text-[#FF8A33]">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </div>
                </Link>

                <Link
                  href={`/products/${hoveredProduct.slug}`}
                  onClick={onClose}
                  className="group"
                >
                  <h3 className="text-sm font-bold text-white transition-colors group-hover:text-[#FF8A33]">
                    {hoveredProduct.name}
                  </h3>
                </Link>

                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-neutral-400">
                  {hoveredProduct.shortDescription}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-2.5">
                  {hoveredProduct.keySpecs.slice(0, 4).map((spec, index) => (
                    <div
                      key={`${spec.label}-${index}`}
                      className="rounded-lg border border-white/10 bg-black/70 p-1.5"
                    >
                      <div className="truncate text-[8.5px] font-semibold uppercase tracking-wider text-[#FF8A33]">
                        {spec.label}
                      </div>

                      <div className="mt-0.5 truncate text-[10px] font-semibold text-neutral-200">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-2.5">
                <Link
                  href={`/products/${hoveredProduct.slug}`}
                  onClick={onClose}
                  className="group inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FF6B00] px-3 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#E55D00]"
                >
                  <span>View Details</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href={`/contact?product=${encodeURIComponent(
                    hoveredProduct.name
                  )}`}
                  onClick={onClose}
                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-black px-3.5 py-2 text-xs font-semibold text-white transition-all hover:border-[#FF6B00] hover:text-[#FF8A33]"
                >
                  Inquire
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Category Links */}
      <div className="mt-3.5 flex flex-col gap-2.5 border-t border-white/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[9.5px] font-semibold uppercase tracking-wider text-neutral-500">
            Categories:
          </span>

          {productCategories.slice(1).map((category) => (
            <Link
              key={category}
              href={`/products?category=${encodeURIComponent(category)}`}
              onClick={onClose}
              className="rounded-full border border-white/10 bg-[#141418] px-2.5 py-1 text-[9.5px] text-neutral-300 transition-colors hover:border-[#FF6B00] hover:text-[#FF8A33]"
            >
              {category}
            </Link>
          ))}
        </div>

        <Link
          href="/products"
          onClick={onClose}
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#FF8A33] transition-colors hover:text-white"
        >
          <span>Complete Catalog ({products.length})</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}
