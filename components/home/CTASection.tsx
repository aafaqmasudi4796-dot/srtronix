import React from 'react';
import Link from 'next/link';
import { ArrowRight, Phone, Mail, FileText } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { companyDetails } from '@/data/products';
import { ScrollReveal } from '@/components/motion/MotionPrimitives';

export function CTASection() {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-black relative overflow-hidden">
      <Container>
        <ScrollReveal className="relative rounded-3xl bg-gradient-to-br from-[#060E24] via-[#0B1938] to-[#040B1A] border border-white/10 text-white p-6 sm:p-10 md:p-12 lg:p-16 overflow-hidden shadow-2xl shadow-black">
          {/* Subtle decorative glow accents */}
          <div
            className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(255, 107, 0, 0.2) 0%, transparent 70%)',
            }}
          />
          <div
            className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(37, 99, 235, 0.2) 0%, transparent 70%)',
            }}
          />

          <div className="relative max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-amber-200 text-xs font-semibold uppercase tracking-wider border border-white/15">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
              <span>Direct Laboratory Consultation</span>
            </div>

            <h2 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Looking for the Right Test &amp; Measurement Solution?
            </h2>

            <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed font-normal">
              Connect with our team to find the right instrumentation for your laboratory, research, education, or industrial application.
            </p>

            <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#FF6B00] pl-6 pr-2 py-2 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#FF6B00]/25 hover:bg-[#E55D00] transition-all"
              >
                <span>CONTACT SRTRONIX</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#111827] transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>

              <a
                href={`tel:${companyDetails.phone}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-white hover:text-[#111827] transition-all"
              >
                <Phone className="w-4 h-4 text-[#FF8A33]" />
                <span>Call {companyDetails.phone}</span>
              </a>
            </div>

            {/* Quick response note */}
            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#FF8A33]" />
                Custom Quotations Within 24 Hours
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#FF8A33]" />
                {companyDetails.email}
              </span>
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
