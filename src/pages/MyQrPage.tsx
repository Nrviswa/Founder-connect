import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Check, Copy, Download, Maximize2, Share2, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Button, Card } from '@/components/ui/Primitives';

export function MyQrPage() {
  const { currentProfile } = useApp();
  const qrWrapperRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  if (!currentProfile) return null;

  const profileUrl = `${window.location.origin}/u/${currentProfile.qr_token}`;

  const handleDownloadPng = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProfile.full_name.replace(/\s+/g, '-').toLowerCase()}-founder-connect-qr.png`;
    a.click();
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${currentProfile.full_name} — Founder Connect`,
          text: `Connect with ${currentProfile.full_name} (${currentProfile.company_name}) on Founder Connect`,
          url: profileUrl,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-900">My Digital QR Card</h1>
        <p className="text-sm text-slate-500 mt-1">
          Let other attendees scan this code to view your public profile and send a connection request.
        </p>
      </div>

      <Card className="p-6 sm:p-8 flex flex-col items-center text-center">
        <Badge variant="indigo" className="mb-5">
          Scan. Connect. Collaborate.
        </Badge>

        <div
          ref={qrWrapperRef}
          className="p-5 bg-white rounded-3xl border-2 border-slate-100 shadow-sm"
        >
          <QRCodeCanvas
            value={profileUrl}
            size={220}
            level="H"
            includeMargin={false}
            fgColor="#0F172A"
            bgColor="#FFFFFF"
          />
        </div>

        <div className="mt-5">
          <h2 className="font-display font-bold text-xl text-slate-900">
            {currentProfile.full_name}
          </h2>
          <p className="text-sm font-medium text-indigo-600 mt-0.5">
            {currentProfile.designation}
            {currentProfile.company_name ? ` · ${currentProfile.company_name}` : ''}
          </p>
          <p className="text-xs text-slate-400 mt-2 font-mono">
            Token: {currentProfile.qr_token}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full mt-6">
          <Button variant="outline" onClick={handleDownloadPng}>
            <Download className="w-4 h-4" />
            Download PNG
          </Button>
          <Button variant="outline" onClick={handleShare}>
            <Share2 className="w-4 h-4" />
            Share Link
          </Button>
          <Button
            variant="primary"
            className="col-span-2 sm:col-span-1"
            onClick={() => setFullscreen(true)}
          >
            <Maximize2 className="w-4 h-4" />
            Full Screen
          </Button>
        </div>

        <div className="mt-4 w-full flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          <span className="text-xs text-slate-500 truncate flex-1 text-left">
            {profileUrl}
          </span>
          <button
            onClick={handleCopyLink}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </Card>

      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col items-center justify-center p-6">
          <button
            onClick={() => setFullscreen(false)}
            className="absolute top-6 right-6 p-2.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
            aria-label="Exit full screen"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="p-6 bg-white rounded-3xl shadow-2xl">
            <QRCodeCanvas
              value={profileUrl}
              size={280}
              level="H"
              fgColor="#0F172A"
              bgColor="#FFFFFF"
            />
          </div>
          <h2 className="font-display font-bold text-2xl mt-6">{currentProfile.full_name}</h2>
          <p className="text-indigo-300 text-sm mt-1">
            {currentProfile.designation}
            {currentProfile.company_name ? ` at ${currentProfile.company_name}` : ''}
          </p>
        </div>
      )}
    </div>
  );
}
