import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { products } from '@/data/products';
import {
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
  TiltSurface,
  CountUpMetric,
} from '@/components/motion/MotionPrimitives';

const CATEGORY_NAMES = [
  'Oscilloscopes',
  'DC Power Supplies',
  'Smart Workbench Systems',
  'LCR Meters',
];

const CATEGORY_IMAGE_OVERRIDE: Record<string, string> = {
  Oscilloscopes: '/assets/images/benchtop_oscilloscope.png',
};

const CATEGORY_SHOWCASE = CATEGORY_NAMES.map((name) => {
  const categoryProducts = products.filter((p) => p.category === name);
  return {
    name,
    count: categoryProducts.length,
    image: CATEGORY_IMAGE_OVERRIDE[name] || categoryProducts[0]?.image || '/assets/images/benchtop_oscilloscope.png',
    href: `/products?category=${encodeURIComponent(name)}`,
  };
});

const TRUST_METRICS = [
  { value: '0.05%', label: 'Precision Tolerance' },
  { value: '100%', label: 'Domestic Assembly' },
  { value: '1500 mm', label: 'Custom Heavy Bench' },
  { value: 'SCPI', label: 'Full Lab Automation' },
];

export function TrustSection() {
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-black border-b border-white/10">
      <Container>
        {/* NUVIO "SHOP BY CATEGORY" ROW */}
        <ScrollReveal className="flex flex-wrap items-center justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Browse by Instrument Category
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Factory Calibrated · Heavy-Duty Mild Steel Construction · Direct Engineering Support
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0E0E12] px-4 py-2 text-xs font-semibold text-white hover:border-[#FF6B00] hover:text-[#FF8A33] transition-colors"
          >
            <span>All {products.length} Instruments</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF6B00] text-white">
              <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </ScrollReveal>

        <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORY_SHOWCASE.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;

            return (
              <StaggerItem key={cat.name} className="flex">
                <TiltSurface maxTilt={4} hoverY={-4} className="flex w-full">
                  <Link
                    href={cat.href}
                    className="group flex w-full flex-col justify-between rounded-2xl border border-white/10 bg-[#0E0E12] p-5 hover:border-[#FF6B00]/60 hover:shadow-xl hover:shadow-black/70 transition-[border-color,box-shadow] duration-300"
                  >
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-[#FF8A33] transition-colors">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          {count} {count === 1 ? 'Model' : 'Models'} Available
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A33] shrink-0">
                        View All
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>

                    <div className="relative aspect-[4/3] w-full rounded-xl bg-[#16161C] border border-white/10 overflow-hidden p-3">
                      <Image
                        src={cat.image}
                        alt={`${cat.name} by SRTRONIX Instruments`}
                        fill
                        quality={100}
                        unoptimized={true}
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </Link>
                </TiltSurface>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* VERIFIED DIRECT MANUFACTURER SUMMARY + 4 METRICS */}
        <ScrollReveal className="mt-12 rounded-2xl border border-white/10 bg-[#0E0E12] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/35 text-[11px] font-semibold uppercase tracking-wider text-[#FF8A33]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B00]" />
                <span>Direct Manufacturer &amp; OEM Supply</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white pt-1">
                Precision Laboratory Instruments Engineered in Bengaluru, India
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-neutral-400">
              Turnkey test systems &amp; factory calibration across India
            </p>
          </div>

          <StaggerGroup className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 text-center">
            {TRUST_METRICS.map((metric) => (
              <StaggerItem key={metric.label} className="space-y-1">
                <div className="text-xl sm:text-2xl font-extrabold text-white">
                  {metric.value === '0.05%' ? (
                    <CountUpMetric value={0.05} decimals={2} suffix="%" />
                  ) : metric.value === '100%' ? (
                    <CountUpMetric value={100} suffix="%" />
                  ) : metric.value === '1500 mm' ? (
                    <CountUpMetric value={1500} suffix=" mm" />
                  ) : (
                    metric.value
                  )}
                </div>
                <div className="text-xs text-neutral-400 font-medium">{metric.label}</div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </ScrollReveal>
      </Container>
    </section>
  );
}

export default TrustSection;
