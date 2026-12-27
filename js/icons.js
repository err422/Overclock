// Bespoke Retro-CRT Phosphor Vector SVG Icon Library — zero emojis.

const SVG_PATHS = {
  // UI & HUD
  chip: '<polygon points="12,2 21,7 21,17 12,22 3,17 3,7"/><polygon points="12,7 16,9.5 16,14.5 12,17 8,14.5 8,9.5"/>',
  boss_core: '<polygon points="12,2 22,12 12,22 2,12"/><polygon points="12,6 18,12 12,18 6,12"/><circle cx="12" cy="12" r="2"/>',
  prestige: '<polygon points="12,1 15,8 22,9 17,14 18.5,21 12,17.5 5.5,21 7,14 2,9 9,8"/>',
  tree: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="4" r="2"/><circle cx="20" cy="12" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="4" cy="12" r="2"/><line x1="12" y1="6" x2="12" y2="9"/><line x1="15" y1="12" x2="18" y2="12"/><line x1="12" y1="15" x2="12" y2="18"/><line x1="6" y1="12" x2="9" y2="12"/>',
  reroll: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21,3 21,9 15,9"/>',
  shield: '<path d="M12 2L4 5.5V12c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V5.5L12 2z"/>',
  armory: '<path d="M12 2L4 5.5V11.5C4 16.8 7.4 20.6 12 22C16.6 20.6 20 16.8 20 11.5V5.5L12 2Z"/><path d="M9 11h6M12 8v6"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  sound_on: '<polygon points="11,5 6,9 2,9 2,15 6,15 11,19"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
  sound_off: '<polygon points="11,5 6,9 2,9 2,15 6,15 11,19"/><line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/>',
  pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  alert: '<polygon points="12,2 22,20 2,20"/><line x1="12" y1="9" x2="12" y2="14"/><circle cx="12" cy="17" r="0.8"/>',

  // Starter & Equipped Weapons
  pulse: '<path d="M3 12h14"/><path d="M7 8h8v8H7z"/><path d="M17 10l4 2-4 2"/><line x1="3" y1="9" x2="3" y2="15"/>',
  shotgun: '<path d="M3 12h9"/><path d="M12 12l8-5M12 12h9M12 12l8 5"/><rect x="5" y="9" width="7" height="6"/>',
  rail: '<line x1="2" y1="12" x2="22" y2="12"/><polygon points="22,12 17,9 17,15"/><path d="M5 7l4 5-4 5M10 8l3 4-3 4"/>',
  smg: '<rect x="3" y="8" width="11" height="8"/><line x1="14" y1="10" x2="21" y2="10"/><line x1="14" y1="14" x2="21" y2="14"/><line x1="7" y1="16" x2="6" y2="21"/>',
  boomerang: '<path d="M4 19C4 10 10 4 19 4C16 9 14 14 14 19C10 17 7 17 4 19Z"/>',
  beam: '<line x1="2" y1="12" x2="22" y2="12" stroke-width="3"/><line x1="2" y1="7" x2="18" y2="7"/><line x1="2" y1="17" x2="18" y2="17"/><polygon points="22,12 17,8 17,16"/>',
  tesla: '<polygon points="13,2 4,13 11,13 9,22 20,10 13,10"/>',
  missiles: '<polygon points="20,4 13,7 17,11"/><line x1="15" y1="9" x2="5" y2="19"/><polyline points="4,15 5,19 9,20"/>',
  sk_area: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="3" x2="12" y2="8"/>',
  sk_luck: '<polygon points="12,2 15,9 22,12 15,15 12,22 9,15 2,12 9,9"/><circle cx="12" cy="12" r="2.5"/>',
  slot_add: '<rect x="3" y="3" width="18" height="18"/><line x1="12" y1="7" x2="12" y2="17"/><line x1="7" y1="12" x2="17" y2="12"/>',
  banish: '<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>',

  // Mods
  split_barrel: '<path d="M4 12h6l8-6M10 12h10M10 12l8 6"/><polyline points="15,5 18,6 17,9"/><polyline points="17,15 18,18 15,19"/>',
  ricochet: '<polyline points="3,18 10,6 15,16 21,6"/><polyline points="17,6 21,6 21,10"/>',
  chain_lightning: '<polygon points="13,2 4,13 11,13 9,22 20,10 13,10"/>',
  homing: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>',
  piercer: '<line x1="2" y1="12" x2="21" y2="12"/><polygon points="22,12 16,8 16,16"/><line x1="9" y1="5" x2="9" y2="19" stroke-dasharray="2 2"/><line x1="14" y1="5" x2="14" y2="19" stroke-dasharray="2 2"/>',
  cluster: '<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="5" y1="5" x2="8" y2="8"/><line x1="16" y1="16" x2="19" y2="19"/><line x1="19" y1="5" x2="16" y2="8"/><line x1="8" y1="16" x2="5" y2="19"/>',
  singularity: '<circle cx="12" cy="12" r="3"/><path d="M12 3a9 9 0 0 1 9 9"/><path d="M21 12a9 9 0 0 1-9 9"/><path d="M12 21a9 9 0 0 1-9-9"/><path d="M6 12a6 6 0 0 1 6-6"/>',
  rapid_overclock: '<polyline points="4,17 10,12 4,7"/><polyline points="11,17 17,12 11,7"/><line x1="19" y1="7" x2="19" y2="17"/>',
  heavy_caliber: '<polygon points="12,3 20,8 20,16 12,21 4,16 4,8"/><rect x="9" y="9" width="6" height="6"/>',
  crit_overdrive: '<polygon points="12,2 15,9 22,12 15,15 12,22 9,15 2,12 9,9"/>',
  cryo_rounds: '<line x1="12" y1="2" x2="12" y2="22"/><line x1="3.3" y1="7" x2="20.7" y2="17"/><line x1="20.7" y1="7" x2="3.3" y2="17"/><polygon points="12,7 16,9.5 16,14.5 12,17 8,14.5 8,9.5"/>',
  vampire: '<path d="M12 3C8 8.5 5 11.5 5 15a7 7 0 0 0 14 0c0-3.5-3-6.5-7-12z"/><line x1="12" y1="12" x2="12" y2="18"/><line x1="9" y1="15" x2="15" y2="15"/>',
  nova_dash: '<circle cx="12" cy="12" r="5"/><path d="M2 12h3M19 12h3M12 2v3M12 19v3"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>',
  orbitals: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-30 12 12)"/><circle cx="19" cy="8" r="2"/><circle cx="5" cy="16" r="2"/>',
  burst_core: '<rect x="3" y="5" width="18" height="3"/><rect x="3" y="10.5" width="18" height="3"/><rect x="3" y="16" width="18" height="3"/>',

  // Evolutions
  evo_stormbreaker: '<polygon points="13,2 4,12 11,12 8,22 20,10 13,10"/><circle cx="12" cy="12" r="9" stroke-dasharray="2 3"/>',
  evo_pinball: '<polygon points="12,2 22,12 12,22 2,12"/><polyline points="6,12 12,6 18,12 12,18 6,12"/>',
  evo_horizon: '<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="9"/><line x1="2" y1="12" x2="22" y2="12"/>',
  evo_cryohive: '<polygon points="12,2 21,7 21,17 12,22 3,17 3,7"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="21" y1="17" x2="15" y2="13.5"/><line x1="3" y1="17" x2="9" y2="13.5"/>',
  evo_phantom: '<polygon points="12,2 21,12 12,22 3,12"/><polygon points="12,6 17,12 12,18 7,12"/>',
  evo_bloodrail: '<line x1="2" y1="12" x2="22" y2="12"/><polygon points="12,4 16,12 12,20 8,12"/><circle cx="12" cy="12" r="2"/>',

  // Armory Upgrades
  hull: '<path d="M12 2L4 5.5V12c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V5.5L12 2z"/><polygon points="12,7 16,10 14.5,15 9.5,15 8,10"/>',
  core: '<polygon points="12,2 21,12 12,22 3,12"/><circle cx="12" cy="12" r="3.5"/>',
  thrusters: '<polygon points="12,3 18,15 12,12 6,15"/><line x1="9" y1="17" x2="9" y2="21"/><line x1="12" y1="16" x2="12" y2="22"/><line x1="15" y1="17" x2="15" y2="21"/>',
  magnet: '<path d="M6 4v8a6 6 0 0 0 12 0V4"/><line x1="4" y1="4" x2="8" y2="4"/><line x1="16" y1="4" x2="20" y2="4"/>',
  xp_boost: '<polyline points="4,16 10,10 14,14 20,6"/><polyline points="15,6 20,6 20,11"/>',
  greed: '<polygon points="12,2 20,7 20,17 12,22 4,17 4,7"/><path d="M12 7v10M9 10h6M9 14h6"/>',
};

export function iconSvg(id, size = 20, cls = '') {
  const path = SVG_PATHS[id] || SVG_PATHS.core;
  return `<svg class="vec-icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${path}</svg>`;
}
