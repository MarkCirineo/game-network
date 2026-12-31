// ============================================================
// Crazy Eights — Game Definition (module entry point)
// ============================================================

import type { GameDefinition } from '@/games/types';
import { getCatalogGame } from '@/lib/gameCatalog';
import type { CrazyEightsState, CrazyEightsAction } from './types';
import CrazyEightsGame, { CrazyEightsResult } from './CrazyEightsGame';

const catalog = getCatalogGame('crazy-eights')!;

const crazyEights: GameDefinition<CrazyEightsState, CrazyEightsAction> = {
  id: catalog.id,
  name: catalog.name,
  description: catalog.description,
  shortDescription: catalog.shortDescription,
  emoji: catalog.emoji,
  category: 'strategy',
  tags: catalog.tags,
  minPlayers: catalog.minPlayers,
  maxPlayers: catalog.maxPlayers,
  supportsSpectators: true,
  estimatedDuration: catalog.duration,
  component: CrazyEightsGame,
  ResultComponent: CrazyEightsResult,
  wideLayout: true,
  accentColor: catalog.accentColor,
  rules: catalog.rules,
};

export default crazyEights;
