import { useEffect, useRef } from 'react';

interface GoogleAdSenseProps {
  client: string;
  slot: string;
  format?: string;
  className?: string;
}

/**
 * Renders a Google AdSense ad unit.
 * Loads the AdSense script once, then pushes ad requests per mount.
 */
export default function GoogleAdSense({ client, slot, format = 'auto', className }: GoogleAdSenseProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);

  useEffect(() => {
    // Load the AdSense script once globally
    if (!document.querySelector('script[src*="adsbygoogle"]')) {
      const script = document.createElement('script');
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
      script.async = true;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }

    // Push ad request
    if (!pushed.current) {
      pushed.current = true;
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (e) {
        console.warn('[AdSense] Push failed:', e);
      }
    }
  }, [client]);

  return (
    <div className={className}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
