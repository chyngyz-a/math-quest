import React from 'react';
import katex from 'katex';

/**
 * Renders text containing LaTeX math formulas (e.g. $$a^2 + b^2 = c^2$$ or $E = mc^2$).
 */
export const MathText = ({ text = '', className = '' }) => {
  if (!text) return null;

  try {
    // 1. Process block math: $$ formula $$
    const blockRegex = /\$\$([\s\S]+?)\$\$/g;
    let processedHtml = text;

    processedHtml = processedHtml.replace(blockRegex, (match, formula) => {
      try {
        const rendered = katex.renderToString(formula.trim(), {
          displayMode: true,
          throwOnError: false,
          strict: false
        });
        return `<div class="katex-block-wrapper my-4 overflow-x-auto py-2">${rendered}</div>`;
      } catch (err) {
        console.error("KaTeX block error:", err);
        return match;
      }
    });

    // 2. Process inline math: $ formula $
    // Be careful to not match CSS files or double dollar signs
    const inlineRegex = /\$([^$\n]+?)\$/g;
    processedHtml = processedHtml.replace(inlineRegex, (match, formula) => {
      try {
        const rendered = katex.renderToString(formula.trim(), {
          displayMode: false,
          throwOnError: false,
          strict: false
        });
        return `<span class="katex-inline-wrapper mx-1">${rendered}</span>`;
      } catch (err) {
        console.error("KaTeX inline error:", err);
        return match;
      }
    });

    const colorClass = className.includes('text-') ? '' : 'text-[#111827] dark:text-slate-100';
    return (
      <div 
        className={`math-rendered-content prose max-w-none leading-relaxed ${colorClass} ${className}`}
        dangerouslySetInnerHTML={{ __html: processedHtml }} 
      />
    );
  } catch (error) {
    console.error("Error parsing MathText:", error);
    return <div className={className}>{text}</div>;
  }
};

export default MathText;
