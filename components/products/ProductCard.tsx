'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Product } from '@/types/product';
import { Button } from '@/components/ui/Button';
import { TiltSurface } from '@/components/motion/MotionPrimitives';

interface ProductCardProps {
  product: Product;
  featured?: boolean;
}

export function ProductCard({ product, featured = false }: ProductCardProps) {
  return (
    <TiltSurface
      maxTilt={4}
      hoverY={-5}
      className={`group relative flex w-full flex-col bg-[#0E0E12] rounded-2xl border border-white/10 hover:border-[#FF6B00]/60 hover:shadow-2xl hover:shadow-black/80 transition-[border-color,box-shadow] duration-300 overflow-hidden ${
        featured ? 'ring-1 ring-[#FF6B00]/40' : ''
      }`}
    >
      {/* Top badges */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between pointer-events-none">
        {product.badge ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase rounded-full bg-black/85 text-[#FF9B4F] border border-[#FF6B00]/60 shadow-sm backdrop-blur-md">
            <Sparkles className="w-3 h-3 text-[#FF8A33]" />
            {product.badge}
          </span>
        ) : (
          <span />
        )}
        <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-black/80 text-neutral-300 border border-white/10 backdrop-blur-md">
          {product.category}
        </span>
      </div>

      {/* Product Image Area */}
      <Link
        href={`/products/${product.slug}`}
        aria-label={`View details for ${product.name}`}
        className="relative w-full aspect-[4/3] bg-[#16161C] border-b border-white/10 overflow-hidden block"
      >
        <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-5">
          <Image
            src={product.image}
            alt={`${product.name} - ${product.category} by SRTRONIX Instruments`}
            fill
            quality={100}
            unoptimized={true}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-contain p-2 group-hover:scale-[1.06] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </div>
      </Link>

      {/* Card Content */}
      <div className="flex-1 flex flex-col p-5 sm:p-6 bg-[#0E0E12]">
        <div className="mb-3">
          <Link href={`/products/${product.slug}`}>
            <h3 className="text-lg font-bold text-white group-hover:text-[#FF8A33] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1.5 text-xs sm:text-sm text-neutral-400 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        {/* Key Specs Pills */}
        <div className="mt-2 mb-4 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
          {product.keySpecs.slice(0, 4).map((spec, i) => (
            <div
              key={i}
              className="bg-black/60 rounded-xl p-2 border border-white/10"
            >
              <div className="text-[10px] uppercase font-semibold text-[#FF8A33] tracking-wide">
                {spec.label}
              </div>
              <div className="font-semibold text-white truncate text-[11px] sm:text-xs">
                {spec.value}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="mt-auto pt-4">
          <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
          <Button
            href={`/contact?product=${encodeURIComponent(product.name)}#inquire`}
            variant="secondary"
            size="sm"
            className="text-xs font-semibold hover:bg-[#FF6B00] hover:border-[#FF6B00] hover:text-white"
          >
            Inquire Now
          </Button>

          <Link
            href={`/products/${product.slug}`}
            className="group/details inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#FF8A33] transition-colors py-1.5 px-3 rounded-full hover:bg-white/10"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1 group-hover/details:translate-x-1.5" />
          </Link>
          </div>
        </div>
      </div>
    </TiltSurface>
  );
}
