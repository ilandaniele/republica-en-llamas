import { useState } from 'react';
import { useNavigate } from 'react-router';
import { m } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useLogout } from '../../hooks/useLogout.js';
import { useGameStore } from '../../stores/gameStore.js';
import { profileUsernameQuery, useProfileUsername } from '../../hooks/useProfileUsername.js';
import { useRecentRuns } from './useProfile.js';
import { ProfileHeader } from './profile/ProfileHeader.js';
import { ProfileStats } from './profile/ProfileStats.js';
import { RecentRunsList } from './profile/RecentRunsList.js';
import { LogoutModal } from './profile/LogoutModal.js';
import { RedeemCodeForm } from './profile/RedeemCodeForm.js';
import { DeleteAccountPanel } from './profile/DeleteAccountPanel.js';
import { RecoveryCodePanel } from './profile/RecoveryCodePanel.js';
import { trackPurchaseCompleted } from '../../lib/analytics.js';
import { ApiError, apiSend } from '../../lib/api.js';
import { LEADERBOARD_LISTS } from '../../hooks/useLeaderboard.js';
import { entitlementsQuery } from '../../hooks/useEntitlements.js';
import { translateAuthError } from '../../lib/auth.js';
import { LanguageSelector } from '../../components/LanguageSelector.js';
import { SiteFooter } from '../../components/SiteFooter.js';
import { Icon } from '../../components/Icon.js';

const REDEEM_ERROR_KEYS: Record<number, string> = {
  400: 'redeem.error.invalid',
  429: 'redeem.error.tooMany',
};

function NoSession({ onBack, onLogin }: { onBack: () => void; onLogin: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <div className="text-center">
        <h1 className="mb-3 text-[40px] leading-none">{t('route.profile')}</h1>
        <p className="mb-6 text-smoke-200">{t('profile.noSession')}</p>
        <button onClick={onLogin} className="play-button w-full">
          {t('auth.login')}
        </button>
        <button onClick={onBack} className="mt-3 min-h-[44px] text-base text-gold-400 underline">
          {t('common.backHome')}
        </button>
      </div>
    </div>
  );
}

export default function ProfileScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, updateUsername } = useAuth();
  const { logout, hasFailed } = useLogout();
  const personalBest = useGameStore((s) => s.personalBest);

  const { data: profileUsername } = useProfileUsername(user?.id);
  const { data: runsPage, isLoading: loadingRuns } = useRecentRuns(user?.id);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  if (!user) return <NoSession onBack={() => navigate('/')} onLogin={() => navigate('/login')} />;

  const displayName = profileUsername ?? user.name ?? user.email;
  const recentRuns = runsPage?.runs ?? [];

  const renameUsername = async (username: string) => {
    const { error } = await updateUsername(username);
    if (error) return translateAuthError(error.message);
    queryClient.removeQueries({ queryKey: LEADERBOARD_LISTS });
    await queryClient.invalidateQueries({ queryKey: profileUsernameQuery(user.id).queryKey });
    return null;
  };

  const redeemCode = async (code: string) => {
    try {
      const { entitlement } = await apiSend<{ entitlement: string }>('redeem', { code });
      trackPurchaseCompleted({ entitlement, platform: 'code' });
    } catch (error) {
      const key = error instanceof ApiError ? REDEEM_ERROR_KEYS[error.status] : undefined;
      return t(key ?? 'redeem.error.failed');
    }
    await queryClient.invalidateQueries({ queryKey: entitlementsQuery(user.id).queryKey });
    return null;
  };

  const handleLogout = async () => {
    if (await logout()) navigate('/');
  };

  const handleDeleted = async () => {
    queryClient.removeQueries({ queryKey: LEADERBOARD_LISTS });
    await logout();
    navigate('/');
  };

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-dvh p-6">
      <SceneBackdrop scene="despacho" quiet />
      <div className="mx-auto max-w-2xl">
        <h1 className="sr-only">{t('route.profile')}</h1>
        <div className="mb-6 flex items-center justify-between gap-3 pr-14">
          <button
            onClick={() => navigate(-1)}
            className="flex min-h-[44px] items-center gap-1 text-base text-smoke-200 hover:text-smoke-100"
          >
            <Icon name="chevronLeft" /> {t('common.back')}
          </button>
          <LanguageSelector />
        </div>
        <ProfileHeader
          displayName={displayName}
          email={user.email}
          initialUsername={profileUsername ?? ''}
          onRename={renameUsername}
          onLogoutClick={() => setShowLogoutModal(true)}
        />
        <ProfileStats recentRuns={recentRuns} totalRuns={runsPage?.total ?? 0} personalBest={personalBest} />
        <RedeemCodeForm onRedeem={redeemCode} />
        <RecoveryCodePanel userId={user.id} />
        <RecentRunsList runs={recentRuns} loading={loadingRuns} />
        {hasFailed && (
          <p role="alert" className="mb-4 text-sm text-crimson-300">
            {t('auth.logoutFailed')}
          </p>
        )}
        <DeleteAccountPanel userId={user.id} email={user.email} onDeleted={handleDeleted} />
        <SiteFooter />
      </div>
      <LogoutModal
        open={showLogoutModal}
        onConfirm={() => {
          setShowLogoutModal(false);
          void handleLogout();
        }}
        onCancel={() => setShowLogoutModal(false)}
      />
    </m.div>
  );
}
