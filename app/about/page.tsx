import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  Wrench,
  Zap,
  Microscope,
  ArrowRight,
  Factory,
  MapPin,
  Headphones,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { companyDetails, productCategories } from '@/data/products';
import { AboutHero } from '@/components/about/AboutHero';
import { AboutShowcase3D } from '@/components/about/AboutShowcase3D';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SITE_URL } from '@/lib/site';
import {
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
  MotionSurface,
} from '@/components/motion/MotionPrimitives';

export const metadata: Metadata = {
  title: 'About SRTRONIX | Precision Laboratory Test Instruments & Smart Workbenches',
  description:
    'Learn about SRTRONIX Instruments Private Limited in Bengaluru, India. We engineer and assemble customizable Smart Work Bench Stations, digital oscilloscopes, and precision electronic laboratory instruments.',
  keywords: [
    'about SRTRONIX',
    'SRTRONIX Instruments Private Limited',
    'test equipment manufacturer India',
    'smart work bench factory Bengaluru',
    'laboratory instruments assembly India',
    'electronic measurement instruments company',
  ],
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About SRTRONIX | Precision Lab Instruments & Smart Workbenches',
    description:
      'Engineering precision, empowering innovation. Designed, engineered, and assembled in Bengaluru, India.',
    url: `${SITE_URL}/about`,
    type: 'website',
    images: [
      {
        url: '/assets/about_laboratory_assembly_showcase.jpg',
        width: 1200,
        height: 630,
        alt: 'SRTRONIX R&D Engineering Assembly and Electronic Testing Facility in Bengaluru',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About SRTRONIX | Precision Lab Instruments & Smart Workbenches',
    description:
      'Engineering precision, empowering innovation. Designed, engineered, and assembled in Bengaluru, India.',
    images: ['/assets/about_laboratory_assembly_showcase.jpg'],
  },
};

export default function AboutPage() {
  return (
    <div className="bg-black text-neutral-300">
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]}
      />
      <AboutHero />
      {/* Company Overview Section */}
      <section id="who-we-are" className="py-12 sm:py-16 lg:py-20 border-b border-white/10 overflow-hidden bg-black scroll-mt-20">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Company Overview Text - On the Left Side */}
            <ScrollReveal direction="right" className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF6B00]/15 text-[#FF8A33] text-xs font-semibold tracking-wider uppercase border border-[#FF6B00]/35">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
                <span>WHO WE ARE</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Dedicated to Advancing Laboratory Testing Across India &amp; Worldwide
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                Operating under <strong className="text-white font-semibold">{companyDetails.legalName}</strong>, SRTRONIX delivers reliable, high-precision test instrumentation designed to solve the everyday challenges faced by hardware engineers, educators, researchers, and manufacturing test technicians.
              </p>
              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                From our flagship fully integrated Smart Work Bench Stations that condense multiple discrete instruments into a clean, unified M.S. workspace, to our portable handheld oscilloscopes and high-accuracy linear DC power supplies, every instrument is calibrated for dependable real-world performance.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-[#0E0E12] border border-white/10 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">Domestic Assembly</div>
                    <div className="text-neutral-400 text-xs mt-0.5">Bengaluru, India</div>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#0E0E12] border border-white/10 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 flex items-center justify-center shrink-0 mt-0.5">
                    <Headphones className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">Direct Support</div>
                    <div className="text-neutral-400 text-xs mt-0.5">Prompt technical &amp; warranty care</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Laboratory Assembly Showcase */}
            <ScrollReveal direction="left" delay={0.08} className="lg:col-span-6 w-full">
              <AboutShowcase3D />
            </ScrollReveal>
          </div>
        </Container>
      </section>

      {/* Our Engineering Approach */}
      <section id="engineering-approach" className="py-12 sm:py-16 lg:py-20 bg-[#070709] border-b border-white/10 scroll-mt-20">
        <Container>
          <ScrollReveal className="max-w-2xl mx-auto text-center space-y-3 mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              Our Engineering Approach
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base">
              Principles that govern the design, assembly, and testing of our instruments.
            </p>
          </ScrollReveal>

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StaggerItem>
              <MotionSurface className="h-full p-6 rounded-2xl bg-[#0E0E12] border border-white/10 space-y-3 hover:border-[#FF6B00]/40 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 flex items-center justify-center">
                  <Microscope className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">
                  Precision &amp; Accuracy
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  We calibrate instruments to strict tolerances—from 0.05% basic accuracy in our LCR testing modules to millivolt resolution in linear power supplies—ensuring that every measurement is dependable.
                </p>
              </MotionSurface>
            </StaggerItem>

            <StaggerItem>
              <MotionSurface className="h-full p-6 rounded-2xl bg-[#0E0E12] border border-white/10 space-y-3 hover:border-[#FF6B00]/40 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">
                  Reliability &amp; Quality
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  Utilizing durable mild steel enclosures, comprehensive circuit protections (OVP, OCP, OTP), and 2-pole MCBs, our instruments are engineered for long service lives in high-use environments.
                </p>
              </MotionSurface>
            </StaggerItem>

            <StaggerItem>
              <MotionSurface className="h-full p-6 rounded-2xl bg-[#0E0E12] border border-white/10 space-y-3 hover:border-[#FF6B00]/40 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 flex items-center justify-center">
                  <Wrench className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">
                  Practical Laboratory Solutions
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  We design with real engineer workflows in mind: lockable caster wheels, integrated cable-free instrument racks, intuitive control knobs, and versatile SCPI/Modbus automation interfaces.
                </p>
              </MotionSurface>
            </StaggerItem>
          </StaggerGroup>
        </Container>
      </section>

      {/* Engineered & Assembled in India */}
      <section id="made-in-india" className="py-12 sm:py-16 lg:py-20 bg-black border-b border-white/10 scroll-mt-20">
        <Container>
          <ScrollReveal className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-br from-[#060E24] via-[#0B1938] to-[#040B1A] border border-white/10 text-white p-6 sm:p-8 lg:p-12 relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-[#FF6B00]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-amber-200 text-xs font-semibold uppercase tracking-wider border border-white/20">
                <Factory className="w-3.5 h-3.5 text-[#FF8A33]" />
                <span>Made in India</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                PROUDLY ENGINEERED &amp; ASSEMBLED IN INDIA
              </h2>

              <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed font-normal">
                Every SRTRONIX instrument is designed, engineered, and assembled in India with meticulous attention to detail, using high-quality components and modern craftsmanship. We focus on creating elegant, durable, and reliable lab workbench gear that brings absolute accuracy to engineers and institutions across India.
              </p>

              <div className="pt-2 flex flex-wrap gap-4 sm:gap-6 text-xs text-slate-200">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Meticulous Quality Assembly
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Institutional Support Across India
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Standardized Calibration Protocols
                </span>
              </div>
            </div>
          </ScrollReveal>
        </Container>
      </section>

      {/* Product Expertise Section */}
      <section id="product-expertise" className="py-12 sm:py-16 bg-[#070709] border-b border-white/10 scroll-mt-20">
        <Container>
          <ScrollReveal className="max-w-3xl mx-auto text-center space-y-3 mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Our Product Expertise
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base">
              Providing instrumentation across specialized electronic testing domains.
            </p>
          </ScrollReveal>

          <StaggerGroup staggerDelay={0.05} className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {productCategories.slice(1).map((cat, i) => (
              <StaggerItem key={i} className="flex">
                <Link
                  href={`/products?category=${encodeURIComponent(cat)}`}
                  className="w-full p-4 rounded-2xl bg-[#0E0E12] border border-white/10 hover:border-[#FF6B00] hover:bg-[#14141A] transition-all group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 flex items-center justify-center group-hover:bg-[#FF6B00] group-hover:text-white transition-colors">
                      <Zap className="w-4 h-4" />
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#FF8A33] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white group-hover:text-[#FF8A33] transition-colors">
                    {cat}
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>
      {/* Final About CTA */}
      <section className="py-12 sm:py-16 bg-black text-center">
        <Container>
          <ScrollReveal className="max-w-2xl mx-auto space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Let&apos;s Build Better Testing Solutions.
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base">
              Whether you are upgrading an engineering laboratory or outfitting a university workspace, our team is here to assist.
            </p>
            <div className="pt-2">
              <Button href="/contact" size="lg" className="font-semibold w-full sm:w-auto justify-center">
                <span>Contact Our Team</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </ScrollReveal>
        </Container>
      </section>
    </div>
  );
}
