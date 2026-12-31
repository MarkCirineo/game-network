// ============================================================
// ArcadeKit — Zustand Game Store
// Central state for room, game, and connection management.
// ============================================================

import { create } from "zustand";
import { toast } from "sonner";
import type {
  RoomState,
  PlayerInfo,
  SpectatorInfo,
  GameStatus,
  RoomPhase,
  ServerMessage,
} from "../../../shared/messages";

export type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting";

interface GameStore {
  // Connection
  connectionStatus: ConnectionStatus;
  setConnectionStatus: (status: ConnectionStatus) => void;

  // Room state
  roomCode: string | null;
  gameId: string | null;
  phase: RoomPhase;
  players: PlayerInfo[];
  spectators: SpectatorInfo[];
  hostId: string | null;
  /** The host's lobby choices, as the server shares them */
  lobbyOptions: Record<string, string | number>;

  // Player identity
  myPlayerId: string | null;
  isSpectator: boolean;

  // Game state (generic — each game defines its own shape)
  gameState: unknown;
  gameResult: GameStatus | null;

  // Rematch
  rematchRequests: Set<string>;

  // Join errors (terminal — should not trigger reconnect)
  joinError: string | null;

  /** Pause before showing the game-over screen (set per game by GameShell; kept on reset) */
  gameOverDelayMs: number;

  // Actions
  setRoomState: (room: RoomState) => void;
  setGameState: (state: unknown) => void;
  setGameResult: (result: GameStatus) => void;
  addPlayer: (player: PlayerInfo) => void;
  removePlayer: (playerId: string) => void;
  setPlayerReady: (playerId: string, isReady: boolean) => void;
  addSpectator: (spectator: SpectatorInfo) => void;
  removeSpectator: (spectatorId: string) => void;
  setHostId: (hostId: string) => void;
  addRematchRequest: (playerId: string) => void;
  setMyPlayerId: (id: string) => void;
  setIsSpectator: (isSpectator: boolean) => void;
  setJoinError: (error: string | null) => void;
  handleServerMessage: (msg: ServerMessage) => void;
  reset: () => void;

  // Derived (computed inline)
  get isMyTurn(): boolean;
  get amIHost(): boolean;
}

const initialState = {
  connectionStatus: "disconnected" as ConnectionStatus,
  roomCode: null as string | null,
  gameId: null as string | null,
  phase: "waiting" as RoomPhase,
  players: [] as PlayerInfo[],
  spectators: [] as SpectatorInfo[],
  hostId: null as string | null,
  lobbyOptions: {} as Record<string, string | number>,
  myPlayerId: null as string | null,
  isSpectator: false,
  gameState: null as unknown,
  gameResult: null as GameStatus | null,
  rematchRequests: new Set<string>(),
  joinError: null as string | null,
};

export const DEFAULT_GAME_OVER_DELAY_MS = 2500;

/** The delayed game_over still to be shown, if any */
let gameOverTimer: ReturnType<typeof setTimeout> | undefined;

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,
  gameOverDelayMs: DEFAULT_GAME_OVER_DELAY_MS,

  setConnectionStatus: (status) => set({ connectionStatus: status }),

  setRoomState: (room) => {
    // This is the whole truth: a delayed game_over must not override it
    clearTimeout(gameOverTimer);
    const finished = room.phase === "finished";
    set({
      roomCode: room.roomCode,
      gameId: room.gameId,
      phase: room.phase,
      players: room.players,
      spectators: room.spectators,
      hostId: room.hostId,
      lobbyOptions: room.lobbyOptions ?? {},
      gameState: room.gameState ?? get().gameState,
      // Kept by the server so a refresh at game over shows the result again
      gameResult: finished ? (room.gameResult ?? get().gameResult) : null,
      rematchRequests: finished
        ? new Set(room.rematchVotes ?? get().rematchRequests)
        : new Set(),
    });
  },

  setGameState: (state) => set({ gameState: state }),
  setGameResult: (result) => set({ gameResult: result, phase: "finished" }),

  addPlayer: (player) =>
    set((s) => ({
      players: [...s.players.filter((p) => p.id !== player.id), player],
    })),

  removePlayer: (playerId) =>
    set((s) => {
      // During finished phase, keep the player so their name still shows on GameOver
      if (s.phase === "finished") {
        return {
          players: s.players.map((p) =>
            p.id === playerId ? { ...p, isConnected: false } : p
          ),
        };
      }
      return {
        players: s.players.filter((p) => p.id !== playerId),
      };
    }),

  setPlayerReady: (playerId, isReady) =>
    set((s) => ({
      players: s.players.map((p) =>
        p.id === playerId ? { ...p, isReady } : p
      ),
    })),

  addSpectator: (spectator) =>
    set((s) => ({
      spectators: [
        ...s.spectators.filter((sp) => sp.id !== spectator.id),
        spectator,
      ],
    })),

  removeSpectator: (spectatorId) =>
    set((s) => ({
      spectators: s.spectators.filter((sp) => sp.id !== spectatorId),
    })),

  setHostId: (hostId) => set({ hostId }),
  addRematchRequest: (playerId) =>
    set((s) => {
      const next = new Set(s.rematchRequests);
      next.add(playerId);
      return { rematchRequests: next };
    }),

  setMyPlayerId: (id) => set({ myPlayerId: id }),
  setIsSpectator: (isSpectator) => set({ isSpectator }),
  setJoinError: (error) => set({ joinError: error }),

  handleServerMessage: (msg) => {
    const store = get();
    switch (msg.type) {
      case "room_state":
        store.setRoomState(msg.room);
        break;
      case "game_state_update":
        store.setGameState(msg.state);
        break;
      case "player_joined":
        store.addPlayer(msg.player);
        break;
      case "player_left":
        store.removePlayer(msg.playerId);
        break;
      case "player_ready_changed":
        store.setPlayerReady(msg.playerId, msg.isReady);
        break;
      case "spectator_joined":
        store.addSpectator(msg.spectator);
        break;
      case "spectator_left":
        store.removeSpectator(msg.spectatorId);
        break;
      case "game_started":
        clearTimeout(gameOverTimer);
        set({ phase: "playing", gameState: msg.initialState, gameResult: null, rematchRequests: new Set() });
        break;
      case "game_over": {
        // Delay game_over processing so the final state / reveal animation can play.
        // Games like RPS send game_over simultaneously with the winning round reveal.
        // Games whose game-over screen says what happened set the delay to 0.
        const delay = get().gameOverDelayMs;
        if (delay <= 0) {
          store.setGameResult(msg.result);
          break;
        }
        clearTimeout(gameOverTimer);
        gameOverTimer = setTimeout(() => {
          store.setGameResult(msg.result);
        }, delay);
        break;
      }
      case "host_changed":
        store.setHostId(msg.newHostId);
        break;
      case "rematch_requested":
        store.addRematchRequest(msg.playerId);
        break;
      case "lobby_options":
        set({ lobbyOptions: msg.options });
        break;
      case "error": {
        console.error(`[ArcadeKit] Server error: ${msg.code} — ${msg.message}`);
        // Terminal join errors — surface to UI instead of silently reconnecting
        const terminalCodes = ['DUPLICATE_NAME', 'SESSION_CONFLICT', 'ROOM_NOT_FOUND', 'ROOM_FULL'];
        if (terminalCodes.includes(msg.code)) {
          set({ joinError: msg.message });
        } else if (msg.code === 'PACK_LOCKED') {
          toast.error(msg.message);
        }
        break;
      }
    }
  },

  reset: () => {
    clearTimeout(gameOverTimer);
    set({ ...initialState, rematchRequests: new Set(), joinError: null });
  },

  get isMyTurn() {
    const state = get();
    if (state.isSpectator || state.phase !== "playing") return false;
    const gs = state.gameState as Record<string, unknown> | null;
    if (!gs) return false;
    return gs.currentTurn === state.myPlayerId;
  },

  get amIHost() {
    return get().hostId === get().myPlayerId;
  },
}));
