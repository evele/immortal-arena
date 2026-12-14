import type { StatLine, WarriorTemplate } from "./types.ts";

// Absolute values. Keep the source catalog available for comparisons.
const adjustments: Record<string, Partial<StatLine>> = {
  "human-wretch": { hp: 18 },
  "wretched-orc": { hp: 18, damage: 7 },
  "dwarf-slave": { hp: 17, speed: 3 },
  "human-peasant": { hp: 26 },
  "swamp-orc": { hp: 22, damage: 11 },
  "wood-elf": { hp: 29, agility: 13 },
  "tunnel-goblin": { hp: 17, speed: 22 },
  "orc-bruiser": { hp: 48 },
  "elf-scout": { agility: 18, hp: 40 },
  "cave-goblin": { damage: 11 },
  "human-fighter": { hp: 66 },
  "orc-thug": { hp: 70 },
  "elf-warrior": { accuracy: 18, agility: 37, damage: 18, speed: 22, hp: 69 },
  "dark-goblin": { agility: 23, hp: 51 },
  "man-at-arms": { hp: 114 },
  "orc-fighter": { hp: 118, damage: 57, speed: 14, agility: 16, accuracy: 13, defense: 13 },
  "rune-elf": { agility: 48, damage: 28, speed: 45, hp: 119 },
  "orc-warrior": { hp: 184, damage: 90, speed: 26, accuracy: 22, agility: 22, defense: 25 },
  "elf-ranger": { hp: 162, speed: 57, damage: 55, agility: 69 },
  "human-noble": { agility: 43, accuracy: 57, damage: 44 },
  "black-orc": { hp: 277, damage: 136, speed: 35, accuracy: 33, agility: 35 },
  "dwarf-lord": { accuracy: 56, agility: 38, hp: 400 },
  "elf-lord": { damage: 71 },
  "goblin-lord": { hp: 206, damage: 55, speed: 178, accuracy: 73 },
  "orc-warlord": { hp: 400, damage: 205, speed: 51, accuracy: 48, agility: 51, defense: 47 },
  "human-assassin": { agility: 72, accuracy: 95, damage: 72, speed: 69, hp: 357, defense: 68 },
  "dwarf-berserker": { accuracy: 77, agility: 48, speed: 52 },
};

export function withBalanceV1(template: WarriorTemplate): WarriorTemplate {
  return { ...template, stats: { ...template.stats, ...adjustments[template.id] } };
}

// Absolute replacements on V1 for the approved proportional hit model.
const v2: Record<string, Partial<StatLine>> = {
  "wretched-orc": { hp: 21, damage: 8 },
  "dwarf-slave": { damage: 5 },
  "minor-elf": { hp: 14 },
  "dwarf-drunkard": { hp: 35, damage: 7 },
  "swamp-orc": { hp: 26, damage: 12 },
  "tunnel-goblin": { hp: 18 },
  "human-thug": { hp: 40 },
  "orc-bruiser": { damage: 19 },
  "cave-goblin": { hp: 34 },
  "elf-scout": { hp: 44, agility: 20 },
  "orc-thug": { damage: 37, accuracy: 8, agility: 8 },
  "dwarf-fighter": { damage: 16, accuracy: 14 },
  "elf-warrior": { accuracy: 20, agility: 41, damage: 20, speed: 24, hp: 76 },
  "dark-goblin": { agility: 26, hp: 60, damage: 16 },
  "orc-fighter": { hp: 115, damage: 55, speed: 13 },
  "dwarf-defender": { hp: 145, damage: 29, accuracy: 20, speed: 13 },
  "rune-elf": { accuracy: 25, agility: 53, damage: 32, speed: 50, hp: 136 },
  "rune-goblin": { hp: 96, damage: 25, speed: 80, accuracy: 33, agility: 48, defense: 22 },
  "orc-warrior": { hp: 180, damage: 85, speed: 25 },
  "human-knight": { hp: 180, damage: 35, speed: 34 },
  "rune-dwarf": { hp: 238, damage: 46, defense: 47, accuracy: 34, agility: 23, speed: 24 },
  "elf-ranger": { hp: 180, speed: 63, damage: 61, agility: 76, accuracy: 35 },
  "black-goblin": { hp: 136, damage: 37, accuracy: 53, speed: 116, agility: 71, defense: 33 },
  "human-noble": { agility: 47, accuracy: 63, damage: 50, hp: 248 },
  "black-orc": { damage: 132, hp: 266 },
  "dwarf-lord": { hp: 360, damage: 69, defense: 70, accuracy: 48, agility: 33, speed: 31 },
  "elf-lord": { hp: 300, damage: 78, accuracy: 46, speed: 133 },
  "goblin-lord": { agility: 102, defense: 48 },
  "human-assassin": { hp: 376, damage: 76, accuracy: 100, agility: 76, speed: 72, defense: 71 },
  "dwarf-berserker": { hp: 508, damage: 99, defense: 103, speed: 50 },
};

export function withBalanceV2(templateV1: WarriorTemplate): WarriorTemplate {
  return { ...templateV1, stats: { ...templateV1.stats, ...v2[templateV1.id] } };
}
