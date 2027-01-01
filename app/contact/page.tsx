import { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ExternalLink,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactHero } from '@/components/contact/ContactHero';
import { WhatsAppIcon } from '@/components/ui/WhatsAppButton';
import { companyDetails } from '@/data/products';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SITE_URL } from '@/lib/site';
import { ScrollReveal } from '@/components/motion/MotionPrimitives';

export const metadata: Metadata = {
  title: 'Contact SRTRONIX | Quotes, Technical Inquiries & Lab Workbench Orders',
  description:
    'Contact SRTRONIX Instruments in Bengaluru, Karnataka. Request official quotations, custom Smart Work Bench Station specifications, university lab packages, and prompt technical support.',
  keywords: [
    'contact SRTRONIX',
    'test equipment quote India',
    'smart workbench price inquiry',
    'laboratory instruments supplier Bengaluru',
    'SRTRONIX address phone email',
    'electronic lab equipment quotation',
  ],
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact SRTRONIX Instruments | Lab Test Equipment & Workbenches',
    description:
      'Connect with our instrumentation team in Bengaluru, Karnataka for test equipment quotations and custom Smart Work Bench Stations.',
    url: `${SITE_URL}/contact`,
    type: 'website',
    images: [
      {
        url: '/assets/contact_owon_spectrum_oscilloscope_uhd.jpg',
        width: 1200,
        height: 630,
        alt: 'Contact SRTRONIX Instruments - Bengaluru Facility',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact SRTRONIX Instruments | Lab Test Equipment & Workbenches',
    description:
      'Connect with our instrumentation team in Bengaluru, Karnataka for test equipment quotations and custom Smart Work Bench Stations.',
    images: ['/assets/contact_owon_spectrum_oscilloscope_uhd.jpg'],
  },
};

export default function ContactPage() {
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    companyDetails.address
  )}`;

  return (
    <div className="bg-black text-neutral-300">
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ]}
      />
      <ContactHero />

      {/* Main Content Area */}
      <section id="inquire" className="py-12 sm:py-16 lg:py-20 scroll-mt-24 sm:scroll-mt-28 bg-black">
        <Container>
          {/* 2-Column Layout: Form on Left/Center, Info Cards on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Contact Form Column */}
            <ScrollReveal direction="right" className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="p-12 text-center text-neutral-400 font-mono text-sm border border-white/10 rounded-3xl bg-[#0E0E12]">
                    Loading inquiry form...
                  </div>
                }
              >
                <ContactForm />
              </Suspense>
            </ScrollReveal>

            {/* Contact Details Column */}
            <ScrollReveal direction="left" delay={0.08} className="lg:col-span-5 space-y-6">
              {/* Direct Contact Card */}
              <div className="bg-[#0E0E12] rounded-3xl border border-white/10 p-6 sm:p-8 space-y-6 shadow-xl shadow-black">
                <h2 className="text-xl font-bold text-white">
                  Official Contact Information
                </h2>

                <ul className="space-y-5 text-sm text-neutral-300">
                  <li className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 shrink-0 mt-0.5">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
                        Registered Facility &amp; Office
                      </div>
                      <div className="font-medium text-white leading-relaxed text-xs sm:text-sm">
                        {companyDetails.address}
                      </div>
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A33] hover:text-white pt-1"
                      >
                        <span>Open in Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 shrink-0 mt-0.5">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
                        Direct Telephone
                      </div>
                      <div>
                        <a
                          href={`tel:${companyDetails.phone}`}
                          className="font-mono font-bold text-base text-white hover:text-[#FF8A33] transition-colors"
                        >
                          {companyDetails.phone}
                        </a>
                      </div>
                      <div className="text-xs text-neutral-400">
                        Direct line for sales inquiries &amp; technical consultation
                      </div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 shrink-0 mt-0.5">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
                        Email Communication
                      </div>
                      <div>
                        <a
                          href={`mailto:${companyDetails.email}`}
                          className="font-semibold text-white hover:text-[#FF8A33] transition-colors"
                        >
                          {companyDetails.email}
                        </a>
                      </div>
                      <div className="text-xs text-neutral-400">
                        Technical support:{' '}
                        <a
                          href={`mailto:${companyDetails.supportEmail}`}
                          className="text-[#FF8A33] hover:text-white transition-colors font-medium"
                        >
                          {companyDetails.supportEmail}
                        </a>
                      </div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 shrink-0 mt-0.5">
                      <WhatsAppIcon className="w-5 h-5 fill-current" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
                        Instant WhatsApp Desk
                      </div>
                      <div>
                        <a
                          href="https://wa.me/917022429004?text=Hello%20SRTRONIX,%20I%20would%20like%20to%20request%20a%20quotation%20or%20technical%20assistance."
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                          Chat on WhatsApp (+91 70224 29004)
                        </a>
                      </div>
                      <div className="text-xs text-neutral-400">
                        Quick instrument inquiries &amp; quotation requests
                      </div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35 shrink-0 mt-0.5">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
                        Operating Hours
                      </div>
                      <div className="font-semibold text-white text-xs sm:text-sm">
                        {companyDetails.workingHours}
                      </div>
                      <div className="text-xs text-neutral-400">
                        Indian Standard Time (IST)
                      </div>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Corporate Identification Card */}
              <div className="bg-[#0E0E12] rounded-3xl border border-white/10 p-5 sm:p-6 space-y-3 shadow-xl shadow-black">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FF8A33] uppercase tracking-wider">
                  <Building2 className="w-4 h-4" />
                  <span>Corporate Registration</span>
                </div>
                <h3 className="font-bold text-white text-sm">
                  {companyDetails.legalName}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Incorporated under the Ministry of Corporate Affairs (MCA), Government of India. Providing precision test, measurement, and laboratory instrumentation.
                </p>
                <div className="pt-2 text-xs text-white flex items-center gap-2 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>GST Invoicing Available for Institutions &amp; Companies</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </Container>
      </section>
    </div>
  );
}
