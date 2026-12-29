'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, FileText, Info } from 'lucide-react';
import { products } from '@/data/products';
import { type InstrumentTab } from '@/lib/virtual-lab/signalEngine';
import { ScrollReveal, StaggerGroup, StaggerItem } from '@/components/motion/MotionPrimitives';

interface RelatedProductsProps {
  instrument: InstrumentTab;
}

const INSTRUMENT_PRODUCT_MAP: Record<
  InstrumentTab,
  {
    heading: string;
    subtitle: string;
    productIds: string[];
    note?: string;
  }
> = {
  oscilloscope: {
    heading: 'Explore Real SRTRONIX Oscilloscopes',
    subtitle:
      'Transition from simulation to real-world measurements with benchtop, handheld, and touchscreen digital storage oscilloscopes.',
    productIds: [
      'bench-oscilloscope-sds1102',
      'handheld-oscilloscope-hds272s',
      'tablet-oscilloscope-tao3000',
    ],
  },
  generator: {
    heading: 'Explore Signal & Waveform Generators',
    subtitle:
      'Actual signal generation hardware available in the SRTRONIX catalogue for precision bench testing and field diagnostics.',
    productIds: ['waveform-generator-ag4151', 'handheld-oscilloscope-hds272s'],
    note: 'The HDS272S combines a 70 MHz dual-channel oscilloscope, 20,000-count DMM, and built-in signal generator in one handheld unit.',
  },
  spectrum: {
    heading: 'Frequency & Harmonic Analysis Equipment',
    subtitle:
      'While our current catalogue does not list a standalone RF spectrum analyser, these SRTRONIX instruments include built-in FFT frequency-domain and harmonic analysis.',
    productIds: ['bench-oscilloscope-sds1102', 'owon-owh9800-series-power-meter'],
    note: 'Need a dedicated RF spectrum analyser for your laboratory? Use Request a Quote to ask our Bengaluru engineering desk about custom sourcing.',
  },
  multimeter: {
    heading: 'Explore Real SRTRONIX Multimeters',
    subtitle:
      'Move from simulated probing to field-ready True-RMS handheld multimeters and multi-function scopes.',
    productIds: ['clamp-multimeter-cm2100b', 'handheld-oscilloscope-hds272s'],
  },
  'power-supply': {
    heading: 'Explore DC Power Supplies & Electronic Loads',
    subtitle:
      'Precision programmable bench DC supplies and electronic loads from the verified SRTRONIX catalogue.',
    productIds: [
      'dc-power-supply-mps-200',
      '3-in-1-power-supply-spm3103',
      'owon-oel85-series-dc-electronic-load',
    ],
  },
};

export function RelatedProducts({ instrument }: RelatedProductsProps) {
  const config = INSTRUMENT_PRODUCT_MAP[instrument];
  const matchedProducts = config.productIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <ScrollReveal className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-4 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4A7EB8]/10 border border-[#4A7EB8]/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#081938] mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4A7EB8]" />
            SRTRONIX Hardware Catalogue
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-[#081938] tracking-tight">
            {config.heading}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-2xl">
            {config.subtitle}
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex shrink-0 items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1D4ED8] hover:text-[#081938] transition-colors"
        >
          <span>View Full Catalogue</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {config.note && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#4A7EB8]/25 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700">
          <Info className="h-4 w-4 shrink-0 text-[#4A7EB8] mt-0.5" />
          <span>{config.note}</span>
        </div>
      )}

      <StaggerGroup
        staggerDelay={0.06}
        className={`grid grid-cols-1 gap-5 ${
          matchedProducts.length === 2
            ? 'md:grid-cols-2'
            : 'md:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {matchedProducts.map((product) => (
          <StaggerItem key={product.id} className="flex">
            <article className="group flex w-full flex-col rounded-2xl border border-slate-200 bg-slate-50/60 overflow-hidden transition-all duration-300 hover:border-[#4A7EB8]/70 hover:bg-white hover:shadow-lg hover:shadow-slate-900/5">
              <Link
                href={`/products/${product.slug}`}
                className="relative aspect-[16/10] w-full bg-[#071120] border-b border-slate-200 overflow-hidden flex items-center justify-center p-4"
                aria-label={`View specifications for ${product.name}`}
              >
                <div className="absolute top-3 left-3 z-10">
                  <span className="inline-flex items-center rounded-full bg-[#081938]/90 border border-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-200 backdrop-blur-xs">
                    {product.category}
                  </span>
                </div>
                <Image
                  src={product.image}
                  alt={`${product.name} - ${product.category} by SRTRONIX`}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                />
              </Link>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <Link href={`/products/${product.slug}`}>
                  <h4 className="text-base font-bold text-[#081938] group-hover:text-[#1D4ED8] transition-colors">
                    {product.name}
                  </h4>
                </Link>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {product.shortDescription}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  {product.keySpecs.slice(0, 4).map((spec, idx) => (
                    <div
                      key={`${product.id}-spec-${idx}`}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    >
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#4A7EB8] truncate">
                        {spec.label}
                      </div>
                      <div className="font-semibold text-[#081938] truncate text-[11px]">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-auto pt-4">
                  <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/contact?product=${encodeURIComponent(product.name)}#inquire`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#081938] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Request a Quote</span>
                  </Link>
                  <Link
                    href={`/products/${product.slug}`}
                    className="inline-flex items-center justify-center gap-1 rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#081938] transition-colors hover:border-[#4A7EB8] hover:text-[#1D4ED8]"
                  >
                    <span>Specs</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  </div>
                </div>
              </div>
            </article>
          </StaggerItem>
        ))}
      </StaggerGroup>

      {instrument === 'spectrum' && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#081938] px-4 py-3.5 text-white">
          <div className="text-xs sm:text-sm text-slate-200">
            Looking for a dedicated RF spectrum analyser or custom bench setup?
          </div>
          <Link
            href="/contact#inquire"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#4A7EB8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#60A5FA]"
          >
            <span>Request a Quote</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </ScrollReveal>
  );
}
