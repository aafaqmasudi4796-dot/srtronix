import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import {
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';

const TRUST_METRICS = [
  { value: '0.05%', label: 'Precision Tolerance' },
  { value: '100%', label: 'Domestic Assembly' },
  { value: '1500 mm', label: 'Custom Heavy Bench' },
  { value: 'SCPI', label: 'Full Lab Automation' },
];

export function TrustSection() {
  return (
    <section className="pt-6 sm:pt-3 pb-8 sm:pb-12 md:pb-14 bg-[#09090b] border-b border-slate-800/80">
      <Container>
        <div className="max-w-4xl mx-auto">
          {/* Verified Brand & Quality Banner */}
          <ScrollReveal>
            <div className="flex flex-col items-center justify-center p-5 sm:p-7 rounded-2xl bg-gradient-to-r from-[#0f2a4a]/40 via-slate-900/80 to-[#0f2a4a]/40 border border-[#4A7EB8]/30 shadow-md text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0f2a4a]/80 border border-[#4A7EB8]/40 text-xs font-semibold uppercase tracking-wider text-[#7bb0ed]">
                <ShieldCheck className="w-4 h-4 text-[#7bb0ed]" />
                <span>Direct Manufacturer &amp; OEM Supply</span>
              </div>

              {/* Main Headline */}
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Precision Laboratory Instruments Engineered in Bengaluru, India
              </h2>

              {/* Subtitle / Details */}
              <p className="text-xs sm:text-sm text-slate-400 font-normal">
                Factory Calibrated · Heavy-Duty Mild Steel Construction · Direct Engineering Support
              </p>
            </div>
          </ScrollReveal>

          {/* Value props badges */}
          <StaggerGroup className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10 pt-8 border-t border-slate-800/80 text-center">
            {TRUST_METRICS.map((metric) => (
              <StaggerItem key={metric.label} className="space-y-1">
                <div className="text-xl sm:text-2xl font-bold text-white">{metric.value}</div>
                <div className="text-xs text-slate-400 font-medium">{metric.label}</div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </Container>
    </section>
  );
}

export default TrustSection;
