import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ProfileCardModal } from '@/components/profile/ProfileCardModal';
import { Button, Card } from '@/components/ui/Primitives';

export function PublicProfilePage() {
  const { qrToken } = useParams<{ qrToken: string }>();
  const { getProfileByQrToken } = useApp();
  const navigate = useNavigate();

  const profile = qrToken ? getProfileByQrToken(qrToken) : undefined;

  if (!profile) {
    return (
      <div className="max-w-md mx-auto mt-12">
        <Card className="p-8 text-center space-y-4">
          <h1 className="font-display font-bold text-xl text-slate-900">
            Profile Not Found
          </h1>
          <p className="text-sm text-slate-500">
            This QR code token (<code className="bg-slate-100 px-1.5 py-0.5 rounded">{qrToken}</code>) does not match any registered founder.
          </p>
          <Button onClick={() => navigate('/scan')}>
            <ArrowLeft className="w-4 h-4" /> Back to Scanner
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <ProfileCardModal
      profile={profile}
      onClose={() => navigate('/dashboard')}
    />
  );
}
