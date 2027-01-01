'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { products } from '@/data/products';
import {
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
  TiltSurface,
} from '@/components/motion/MotionPrimitives';

export function FeaturedProducts() {
  const featuredIds = [
    'handheld-oscilloscope-hds272s',
    'dc-power-supply-mps-200',
    'electronic-smart-work-station',
  ];

  const featuredItems = featuredIds
    .map((id) => products.find((p) => p.id === id))
    .filter((product) => product !== undefined);

  return (
    <section
      id="featured-products"
      className="bg-black py-12 sm:py-16 lg:py-20 border-b border-white/10 scroll-mt-20"
    >
      <Container>
        {/* NUVIO OVERLAPPING HEADER BANNER + DARK OBSIDIAN FLOATING CONTAINER */}
        <ScrollReveal className="rounded-3xl bg-gradient-to-r from-[#1E1510] via-[#342319] to-[#1A120E] border border-white/10 text-white px-6 sm:px-10 pt-10 sm:pt-12 pb-20 sm:pb-24 text-center shadow-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-200 mb-3">
            <Sparkles className="w-3 h-3 text-[#FF8A33]" />
            Featured Laboratory Systems
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            Core Laboratory Solutions
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm md:text-base text-stone-300 max-w-2xl mx-auto leading-relaxed">
            High-precision instruments engineered for daily testing accuracy, laboratory durability, and field service agility.
          </p>
        </ScrollReveal>

        {/* FLOATING DARK STUDIO CONTAINER */}
        <div className="relative z-10 -mt-12 sm:-mt-16 rounded-3xl border border-white/15 bg-[#0D0D11] p-6 sm:p-8 shadow-2xl shadow-black">
          <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredItems.map((product) => (
              <StaggerItem key={product.id} className="flex">
                <TiltSurface
                  maxTilt={4}
                  hoverY={-5}
                  className="group flex w-full flex-col rounded-2xl border border-white/10 bg-[#14141A] p-5 sm:p-6 transition-[border-color,box-shadow] duration-300 hover:border-[#FF6B00]/60 hover:shadow-2xl hover:shadow-black/80"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/35 px-3 py-1 text-[11px] font-semibold text-[#FF8A33]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B00]" />
                      {product.badge || product.category}
                    </span>

                    <span className="font-mono text-[10px] font-semibold text-neutral-400 bg-black/60 px-2.5 py-0.5 rounded-full border border-white/10">
                      {product.category}
                    </span>
                  </div>

                  <Link
                    href={`/products/${product.slug}`}
                    aria-label={`View ${product.name} details`}
                    className="relative mb-5 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black p-4"
                  >
                    <Image
                      src={product.image}
                      alt={`${product.name} - ${product.category} by SRTRONIX Instruments`}
                      fill
                      quality={100}
                      unoptimized={true}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain p-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col">
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="text-lg font-bold text-white transition-colors group-hover:text-[#FF8A33]">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-neutral-400">
                      {product.shortDescription}
                    </p>

                    <ul className="mt-4 space-y-2 text-xs text-neutral-300">
                      {product.keySpecs.slice(0, 3).map((spec, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/50 px-2.5 py-2"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#FF6B00]" />
                          <span>
                            <strong className="font-semibold text-white">
                              {spec.label}:
                            </strong>{' '}
                            {spec.value}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <Link
                        href={`/contact?product=${encodeURIComponent(product.name)}#inquire`}
                        className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-[#FF6B00] hover:text-white transition-colors"
                      >
                        Inquire Now
                      </Link>

                      <Link
                        href={`/products/${product.slug}`}
                        className="group/details inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-white/10 hover:text-[#FF8A33] transition-colors"
                      >
                        <span>View Details</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1 group-hover/details:translate-x-1.5" />
                      </Link>
                      </div>
                    </div>
                  </div>
                </TiltSurface>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/products"
              className="group inline-flex items-center gap-3 rounded-full bg-[#FF6B00] pl-5 pr-1.5 py-1.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#FF6B00]/20 hover:bg-[#E55D00] transition-all"
            >
              <span>Explore All Instruments</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <p className="text-xs text-neutral-400">
              Direct OEM quotes, factory calibration &amp; pan-India support
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default FeaturedProducts;
