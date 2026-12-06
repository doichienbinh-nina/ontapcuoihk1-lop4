import katex from 'katex';
import { Fragment, useMemo } from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

interface TextSegment {
  type: 'text' | 'inline-math' | 'block-math' | 'bold' | 'italic';
  content: string;
}

/**
 * Parses mixed Vietnamese text with $$...$$ block math, $...$ inline math,
 * **bold**, and *italic* segments for clean KaTeX rendering.
 */
function parseSegments(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[^*]+?\*\*|\*[^*\n]+?\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ type: 'block-math', content: token.slice(2, -2).trim() });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({ type: 'inline-math', content: token.slice(1, -1).trim() });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ type: 'bold', content: token.slice(2, -2) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      segments.push({ type: 'italic', content: token.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', content: input.slice(lastIndex) });
  }

  return segments;
}

export function MathText({ text, className = '' }: MathTextProps) {
  const segments = useMemo(() => parseSegments(text || ''), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'inline-math' || seg.type === 'block-math') {
          const html = katex.renderToString(seg.content, {
            displayMode: seg.type === 'block-math',
            throwOnError: false,
            strict: false,
          });
          return (
            <span
              key={idx}
              className={seg.type === 'block-math' ? 'block my-2 overflow-x-auto' : 'inline-block align-baseline'}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        if (seg.type === 'bold') {
          return (
            <strong key={idx} className="font-bold text-[#0C2D57]">
              {seg.content}
            </strong>
          );
        }
        if (seg.type === 'italic') {
          return (
            <em key={idx} className="italic text-[#1E3A5F]">
              {seg.content}
            </em>
          );
        }
        return <Fragment key={idx}>{seg.content}</Fragment>;
      })}
    </span>
  );
}
