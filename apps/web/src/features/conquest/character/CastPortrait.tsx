import { ScenarioIllustration } from '../../../components/illustrations/ScenarioIllustration.js';
import { PixelPortrait } from '../../../components/illustrations/PixelPortrait.js';
import type { PortraitId } from '../../../components/illustrations/PixelPortrait.js';
import { useGameImage } from '../../../hooks/useGameImage.js';
import type { CastMember } from './cast.js';

function RolePicture({ id }: { id: string }) {
  const url = useGameImage(`personaje_${id}`);
  return url ? <img src={url} width={400} height={480} alt="" loading="lazy" /> : null;
}

/** The face of a character, or the scene of the era a past president governed. */
export function CastPortrait({ member }: { member: CastMember }) {
  if (member.era) return <ScenarioIllustration id={member.era.id} />;
  if (member.group === 'president') return <PixelPortrait id={member.id as PortraitId} px={160} />;
  return <RolePicture id={member.id} />;
}
