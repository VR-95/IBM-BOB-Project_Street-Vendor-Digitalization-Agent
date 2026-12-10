import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextToClipboard } from '../utils/kitExport';

interface CopyButtonProps {
  text: string;
  ariaLabel: string;
  label?: string;
  variant?: 'subtle' | 'onDark';
}

export function CopyButton({
  text,
  ariaLabel,
  label = 'Copy',
  variant = 'subtle',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const baseStyles =
    'inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3557] cursor-pointer';

  const variantStyles =
    variant === 'onDark'
      ? copied
        ? 'bg-emerald-500 text-white'
        : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
      : copied
        ? 'bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]'
        : 'bg-white text-[#1D3557] border border-[#D5DCE6] hover:bg-[#F1F5F9]';

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel}
      className={`${baseStyles} ${variantStyles}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
