// Una idea simple por guerrero. `idea` es para nosotros; `cambio` es lo que lee el modelo.
// Regla aprendida: pocos objetos, un cambio por vez, nada de palabras modernas.
export const RASGOS: Record<string, string> = {
  Dwarf: 'Keep his face, his red hair and beard, his scars, the rune scar on his shoulder and his dwarf proportions: very short, broad shoulders, big head, short legs.',
  Goblin: 'Keep his face, his long torn ears, his big nose and his short skinny yellow-green body.',
  Human: 'Keep his face, his messy brown hair and his short beard.',
  Orc: 'Keep his face, his tusks, his black tied hair and his huge olive-green body with long arms.',
  Elf: 'Keep his face, his very long thin ears, his long pale blond hair and his very tall, slender, pale body.',
}
export const ESTILO = 'Keep the exact same painted rendering, muted earthy colours, fine ink hatching and soft shading of the reference image. Medieval fantasy. One single character, full body, plain grey background, no text.'

export const FICHAS: Record<string, { idea: string; cambio: string }> = {
  // Nivel 1 rehecho: parte de elegidos/dwarf-slave-original.png
  'dwarf-slave': { idea: 'Muerto de hambre, con la bola a cuestas.', cambio: 'He now carries the iron ball on his upper back, behind his head, bent under its weight, with both arms raised and both hands holding the ball. He has only two arms. His chest and belly are uncovered. He is a starving slave, very thin and bony: ribs showing clearly under the skin, flat sunken belly without muscles, skinny arms, hollow cheeks. Keep the iron shackles, the torn trousers and the bare feet.' },
  'dwarf-drunkard': { idea: 'Usa la bola de asiento y toma.', cambio: 'Change only the pose. Keep the iron shackles, the torn trousers and the bare feet. He now sits on top of the iron ball, which rests on the ground, and lifts a wooden tankard, laughing.' },
  'dwarf-miner': { idea: 'Pico al hombro, arrastra la bola.', cambio: 'He now walks forward with a heavy iron pickaxe on one shoulder, dragging the iron ball behind him by its chain. He wears a dusty leather apron and simple leather boots.' },
  'dwarf-fighter': { idea: 'La bola encadenada pasa a ser su arma.', cambio: 'He now fights, holding the chain in both hands with the iron ball hanging from it like a flail. He wears a thick leather vest with iron studs and leather boots.' },
  'dwarf-defender': { idea: 'Partió la bola: media bola es el escudo.', cambio: 'He now stands firm behind a big round rusty iron shield shaped like half of the iron ball, and holds a short axe. He wears a chain mail shirt and a simple iron helmet.' },
  'rune-dwarf': { idea: 'Las runas del hombro se encienden.', cambio: 'He now holds a heavy war hammer in both hands. Orange glowing runes shine on the hammer and on his bare shoulder. He wears dark iron armour on his chest and legs.' },
  'dwarf-lord': { idea: 'Rey, con el pie sobre la vieja bola.', cambio: 'He now stands proud with one foot on top of the rusty iron ball, wearing a golden crown, golden armour and a heavy fur cloak. His beard is braided. One hand rests on a war hammer.' },
  'dwarf-berserker': { idea: 'Revolea la bola en llamas de furia.', cambio: 'He now screams with rage, bare chested, swinging the iron ball on its chain high above his head with both arms. Glowing orange runes cover his body. Wild loose beard and hair.' },

  'swamp-goblin': { idea: 'Lanza de caña y algas encima.', cambio: 'Remove the sack. He now crouches very low like a frog with knees wide apart, holding a crooked wooden spear in both hands, with wet swamp weeds hanging from his shoulders.' },
  'tunnel-goblin': { idea: 'Una vela pegada en la pelada para ver.', cambio: 'Remove the weeds and the spear. A lit wax candle stands on top of his bald head, melted wax running down. He crawls forward and holds a small rusty pickaxe.' },
  'cave-goblin': { idea: 'Cráneo de bestia y garrote de hueso.', cambio: 'Remove the candle and the pickaxe. He now wears the skull of a beast as a helmet, a grey fur on his shoulders, and raises a big bone club with one hand, ready to jump.' },
  'dark-goblin': { idea: 'Encapuchado, dos cuchillos.', cambio: 'Remove the skull and the club. He now wears a black ragged hood and dark leather armour, and sneaks forward with a curved dagger in each hand.' },
  'rune-goblin': { idea: 'Runas pintadas y bastón robado.', cambio: 'Remove the daggers. He now holds a crooked wooden staff with a green glowing stone on top. Green glowing runes are painted on his bare arms and chest.' },
  'black-goblin': { idea: 'Armadura negra hecha de sobras.', cambio: 'Remove the staff and the glow. His skin is now dark charcoal green. He wears black iron armour made of mismatched plates too big for him, and holds a big jagged cleaver.' },
  'goblin-lord': { idea: 'Trono de basura y corona de cucharas.', cambio: 'He now sits like a king on top of a huge patched sack full of junk, wearing a crown made of silver spoons and a long dirty purple cloak, holding one silver spoon like a sceptre.' },

  'human-peasant': { idea: 'Horquilla y sombrero de paja.', cambio: 'Remove the bread. He now stands straighter, holding a wooden pitchfork in both hands and wearing a wide straw hat, a simple brown tunic and worn leather shoes.' },
  'human-thug': { idea: 'Garrote con clavos y mala cara.', cambio: 'Remove the hat and the pitchfork. He now rests a wooden club with iron nails on his shoulder, with a cruel grin. He wears a dirty leather vest over his tunic.' },
  'human-fighter': { idea: 'Primera espada y escudo de madera.', cambio: 'Remove the club. He now holds a short iron sword and a round wooden shield, in a guarded fighting stance. He wears a padded cloth armour and leather boots.' },
  'man-at-arms': { idea: 'Cota de malla y alabarda.', cambio: 'Remove the sword and the shield. He now stands guard holding a tall halberd upright. He wears a long chain mail shirt and a simple wide-brimmed iron helmet.' },
  'human-knight': { idea: 'Armadura completa, espada clavada.', cambio: 'Remove the halberd and the helmet. He now wears full steel plate armour, bare head, and rests both hands on a long sword with its point on the ground.' },
  'human-noble': { idea: 'Capa roja de piel, ya no pasa hambre.', cambio: 'He now wears a rich red cloak with fur over fine dark medieval clothes and a gold chain. His hair and beard are clean and combed. He holds a slender sword in one hand, looking down with contempt.' },
  'human-assassin': { idea: 'Lo dejó todo: capucha y dos dagas.', cambio: 'Remove the red cloak, the gold and the sword. He now crouches in a dark hooded cloak and black leather armour, holding a long dagger in each hand. His face is half in shadow.' },

  'swamp-orc': { idea: 'Piel de cocodrilo sobre los hombros.', cambio: 'He now carries the broken wooden beam upright in one hand like a staff. The thick skin of a crocodile covers his shoulders and he has dried mud on his legs.' },
  'orc-bruiser': { idea: 'El yugo ya es un garrote.', cambio: 'Remove the crocodile skin. He now swings the broken wooden beam with both hands like a giant club, roaring. He wears leather straps across his chest.' },
  'orc-thug': { idea: 'Maza de hierro y hombrera.', cambio: 'Remove the wooden beam. He now holds a heavy spiked iron mace in one hand and closes the other fist. He wears one big leather shoulder guard and a wide leather belt.' },
  'orc-fighter': { idea: 'Hacha a dos manos.', cambio: 'Remove the mace. He now holds a big two-handed iron axe across his body. He wears thick leather armour and fur boots.' },
  'orc-warrior': { idea: 'Placas de hierro y paso al frente.', cambio: 'He now steps forward with the axe raised in one hand. He wears rough iron plates on his chest and shoulders and a small iron helmet with his tusks visible.' },
  'black-orc': { idea: 'Piel oscura, armadura negra, martillo.', cambio: 'Remove the axe. His skin is now very dark grey green. He wears heavy black iron armour and holds a huge black war hammer in both hands.' },
  'orc-warlord': { idea: 'El yugo vuelve, ahora como estandarte.', cambio: 'He now carries on his back an old wooden beam with torn red war banners hanging from it. He wears heavy black armour, a horned helmet and a fur cloak, and holds a giant axe.' },

  'minor-elf': { idea: 'Libre por fin, con trapos en los pies.', cambio: 'Remove the iron shackles and the chain: both wrists are bare. He stands still, facing the viewer, both feet planted on the ground, head slightly lowered, with a cold stare. One hand holds a short sharpened bone like a dagger, close to his chest. The other arm hangs relaxed at his side. He wears the same ragged tunic with the rope belt, long worn brown trousers, and strips of cloth wrapped around his feet.' },
  'wood-elf': { idea: 'Capa verde y arco de madera.', cambio: 'Remove the knife. He now kneels on one knee holding a simple wooden longbow. He wears a moss green hooded cloak, hood down, and brown leather boots.' },
  'elf-scout': { idea: 'Avanza agachado sin hacer ruido.', cambio: 'He now walks forward with a light careful step, bow in one hand and an arrow in the other. He wears light brown leather armour and a short green cloak.' },
  'elf-warrior': { idea: 'Espada larga y curva, guardia baja.', cambio: 'Remove the bow, the arrow and the cloak. He now holds a long curved sword low in one hand, standing calm. He wears green leather armour with small metal scales.' },
  'rune-elf': { idea: 'Runas celestes en espada y brazos.', cambio: 'He now raises the curved sword in front of his face with both hands. Pale blue glowing runes shine on the blade and on his bare arms.' },
  'elf-ranger': { idea: 'Arco enorme tensado.', cambio: 'Remove the sword and the glow. He now draws a very big ornate longbow with an arrow, aiming to the side. He wears dark green leather armour and a long dark cloak.' },
  'elf-lord': { idea: 'Corona de plata; el grillete, de pulsera.', cambio: 'Remove the bow. He now stands calm and upright holding a tall silver spear. He wears elegant silver armour, a long white cloak and a thin silver crown, with an old open iron shackle around one wrist.' },
}
