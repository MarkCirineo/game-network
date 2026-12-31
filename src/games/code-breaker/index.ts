// ============================================================
// Code Breaker — Game Definition (module entry point)
// Display text comes from the game catalog, so it lives in one
// place (src/lib/gameCatalog.ts).
// ============================================================

import type { GameDefinition } from '@/games/types';
import { getCatalogGame } from '@/lib/gameCatalog';
import type { CodeBreakerState, CodeBreakerAction } from './types';
import CodeBreakerGame from './CodeBreakerGame';
import CodeBreakerResult from './CodeBreakerResult';

const catalog = getCatalogGame('code-breaker')!;

const codeBreaker: GameDefinition<CodeBreakerState, CodeBreakerAction> = {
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
  component: CodeBreakerGame,
  ResultComponent: CodeBreakerResult,
  accentColor: catalog.accentColor,
  wideLayout: true,
  rules: catalog.rules,
  optionsSchema: [
    {
      key: 'codeLength',
      label: 'Code Length',
      type: 'select',
      options: [
        { label: '4 colors (from 6)', value: 4 },
        { label: '5 colors (from 8, harder)', value: 5 },
      ],
      default: 4,
    },
  ],
};

export default codeBreaker;
