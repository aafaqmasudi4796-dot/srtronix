import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { companyDetails, productCategories } from '@/data/products';
import { WhatsAppIcon } from '@/components/ui/WhatsAppButton';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-black text-neutral-400">
      {/* TOP QUALITY BANNER */}
      <div className="relative border-b border-white/10 bg-[#08080B] py-5">
        <Container>
          <ScrollReveal distance={14} className="flex flex-col items-center justify-between gap-4 text-xs sm:text-sm md:flex-row">
            <div className="flex items-center gap-2 font-semibold text-white">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#FF6B00]" />
              <span>{companyDetails.trustBadge}</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-neutral-300 sm:gap-6">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Engineered in India
              </span>

              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#FF6B00]" />
                Factory Tested &amp; Calibrated
              </span>
            </div>
          </ScrollReveal>
        </Container>
      </div>

      {/* MAIN FOOTER */}
      <Container className="relative py-12 sm:py-16">
        <StaggerGroup className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* BRAND INFO */}
          <StaggerItem className="space-y-4 lg:col-span-4">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/assets/logo.jpeg"
                alt="SRTRONIX Instruments Private Limited - Precision Test & Measurement Equipment"
                width={290}
                height={90}
                priority
                className="h-auto w-[210px] rounded-md object-contain transition-transform duration-300 hover:scale-[1.02]"
              />
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-neutral-400">
              {companyDetails.shortAbout}
            </p>

            <div className="pt-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0E0E12] px-3.5 py-1.5 text-xs font-mono text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {companyDetails.legalName}
              </div>
            </div>
          </StaggerItem>

          {/* NAVIGATION */}
          <StaggerItem className="space-y-4 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[2px] text-white">
              Navigation
            </h3>

            <ul className="space-y-3 text-sm">
              {[
                { label: 'Home', href: '/' },
                { label: 'Products Catalog', href: '/products' },
                { label: 'Virtual Lab', href: '/virtual-lab' },
                { label: 'About Us', href: '/about' },
                { label: 'Contact & Inquiries', href: '/contact' },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 text-neutral-400 transition-all duration-200 hover:translate-x-1 hover:text-[#FF8A33]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B00]" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* PRODUCT CATEGORIES */}
          <StaggerItem className="space-y-4 lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[2px] text-white">
              Instruments Catalog
            </h3>

            <ul className="space-y-3 text-sm">
              {productCategories.slice(1, 7).map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/products?category=${encodeURIComponent(cat)}`}
                    className="group flex items-center justify-between gap-3 text-neutral-400 transition-colors duration-200 hover:text-[#FF8A33]"
                  >
                    <span>{cat}</span>

                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 text-neutral-500 group-hover:text-[#FF8A33]" />
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* CONTACT DETAILS */}
          <StaggerItem className="space-y-4 lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[2px] text-white">
              Contact Desk
            </h3>

            <ul className="space-y-4 text-sm text-neutral-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B00]" />
                <span className="text-xs leading-relaxed sm:text-sm">
                  Swati Building, 72/2 Main Road, Opp. Singapura Garden,
                  Lakshmipura, Bengaluru, Karnataka - 560013
                </span>
              </li>

              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#FF6B00]" />
                <a
                  href={`tel:${companyDetails.phone}`}
                  className="font-mono text-xs transition-colors hover:text-[#FF8A33] sm:text-sm font-medium text-white"
                >
                  {companyDetails.phone}
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <WhatsAppIcon className="h-4 w-4 shrink-0 fill-current text-emerald-400" />
                <a
                  href="https://wa.me/917022429004?text=Hello%20SRTRONIX,%20I%20would%20like%20to%20inquire%20about%20your%20test%20and%20measurement%20instruments."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 font-mono text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300 sm:text-sm"
                >
                  Chat on WhatsApp (+91 70224 29004)
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#FF6B00]" />
                <a
                  href={`mailto:${companyDetails.email}`}
                  className="text-xs transition-colors hover:text-[#FF8A33] sm:text-sm"
                >
                  {companyDetails.email}
                </a>
              </li>

              <li className="flex items-center gap-2.5 text-xs text-neutral-500">
                <Clock className="h-4 w-4 shrink-0 text-[#FF6B00]" />
                <span>{companyDetails.workingHours}</span>
              </li>
            </ul>
          </StaggerItem>
        </StaggerGroup>

        {/* BOTTOM BAR */}
        <ScrollReveal distance={10} className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row">
          <p className="text-center sm:text-left">
            © {currentYear} {companyDetails.legalName}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
            <Link href="/about" className="transition-colors hover:text-[#FF8A33]">
              Craftsmanship
            </Link>
            <Link href="/products" className="transition-colors hover:text-[#FF8A33]">
              All Test Gear
            </Link>
            <Link href="/contact" className="transition-colors hover:text-[#FF8A33]">
              Support
            </Link>
          </div>
        </ScrollReveal>
      </Container>

      {/* BOTTOM GRADIENT ACCENT LINE */}
      <div className="relative h-[3px] w-full bg-gradient-to-r from-[#FF6B00] via-white/30 to-[#FF6B00]" />
    </footer>
  );
}

export default Footer;
