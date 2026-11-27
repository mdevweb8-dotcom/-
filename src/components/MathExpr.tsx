import React from 'react';

interface MathExprProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Ensures arithmetic expressions (e.g. "7 × 8 = 56") always render cleanly
 * left-to-right with tabular numerals inside RTL Arabic prose.
 */
export function MathExpr({ children, className = '' }: MathExprProps) {
  return (
    <span dir="ltr" className={`inline-block font-mono-num tabular-nums ${className}`}>
      {children}
    </span>
  );
}
