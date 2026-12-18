import React from 'react';

export function ThreeDBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
      {/* SUBTLE DARK STUDIO GRID */}
      <div className="absolute inset-0 opacity-25">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* SOFT DARK STUDIO AMBIENT ACCENTS (pre-blended radial gradients without heavy CSS blur filters) */}
      <div
        className="absolute -top-40 left-1/4 w-[650px] h-[650px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 107, 0, 0.06) 0%, rgba(67, 20, 7, 0.03) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute top-1/3 -right-40 w-[550px] h-[550px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(8, 25, 56, 0.24) 0%, rgba(23, 37, 84, 0.1) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute bottom-1/4 -left-40 w-[500px] h-[500px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 107, 0, 0.05) 0%, rgba(15, 23, 42, 0.08) 45%, transparent 72%)',
        }}
      />
    </div>
  );
}

export default ThreeDBackground;
