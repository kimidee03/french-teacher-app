import { housekeepingPack } from './lessons';
import { babysitterPack } from './babysitter';
import type { Pack } from './lessons';

// To add a new lesson pack: create its file, import it here and add it to this list.
export const allPacks: Pack[] = [housekeepingPack, babysitterPack];

// All packs as plain text, sent to the AI so it uses your verified vocabulary.
export function glossaryText(packs: Pack[] = allPacks): string {
  return packs
    .flatMap((pack) =>
      pack.sections.flatMap((s) => s.phrases.map((p) => `${p.fr} = ${p.en} | ${p.tl} | say: ${p.say}`)),
    )
    .join('\n');
}
