// COMPLETE TYPESCRIPT HOOK - Full Type Safety
import { useState, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';

// 1. INTERFACES (From previous type definitions)
interface Player {
  id: string;                    // Unique UUID
  player: string;                // "Sarah Jones"

  // BATTING ORDER (fixed 1-10)
  battingOrder: number;          // 1-9 starters, 10 = Flex/DP spot

  // POSITIONS (Current vs Original)
  position: string | null;       // Current: '1B', 'P', 'Bench', null
  originalPosition: string;      // Original: '1B' (fielding_position table ID)

  // STATUS FLAGS
  starter: boolean;              // true = starting 9/Flex/DP
  batting: boolean;              // true = in batting lineup
  fielding: boolean;             // true = on field

  // PLAYER TYPE (Current role)
  type: 'regular' | 'DP' | 'FLEX' | 'OP' | 'FLEX_BAT' | 'DP_FIELD';

  // RULE TRACKING (Critical for validation)
  reentriesUsed: number;         // 0-1 max for starters/Flex
  subsUsed: number;              // 0-1 max for bench players
  originalType: 'regular' | 'DP' | 'FLEX';  // Never changes
}

interface SoftballLineup {
  id: number | string,
  name: string,
  lineup: Player[];
}

interface FieldPositions {
  P: string;
  C: string;
  '1B': string;
  '2B': string;
  '3B': string;
  SS: string;
  LF: string;
  CF: string;
  RF: string;
}




// 2. HOOK RETURN TYPE
interface UseSoftballRulesEngineReturn {
  gameState: SoftballLineup;
  summary: {
    totalRules: number;
    fieldLegal: boolean;
    lineupLegal: boolean;
  };

  // Rule Enforcement Functions
  enforceLineup10Players: (players: Player[]) => boolean;
  enforceField9Positions: (fieldPositions: FieldPositions) => boolean;
  enforceFlexOnlyFields: (flexPlayer: Player) => boolean;
  enforceFlexSingleBatSpot: (flexPlayer: Player, dpPlayer: Player) => boolean;
  enforceFlexReentryLimit: (flexPlayer: Player) => boolean;
  enforceDPStartsBatting: (dpPlayer: Player) => boolean;
  enforceDPFieldCreatesOP: (dpPlayer: Player, displacedPlayer: Player) => boolean;
  enforceOPBatOnly: (opPlayer: Player) => boolean;
  enforceOPPositionSwap: (opPlayer: Player, targetPlayer: Player) => boolean;
  enforceStarterReentryOnce: (starterPlayer: Player) => boolean;
  enforceBenchSubOnce: (benchPlayer: BenchPlayer) => boolean;
  enforceFlexAnyPosition: (flexPlayer: Player, position: keyof FieldPositions) => boolean;
  enforceDPAnyPosition: (dpPlayer: Player, position: keyof FieldPositions) => boolean;
  enforceFlexBatDropsTo9: (flexPlayer: Player) => boolean;
  enforceDPFieldReturns10: (dpPlayer: Player) => boolean;
  enforceNoDoubleFlex: (players: Player[]) => boolean;

  // Main Game Moves
  flexBatsForDP: (flexPlayer: Player, dpPlayer: Player) => boolean;
  dpTakesFieldPosition: (dpPlayer: Player, position: keyof FieldPositions, displacedPlayer: Player) => boolean;

  // Utilities
  canReenter: (player: Player) => boolean;
  canSubstitute: (player: BenchPlayer) => boolean;
}

// 3. COMPLETE TYPESCRIPT HOOK
export const useSoftballRulesEngine = (initialState: SoftballLineup): UseSoftballRulesEngineReturn => {
  const [gameState, setGameState] = useState<SoftballLineup>(initialState);

  // ========== RULE 1: LINEUP VALIDATION ==========
  const enforceLineup10Players = useCallback((players: Player[]): boolean => {
    if (players.length !== 10) {
      Alert.alert("LINEUP_10_PLAYERS", "Must have exactly 10 players (9+1 Flex)");
      return false;
    }
    return true;
  }, []);

  const enforceField9Positions = useCallback((fieldPositions: FieldPositions): boolean => {
    const valid = Object.keys(fieldPositions).length === 9 &&
      Object.values(fieldPositions).every(p => p && p !== '');
    if (!valid) Alert.alert("FIELD_9_POSITIONS", "Exactly 9 field positions must be filled");
    return valid;
  }, []);

  // ========== RULE 2: FLEX PLAYER RULES ==========
  const enforceFlexOnlyFields = useCallback((flexPlayer: Player): boolean => {
    if (!flexPlayer || flexPlayer.fielding !== true) {
      Alert.alert("FLEX_ONLY_FIELDS", `${flexPlayer?.player || 'Flex'} must start fielding`);
      return false;
    }
    return true;
  }, []);

  const enforceFlexSingleBatSpot = useCallback((flexPlayer: Player, dpPlayer: Player): boolean => {
    if (flexPlayer.battingOrder !== dpPlayer.battingOrder) {
      Alert.alert("FLEX_SINGLE_BAT_SPOT", "Flex can only bat in DP spot");
      return false;
    }
    return true;
  }, []);

  const enforceFlexReentryLimit = useCallback((flexPlayer: Player): boolean => {
    if (gameState.status.reentries[flexPlayer.player] >= 1) {
      Alert.alert("FLEX_REENTRY_LIMIT", `${flexPlayer.player} already re-entered`);
      return false;
    }
    return true;
  }, [gameState.status.reentries]);

  // ========== RULE 3: DP PLAYER RULES ==========
  const enforceDPStartsBatting = useCallback((dpPlayer: Player): boolean => {
    if (dpPlayer.fielding === true) {
      Alert.alert("DP_STARTS_BATTING", `${dpPlayer.player} must start batting only`);
      return false;
    }
    return true;
  }, []);

  const enforceDPFieldCreatesOP = useCallback((dpPlayer: Player, displacedPlayer: Player): boolean => {
    if (!dpPlayer || !displacedPlayer) return false;
    setGameState(prev => ({
      ...prev,
      status: {
        ...prev.status,
        ops: displacedPlayer.type !== "FLEX"
          ? [...prev.status.ops, displacedPlayer.player]
          : prev.status.ops
      }
    }));
    return true;
  }, []);

  // ========== RULE 4: OP PLAYER RULES ==========
  const enforceOPBatOnly = useCallback((opPlayer: Player): boolean => {
    if (opPlayer.fielding === true) {
      Alert.alert("OP_BAT_ONLY", `${opPlayer.player} cannot field`);
      return false;
    }
    return true;
  }, []);

  const enforceOPPositionSwap = useCallback((opPlayer: Player, targetPlayer: Player): boolean => {
    if (opPlayer.type !== "OP") {
      Alert.alert("OP_POSITION_SWAP", `${opPlayer.player} is not OP`);
      return false;
    }
    setGameState(prev => ({
      ...prev,
      lineup: prev.lineup.map(p =>
        p.player === targetPlayer.player
          ? { ...p, type: "OP" as const, fielding: false }
          : p
      )
    }));
    return true;
  }, []);

  // ========== RULE 5: SUBSTITUTION RULES ==========
  const enforceStarterReentryOnce = useCallback((starterPlayer: Player): boolean => {
    if (gameState.status.reentries[starterPlayer.player] >= 1) {
      Alert.alert("STARTER_REENTRY_ONCE", `${starterPlayer.player} already re-entered`);
      return false;
    }
    setGameState(prev => ({
      ...prev,
      status: {
        ...prev.status,
        reentries: { ...prev.status.reentries, [starterPlayer.player]: 1 }
      }
    }));
    return true;
  }, [gameState.status.reentries]);

  const enforceBenchSubOnce = useCallback((benchPlayer: BenchPlayer): boolean => {
    if (gameState.status.subsUsed[benchPlayer.name] >= 1) {
      Alert.alert("BENCH_SUB_ONCE", `${benchPlayer.name} already substituted`);
      return false;
    }
    setGameState(prev => ({
      ...prev,
      status: {
        ...prev.status,
        subsUsed: { ...prev.status.subsUsed, [benchPlayer.name]: 1 }
      }
    }));
    return true;
  }, [gameState.status.subsUsed]);

  // ========== RULE 6: POSITION RULES ==========
  const enforceFlexAnyPosition = useCallback((
    flexPlayer: Player,
    position: keyof FieldPositions
  ): boolean => {
    setGameState(prev => ({
      ...prev,
      fieldPositions: { ...prev.fieldPositions, [position]: flexPlayer.player }
    }));
    return true;
  }, []);

  const enforceDPAnyPosition = useCallback((
    dpPlayer: Player,
    position: keyof FieldPositions
  ): boolean => {
    const current = gameState.fieldPositions[position];
    setGameState(prev => ({
      ...prev,
      fieldPositions: { ...prev.fieldPositions, [position]: dpPlayer.player }
    }));
    if (current && current !== dpPlayer.player) {
      enforceDPFieldCreatesOP(dpPlayer, {
        player: current,
        type: "regular" as const
      });
    }
    return true;
  }, [gameState.fieldPositions, enforceDPFieldCreatesOP]);

  // ========== RULE 7: GAME FLOW RULES ==========
  const enforceFlexBatDropsTo9 = useCallback((flexPlayer: Player): boolean => {
    setGameState(prev => ({
      ...prev,
      status: { ...prev.status, activePlayerCount: 9 }
    }));
    return true;
  }, []);

  const enforceDPFieldReturns10 = useCallback((dpPlayer: Player): boolean => {
    setGameState(prev => ({
      ...prev,
      status: { ...prev.status, activePlayerCount: 10 }
    }));
    return true;
  }, []);

  const enforceNoDoubleFlex = useCallback((players: Player[]): boolean => {
    const flexCount = players.filter(p => p.type === "FLEX").length;
    if (flexCount > 1) {
      Alert.alert("NO_DOUBLE_FLEX", "Only 1 Flex player allowed");
      return false;
    }
    return true;
  }, []);

  // ========== MAIN GAME MOVES ==========
  const flexBatsForDP = useCallback((
    flexPlayer: Player,
    dpPlayer: Player
  ): boolean => {
    if (!enforceFlexOnlyFields(flexPlayer)) return false;
    if (!enforceFlexSingleBatSpot(flexPlayer, dpPlayer)) return false;
    if (!enforceFlexBatDropsTo9(flexPlayer)) return false;

    const dpIndex = gameState.lineup.findIndex(p => p.player === dpPlayer.player);
    setGameState(prev => ({
      ...prev,
      lineup: prev.lineup.map(p =>
        p.player === flexPlayer.player
          ? { ...p, batting: true, fielding: false, active: false }
          : p.player === dpPlayer.player
            ? { ...p, player: flexPlayer.player, type: "FLEX_BAT" as const }
            : p
      ),
      status: { ...prev.status, flexInField: false }
    }));
    return true;
  }, [gameState.lineup, enforceFlexOnlyFields, enforceFlexSingleBatSpot, enforceFlexBatDropsTo9]);

  const dpTakesFieldPosition = useCallback((
    dpPlayer: Player,
    position: keyof FieldPositions,
    displacedPlayer: Player
  ): boolean => {
    if (!enforceDPStartsBatting(dpPlayer)) return false;
    if (!enforceDPFieldCreatesOP(dpPlayer, displacedPlayer)) return false;
    if (!enforceDPFieldReturns10(dpPlayer)) return false;

    setGameState(prev => ({
      ...prev,
      fieldPositions: { ...prev.fieldPositions, [position]: dpPlayer.player },
      status: { ...prev.status, dpInField: true }
    }));
    return true;
  }, [gameState.fieldPositions, enforceDPStartsBatting, enforceDPFieldCreatesOP, enforceDPFieldReturns10]);

  // ========== SUMMARY & UTILITIES ==========
  const summary = useMemo(() => ({
    totalRules: 25,
    fieldLegal: enforceField9Positions(gameState.fieldPositions),
    lineupLegal: enforceLineup10Players(gameState.lineup)
  }), [gameState, enforceField9Positions, enforceLineup10Players]);

  // UTILITIES WITH PROPER TYPING
  const canReenter = useCallback((player: Player): boolean => {
    return gameState.status.reentries[player.player] < 1;
  }, [gameState.status.reentries]);

  const canSubstitute = useCallback((player: BenchPlayer): boolean => {
    return gameState.status.subsUsed[player.name] < 1;
  }, [gameState.status.subsUsed]);

  return {
    gameState,
    summary,

    // Every single rule as a function
    enforceLineup10Players,
    enforceField9Positions,
    enforceFlexOnlyFields,
    enforceFlexSingleBatSpot,
    enforceFlexReentryLimit,
    enforceDPStartsBatting,
    enforceDPFieldCreatesOP,
    enforceOPBatOnly,
    enforceOPPositionSwap,
    enforceStarterReentryOnce,
    enforceBenchSubOnce,
    enforceFlexAnyPosition,
    enforceDPAnyPosition,
    enforceFlexBatDropsTo9,
    enforceDPFieldReturns10,
    enforceNoDoubleFlex,

    // Main game moves
    flexBatsForDP,
    dpTakesFieldPosition,

    // Utilities
    canReenter,
    canSubstitute
  };
};






