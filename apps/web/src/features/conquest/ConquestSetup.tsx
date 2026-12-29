import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { CONQUEST_PROVINCE_IDS, canPlayPresident, canPlayScenario } from '@republica/game-engine';
import type { ConquestOptions, EntitlementId, ScenarioId, TodaysWorld } from '@republica/game-engine';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import { PaywallModal } from '../../components/PaywallModal.js';
import { prefetchMap } from '../../components/country-map/map/loadMap3D.js';
import { prefetchOnIntent } from '../../app/routes.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { ONLINE_PATH, PLAY_PATH } from '../../lib/paths.js';
import { whenIdle } from '../../lib/whenIdle.js';
import { BackLink } from './BackLink.js';
import { CAST } from './character/cast.js';
import type { CastMember } from './character/cast.js';
import { CharacterPicker } from './character/CharacterPicker.js';
import { requestConquestTicket } from './cloud/cloudApi.js';
import { keepOpenGame } from './cloud/cloudSync.js';
import { useTodaysNews } from './cloud/useTodaysNews.js';
import { useConquestStore } from './conquestStore.js';
import { HomeProvinceMap } from './HomeProvinceMap.js';
import { provinceName } from './labels.js';
import { ReplaceNotice } from './ReplaceNotice.js';
import type { ReplaceOutcome } from './ReplaceNotice.js';
import { ScenarioPicker } from './ScenarioPicker.js';
import { eraOf, situationOf } from './startingPoint.js';
import type { StartingPoint } from './startingPoint.js';

const PROVINCES = [...CONQUEST_PROVINCE_IDS].sort((a, b) => provinceName(a).localeCompare(provinceName(b)));
const PAYWALL_ENTITLEMENTS = [
  'presidents_pack',
  'mode_historical',
  'full_access',
] as const satisfies EntitlementId[];

/** The first character of the kind picked on the home screen. */
const firstOf = (group: unknown) => CAST.find((member) => member.group === group) ?? CAST[0]!;

const withNews = (options: ConquestOptions, today: TodaysWorld | null | undefined): ConquestOptions =>
  today ? { ...options, today } : options;

/** What the way in asks for: a kind of character, and a new game even with one in progress. */
export interface SetupRequest {
  group?: string;
  fresh?: boolean;
  /** Opens the list of the account's games. */
  games?: boolean;
}

/** New game: who you are, where and when you start, and whether the country is already at war. */
export function ConquestSetup() {
  const { t } = useTranslation();
  const startGame = useConquestStore((s) => s.start);
  const replaced = useConquestStore((s) => (s.game?.isOver ? null : s.game));
  const navigate = useNavigate();
  const { state } = useLocation() as { state: SetupRequest | null };
  const { user } = useAuth();
  const news = useTodaysNews();
  const { hasEntitlement } = useEntitlements();
  const owned = PAYWALL_ENTITLEMENTS.filter(hasEntitlement);
  const [character, setCharacter] = useState<CastMember>(() => firstOf(state?.group));
  const [wanted, setWanted] = useState<CastMember | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [home, setHome] = useState('14');
  const [warMode, setWarMode] = useState(false);
  const [picked, setPicked] = useState<StartingPoint>('free');
  const [isStarting, setIsStarting] = useState(false);
  const [isUnsaved, setIsUnsaved] = useState(false);
  const isHere = useRef(true);
  useEffect(() => {
    isHere.current = true;
    return () => {
      isHere.current = false;
    };
  }, []);
  useEffect(() => whenIdle(prefetchMap), []);
  const isEraLocked = (id: ScenarioId) => !canPlayScenario(id, owned);
  const isLocked = (member: CastMember) => {
    if (member.era) return isEraLocked(member.era.id);
    return member.group === 'president' && !canPlayPresident(member.id, owned);
  };
  const isPresident = character.group === 'president';

  /** Presidents of today have no other era; the ones of the past only have theirs. */
  const origin: StartingPoint = character.era?.id ?? (isPresident && eraOf(picked) ? 'free' : picked);
  const asksForNews = origin === 'news';
  const situation = situationOf(origin);
  const isAtWar = warMode || situation === 'split';

  const accountOutcome: ReplaceOutcome = isUnsaved ? 'unsaved' : 'kept';
  const outcome: ReplaceOutcome = user ? accountOutcome : 'erased';
  const startLabel =
    replaced && outcome !== 'kept' ? 'conquest.play.replace.start' : 'conquest.character.start';
  const leaveSetup = () => void navigate(PLAY_PATH, { replace: true });
  const start: typeof startGame = (options, ticket) => {
    startGame(options, ticket);
    if (state?.fresh) leaveSetup();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (isStarting) return;
    if (isLocked(character)) return setWanted(character);
    const scenarioId = eraOf(origin);
    const options: ConquestOptions = {
      playerName: playerName.trim() || (character.name ?? t(`conquest.character.name.${character.id}`)),
      home,
      warMode,
      world: true,
      openingCard: true,
      ...(character.era ? { startAs: 'president' } : { character: character.id }),
      ...(scenarioId && { scenarioId }),
      ...(situation && { situation }),
    };
    if (!user) return start(withNews(options, asksForNews ? news : null));
    const before = useConquestStore.getState().game;
    setIsStarting(true);
    if (replaced && !isUnsaved && !(await keepOpenGame())) {
      setIsStarting(false);
      setIsUnsaved(true);
      return;
    }
    const ticket = await requestConquestTicket(asksForNews);
    if (!isHere.current) return;
    setIsStarting(false);
    if (useConquestStore.getState().game === before) start(withNews(options, ticket?.today), ticket);
  };

  return (
    <div className="conquest-setup">
      <SceneBackdrop scene="mesa" quiet />
      <BackLink />
      <h1 className="conquest-setup-title">{t('conquest.title')}</h1>
      <p className="conquest-setup-intro">{t('conquest.intro')}</p>
      {replaced && <ReplaceNotice game={replaced} outcome={outcome} onKeep={leaveSetup} />}
      <form onSubmit={(event) => void submit(event)} className="conquest-setup-form">
        <CharacterPicker
          chosen={character}
          isLocked={isLocked}
          onChoose={setCharacter}
          onLocked={setWanted}
        />
        <div className="conquest-setup-details">
          {!isPresident && (
            <>
              <label className="conquest-field">
                <span>{t('conquest.setup.name')}</span>
                <input
                  value={playerName}
                  maxLength={24}
                  placeholder={t('conquest.setup.namePlaceholder')}
                  onChange={(event) => setPlayerName(event.target.value)}
                  autoComplete="off"
                />
              </label>
              <label className="conquest-field">
                <span>{t('conquest.setup.home')}</span>
                <select value={home} onChange={(event) => setHome(event.target.value)}>
                  {PROVINCES.map((id) => (
                    <option key={id} value={id}>
                      {provinceName(id)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="conquest-setup-scene">
                <HomeProvinceMap home={home} onChoose={setHome} />
              </div>
            </>
          )}
          {!character.era && (
            <ScenarioPicker
              start={origin}
              isLocked={isEraLocked}
              onStart={setPicked}
              hasEras={!isPresident}
              today={{ hasNews: !!news }}
            />
          )}
          <div className="conquest-toggle">
            <input
              id="conquest-war-mode"
              type="checkbox"
              checked={isAtWar}
              disabled={situation === 'split'}
              aria-describedby="conquest-war-hint"
              onChange={(event) => setWarMode(event.target.checked)}
            />
            <div>
              <label htmlFor="conquest-war-mode">{t('conquest.setup.war')}</label>
              <p id="conquest-war-hint" className="conquest-muted">
                {t(situation === 'split' ? 'conquest.setup.splitWar' : 'conquest.setup.warHint')}
              </p>
            </div>
          </div>
          <button type="submit" className="play-button" disabled={isStarting}>
            {t(isStarting ? 'conquest.setup.starting' : startLabel)}
          </button>
          <p className="conquest-muted">{t(user ? 'conquest.cloud.account' : 'conquest.cloud.guest')}</p>
          <button
            type="button"
            className="conquest-button conquest-online-link"
            onClick={() => navigate(ONLINE_PATH)}
            {...prefetchOnIntent('conquestOnline')}
          >
            {t('conquest.online.menu')}
          </button>
        </div>
      </form>
      {wanted && (
        <PaywallModal
          entitlement={wanted.era ? 'mode_historical' : 'presidents_pack'}
          triggerPoint="conquest_character"
          onClose={() => setWanted(null)}
        />
      )}
    </div>
  );
}
