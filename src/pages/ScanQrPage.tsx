import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, Search, Sparkles, Upload } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { Profile } from '@/types';
import { Badge, Button, Card, Input } from '@/components/ui/Primitives';
import { ProfileCardModal } from '@/components/profile/ProfileCardModal';

export function ScanQrPage() {
  const { getProfileByQrToken, profiles, currentProfile, isDemoMode } = useApp();
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState('');
  const [scannedProfile, setScannedProfile] = useState<Profile | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const startScanner = async () => {
    setCameraError('');
    try {
      const html5QrCode = new Html5Qrcode('qr-reader-container');
      scannerRef.current = html5QrCode;
      setScanning(true);

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          const found = getProfileByQrToken(decodedText);
          if (found) {
            setScannedProfile(found);
            stopScanner();
          } else {
            setCameraError(`Scanned QR (${decodedText}) is not a valid Founder Connect profile.`);
          }
        },
        () => {
          // Ignore frame scan misses
        }
      );
    } catch (err) {
      setScanning(false);
      setCameraError(
        err instanceof Error
          ? `Camera unavailable: ${err.message}. Use manual code entry or demo scan below.`
          : 'Camera permission denied or unavailable.'
      );
    }
  };

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError('');
    if (!manualCode.trim()) return;
    const found = getProfileByQrToken(manualCode);
    if (found) {
      setScannedProfile(found);
      setManualCode('');
    } else {
      setManualError('No profile found for that QR token or URL.');
    }
  };

  const demoTargets = profiles.filter((p) => p.id !== currentProfile?.id).slice(0, 3);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-900">Scan QR Code</h1>
        <p className="text-sm text-slate-500 mt-1">
          Point your camera at another attendee&apos;s Founder Connect QR code to preview their card and send a connection request.
        </p>
      </div>

      {/* Camera Scanner Card */}
      <Card className="p-6 space-y-4">
        <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-square max-h-80 mx-auto flex items-center justify-center">
          <div id="qr-reader-container" className="w-full h-full" />
          {!scanning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-white">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-400/30 flex items-center justify-center mb-3">
                <Camera className="w-7 h-7 text-indigo-400" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                Camera is ready
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Grant camera permission to scan an attendee&apos;s QR code in real time.
              </p>
            </div>
          )}
        </div>

        {cameraError && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            {cameraError}
          </div>
        )}

        <div className="flex justify-center">
          {!scanning ? (
            <Button onClick={startScanner} size="lg" className="w-full sm:w-auto">
              <Camera className="w-4 h-4" />
              Activate Camera Scanner
            </Button>
          ) : (
            <Button onClick={stopScanner} variant="outline" size="lg" className="w-full sm:w-auto">
              <CameraOff className="w-4 h-4" />
              Stop Camera
            </Button>
          )}
        </div>
      </Card>

      {/* Manual Fallback */}
      <Card className="p-6 space-y-3">
        <h2 className="font-display font-semibold text-sm text-slate-900">
          Manual Profile URL or Token Entry
        </h2>
        <form onSubmit={handleManualLookup} className="flex gap-2">
          <Input
            placeholder="Paste profile URL or token (e.g. fc_priya_4p7v9q)"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
          />
          <Button type="submit" variant="secondary">
            <Search className="w-4 h-4" />
            Lookup
          </Button>
        </form>
        {manualError && <p className="text-xs text-rose-600">{manualError}</p>}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">Or upload a QR code image</span>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            Upload QR Image
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setManualError('');
                try {
                  const html5QrCode = new Html5Qrcode('qr-reader-container');
                  const decoded = await html5QrCode.scanFile(file, false);
                  setManualCode(decoded);
                } catch {
                  setManualError('Could not read a valid QR code from that image.');
                }
              }}
            />
          </label>
        </div>
      </Card>

      {/* Demo QR Scan Simulator */}
      {isDemoMode && demoTargets.length > 0 && (
        <Card className="p-6 border-indigo-200 bg-indigo-50/40 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h2 className="font-display font-semibold text-sm text-slate-900">
              Demo QR Scan Simulator
            </h2>
            <Badge variant="indigo">Demo</Badge>
          </div>
          <p className="text-xs text-slate-600">
            Testing on a laptop? Click any attendee below to simulate scanning their QR code:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            {demoTargets.map((person) => (
              <button
                key={person.id}
                onClick={() => setScannedProfile(person)}
                className="p-3 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-xs text-left transition-all cursor-pointer"
              >
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {person.full_name}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {person.company_name}
                </p>
              </button>
            ))}
          </div>
        </Card>
      )}

      <ProfileCardModal
        profile={scannedProfile}
        onClose={() => setScannedProfile(null)}
      />
    </div>
  );
}
