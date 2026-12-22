import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { RefObject } from 'react';
import { useTransientValue } from '../../hooks/useTransientValue.js';
import { trackShareClicked } from '../../lib/analytics.js';

interface ShareSectionProps {
  viralText: string;
  shareCardRef: RefObject<HTMLDivElement | null>;
}

// Shrinking the canvas frees its pixel buffer (about 4 MB at scale 2) without waiting for GC.
function releaseCanvas(canvas: HTMLCanvasElement) {
  canvas.width = 0;
  canvas.height = 0;
}

export function ShareSection({ viralText, shareCardRef }: ShareSectionProps) {
  const { t } = useTranslation();
  const [copied, flashCopied] = useTransientValue(false);
  const [sharingImage, setSharingImage] = useState(false);
  const [shareError, setShareError] = useState(false);

  const handleCopyText = () => {
    void navigator.clipboard.writeText(viralText).then(() => {
      flashCopied(true, 2000);
    });
    trackShareClicked({ share_type: 'game_over' });
  };

  const handleShareX = () => {
    const encoded = encodeURIComponent(viralText.substring(0, 280));
    window.open(`https://twitter.com/intent/tweet?text=${encoded}`, '_blank', 'noopener,noreferrer');
    trackShareClicked({ share_type: 'score' });
  };

  const handleShareWhatsApp = () => {
    const encoded = encodeURIComponent(viralText);
    window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
    trackShareClicked({ share_type: 'game_over' });
  };

  const handleShareImage = async () => {
    if (!shareCardRef.current || sharingImage) return;
    setSharingImage(true);
    setShareError(false);
    let canvas: HTMLCanvasElement | undefined;
    try {
      await document.fonts?.ready;
      const { default: html2canvas } = await import('html2canvas');
      canvas = await html2canvas(shareCardRef.current, { useCORS: true, scale: 2 });
      const blob = await new Promise<Blob | null>((resolve) => canvas!.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Image encoding failed');
      const file = new File([blob], 'republica-en-llamas.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'República en Llamas', text: t('share.challenge') });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'republica-en-llamas.png';
        a.click();
        URL.revokeObjectURL(url);
      }
      trackShareClicked({ share_type: 'image' });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setShareError(true);
      }
    } finally {
      if (canvas) releaseCanvas(canvas);
      setSharingImage(false);
    }
  };

  return (
    <section className="share-panel" aria-labelledby="share-title">
      <h2 id="share-title">{t('share.title')}</h2>
      <blockquote>{viralText}</blockquote>
      <div className="share-buttons">
        <button onClick={handleCopyText}>{t(copied ? 'share.copied' : 'share.copy')}</button>
        <button onClick={handleShareX}>{t('share.onX')}</button>
        <button onClick={handleShareWhatsApp}>{t('share.whatsapp')}</button>
        <button onClick={() => void handleShareImage()} disabled={sharingImage}>
          {sharingImage ? '...' : t('share.image')}
        </button>
      </div>
      {shareError && (
        <p role="alert" className="mt-3 text-gold-400">
          {t('share.failed')}
        </p>
      )}
    </section>
  );
}
