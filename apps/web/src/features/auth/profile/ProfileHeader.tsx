import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MIN_USERNAME_LENGTH } from '../useUsernameAvailability.js';

interface ProfileHeaderProps {
  displayName: string;
  email: string | undefined;
  initialUsername: string;
  onRename: (username: string) => Promise<string | null>;
  onLogoutClick: () => void;
}

function generateAvatarColor(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 60%, 40%)`;
}

function UsernameEditor({
  initialUsername,
  onRename,
  onClose,
}: {
  initialUsername: string;
  onRename: ProfileHeaderProps['onRename'];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [newUsername, setNewUsername] = useState(initialUsername);
  const [usernameError, setUsernameError] = useState('');

  const handleSave = async () => {
    if (newUsername.trim().length < MIN_USERNAME_LENGTH) {
      setUsernameError(t('profile.usernameTooShort'));
      return;
    }
    const error = await onRename(newUsername);
    if (error) setUsernameError(error);
    else onClose();
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          aria-label={t('auth.username')}
          value={newUsername}
          onChange={(e) => setNewUsername(e.target.value)}
          className="min-w-0 rounded border border-navy-500 bg-navy-900 px-3 py-1 font-mono text-sm text-smoke-100 focus:border-gold-500 focus:outline-none"
          // eslint-disable-next-line jsx-a11y/no-autofocus -- inline edit opened by explicit user click
          autoFocus
        />
        <button
          onClick={() => {
            void handleSave();
          }}
          className="font-mono text-xs text-gold-400 hover:text-gold-300"
        >
          {t('common.save')}
        </button>
        <button onClick={onClose} className="font-mono text-xs text-smoke-500 hover:text-smoke-300">
          {t('common.cancel')}
        </button>
      </div>
      {usernameError && <p className="mt-1 font-mono text-xs text-crimson-400">{usernameError}</p>}
    </>
  );
}

export function ProfileHeader({
  displayName,
  email,
  initialUsername,
  onRename,
  onLogoutClick,
}: ProfileHeaderProps) {
  const { t } = useTranslation();
  const [editingUsername, setEditingUsername] = useState(false);

  return (
    <div className="pixel-border mb-6 flex flex-wrap items-center gap-x-6 gap-y-4 bg-navy-800 p-6">
      <div
        className="pixel-border flex h-14 w-14 shrink-0 items-center justify-center text-xl font-bold text-white"
        style={{ backgroundColor: generateAvatarColor(displayName) }}
      >
        {displayName.slice(0, 2).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1 basis-40">
        {editingUsername ? (
          <UsernameEditor
            initialUsername={initialUsername}
            onRename={onRename}
            onClose={() => setEditingUsername(false)}
          />
        ) : (
          <div className="flex items-center gap-2">
            <h2 className="min-w-0 break-words font-serif text-xl font-bold text-smoke-100">{displayName}</h2>
            <button
              onClick={() => setEditingUsername(true)}
              aria-label={t('profile.editUsername')}
              className="font-mono text-xs text-smoke-600 hover:text-smoke-400"
            >
              <span aria-hidden="true">✎</span>
            </button>
          </div>
        )}
        <p className="mt-1 break-all font-mono text-xs text-smoke-500">{email}</p>
      </div>
      <button
        onClick={onLogoutClick}
        className="min-h-[44px] shrink-0 rounded border border-navy-500 bg-navy-700 px-4 py-2 font-mono text-xs text-smoke-400 transition-colors hover:bg-navy-600"
      >
        {t('auth.logout')}
      </button>
    </div>
  );
}
