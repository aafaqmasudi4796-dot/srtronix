'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Share2,
  ShieldCheck,
  Sparkles,
  Download,
  FileText,
  PhoneCall,
  Headphones,
} from 'lucide-react';
import { Product } from '@/types/product';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { ProductCard } from '@/components/products/ProductCard';
import { WhatsAppIcon } from '@/components/ui/WhatsAppButton';
import { companyDetails } from '@/data/products';
import {
  HeroMotion,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';

interface ProductDetailsProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetails({ product, relatedProducts }: ProductDetailsProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello SRTRONIX Instruments, I would like to request a quotation and technical documentation for ${product.name}.`
  );
  const whatsappUrl = `https://wa.me/917022429004?text=${whatsappMessage}`;

  return (
    <div className="bg-black pt-24 sm:pt-28 pb-12 sm:pb-16 text-neutral-300">
      <Container>
        {/* Breadcrumb Navigation */}
        <HeroMotion y={8} duration={0.4}>
          <nav className="flex items-center gap-2 text-xs text-neutral-400 mb-8 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-[#FF8A33] transition-colors">
              Home
            </Link>
            <span className="text-neutral-600">/</span>
            <Link href="/products" className="hover:text-[#FF8A33] transition-colors">
              Products
            </Link>
            <span className="text-neutral-600">/</span>
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#FF8A33] transition-colors"
            >
              {product.category}
            </Link>
            <span className="text-neutral-600">/</span>
            <span className="text-white font-semibold truncate max-w-xs">
              {product.name}
            </span>
          </nav>
        </HeroMotion>

        {/* Top Product Hero Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-12 sm:pb-16 border-b border-white/10">
          {/* Left Column: Clean Studio Image Showcase */}
          <HeroMotion delay={0.05} className="lg:col-span-6 space-y-4">
            <div className="group relative aspect-[4/3] rounded-3xl bg-[#0E0E12] border border-white/10 p-4 sm:p-6 flex items-center justify-center overflow-hidden shadow-xl shadow-black">
              <div className="w-full h-full relative flex items-center justify-center">
                <Image
                  src={product.image}
                  alt={`${product.name} - ${product.category} Precision Test Instrument by SRTRONIX`}
                  fill
                  priority
                  quality={100}
                  unoptimized={true}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-2 sm:p-4 group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {product.badge && (
                <div className="absolute top-4 left-4 pointer-events-none">
                  <div className="bg-black/85 text-[#FF9B4F] text-xs font-semibold px-3 py-1 rounded-full border border-[#FF6B00]/60 shadow-sm flex items-center gap-1.5 backdrop-blur-md">
                    <Sparkles className="w-3.5 h-3.5 text-[#FF8A33]" />
                    <span>{product.badge}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Engineered &amp; Assembled in India</span>
              </div>
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1 text-white hover:text-[#FF8A33] font-semibold transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? 'copied' : 'share'}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                  >
                    {copied ? 'Link Copied!' : 'Share Product'}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </HeroMotion>

          {/* Right Column: Key Details & Purchasing Inquiry */}
          <HeroMotion delay={0.1} className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/35 text-[#FF8A33] text-xs font-semibold">
                <span>{product.category}</span>
              </div>

              <h1 className="text-2xl xs:text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {product.name}
              </h1>

              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed font-normal">
                {product.description}
              </p>

              {/* Key Specs Matrix */}
              <div className="pt-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
                  Highlights &amp; Specifications
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.keySpecs.map((spec, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-[#0E0E12] border border-white/10"
                    >
                      <div className="text-[11px] font-semibold text-[#FF8A33] uppercase tracking-wide">
                        {spec.label}
                      </div>
                      <div className="font-bold text-white text-sm mt-0.5">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Inquire CTA Box */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0E0E12] border border-white/15 space-y-4 shadow-xl shadow-black">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs uppercase font-bold text-[#FF8A33] tracking-wider">
                    Institutional &amp; Commercial Inquiries
                  </div>
                  <div className="text-xs text-neutral-400 mt-0.5">
                    Official quote, custom options, and technical support
                  </div>
                </div>
                <div className="self-start sm:self-auto">
                  <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-500/30">
                    Direct OEM Supply
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Button
                  href={`/contact?product=${encodeURIComponent(product.name)}#inquire`}
                  size="lg"
                  className="w-full sm:w-auto flex-1 font-semibold justify-center"
                >
                  <span>Request a Quotation</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/50 px-5 py-3.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-600 hover:text-white hover:border-emerald-500"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
                  <span>WhatsApp Enquiry</span>
                </a>

                <Button
                  href={`tel:${companyDetails.phone}`}
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto justify-center"
                >
                  <PhoneCall className="w-4 h-4 mr-1 text-[#FF8A33]" />
                  <span>Call Sales</span>
                </Button>
              </div>

              {/* Verified Documentation Row */}
              {(product.datasheetUrl || product.manualUrl) && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {product.datasheetUrl && (
                    <a
                      href={product.datasheetUrl}
                      download
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#16161C] px-4 py-2 text-xs font-semibold text-white hover:border-[#FF6B00] hover:text-[#FF8A33] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#FF8A33]" />
                      <span>Download Technical Datasheet</span>
                    </a>
                  )}
                  {product.manualUrl && (
                    <a
                      href={product.manualUrl}
                      download
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#16161C] px-4 py-2 text-xs font-semibold text-white hover:border-[#FF6B00] hover:text-[#FF8A33] transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#FF8A33]" />
                      <span>Download User Manual</span>
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400 pt-1">
                <span>Official GST quotation &amp; technical consultation</span>
                <span>Direct engineering support from Bengaluru</span>
              </div>
            </div>
          </HeroMotion>
        </div>

        {/* Comprehensive Technical Specifications & Features */}
        <div className="py-12 sm:py-16 border-b border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left 7 Columns: Technical Specifications Breakdown */}
            <ScrollReveal className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Technical Specifications
                </h2>
                <p className="text-sm text-neutral-400 mt-1">
                  Verified parameters and performance benchmarks for {product.name}.
                </p>
              </div>

              <StaggerGroup className="space-y-6">
                {product.fullSpecs.map((group, idx) => (
                  <StaggerItem
                    key={idx}
                    className="border border-white/10 rounded-2xl overflow-hidden bg-[#0E0E12]"
                  >
                    <div className="bg-[#16161C] px-4 py-3 border-b border-white/10">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                        {group.category}
                      </h3>
                    </div>
                    <dl className="divide-y divide-white/10">
                      {group.items.map((item, itemIdx) => (
                        <div
                          key={itemIdx}
                          className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm hover:bg-white/[0.03] transition-colors"
                        >
                          <dt className="font-semibold text-neutral-400 sm:col-span-1">
                            {item.label}
                          </dt>
                          <dd className="text-white sm:col-span-2 font-mono sm:font-sans font-medium">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </ScrollReveal>

            {/* Right 5 Columns: Key Features & Applications */}
            <ScrollReveal delay={0.08} className="lg:col-span-5 space-y-6">
              {/* Features List */}
              <div className="p-6 rounded-2xl bg-[#0E0E12] border border-white/10 space-y-4">
                <h3 className="text-lg font-bold text-white">
                  Key Instrument Features
                </h3>
                <ul className="space-y-3">
                  {product.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-neutral-300">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Supported Applications */}
              {product.applications && product.applications.length > 0 && (
                <div className="p-6 rounded-2xl bg-[#0E0E12] border border-white/10 space-y-4">
                  <h3 className="text-lg font-bold text-white">
                    Target Applications &amp; Lab Settings
                  </h3>
                  <div className="space-y-2">
                    {product.applications.map((app, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs sm:text-sm text-neutral-200"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] shrink-0" />
                        <span>{app}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Support, Documentation & Warranty Info */}
              <div className="p-6 rounded-2xl bg-[#0E0E12] border border-white/10 space-y-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
                  <span>Documentation &amp; Technical Support</span>
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  {product.supportNote ||
                    `For detailed technical datasheets, user manuals, warranty terms, or institutional bulk configurations for ${product.name}, contact our Bengaluru engineering support desk.`}
                </p>
                {product.warranty && (
                  <p className="text-xs text-white font-semibold">
                    Warranty Coverage: {product.warranty}
                  </p>
                )}
                <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
                  <a
                    href={`mailto:${companyDetails.supportEmail}?subject=${encodeURIComponent(`Technical Documentation Request: ${product.name}`)}`}
                    className="inline-flex items-center gap-1.5 text-[#FF8A33] hover:text-white font-semibold transition-colors"
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    <span>{companyDetails.supportEmail}</span>
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="pt-12 sm:pt-16 space-y-8">
            <ScrollReveal className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Related Instruments
                </h2>
                <p className="text-sm text-neutral-400 mt-1">
                  Other precision equipment frequently paired with {product.name}.
                </p>
              </div>
              <Button href="/products" variant="outline" size="sm">
                <span>View Full Catalog</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </ScrollReveal>

            <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <StaggerItem key={rel.id} className="flex">
                  <ProductCard product={rel} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        )}
      </Container>
    </div>
  );
}
