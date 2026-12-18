import { MISSION_01, type MissionDefinition } from './mission01';
import { MISSION_02 } from './mission02';
import { MISSION_03 } from './mission03';
import { MISSION_04 } from './mission04';
import { MISSION_05 } from './mission05';
import { MISSION_06 } from './mission06';
import { MISSION_07 } from './mission07';
import { MISSION_08 } from './mission08';

export const PLAYABLE_MISSIONS: readonly MissionDefinition[] = [
  MISSION_01,
  MISSION_02,
  MISSION_03,
  MISSION_04,
  MISSION_05,
  MISSION_06,
  MISSION_07,
  MISSION_08,
];

export function getMissionById(id: string): MissionDefinition | undefined {
  return PLAYABLE_MISSIONS.find((mission) => mission.id === id);
}

export function getPreviousMission(id: string): MissionDefinition | undefined {
  const index = PLAYABLE_MISSIONS.findIndex((mission) => mission.id === id);
  if (index <= 0) return undefined;
  return PLAYABLE_MISSIONS[index - 1];
}

export function getNextMission(id: string): MissionDefinition | undefined {
  const index = PLAYABLE_MISSIONS.findIndex((mission) => mission.id === id);
  if (index < 0 || index >= PLAYABLE_MISSIONS.length - 1) return undefined;
  return PLAYABLE_MISSIONS[index + 1];
}
