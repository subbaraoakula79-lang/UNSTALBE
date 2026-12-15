import React from 'react';

export const PALETTE = {
  // Option C — Neo-Retro Arcade Console Menu & HUD Palette (Zero Purple)
  consoleDarkest: '#0B0D11',
  consoleCanvas: '#11141B',
  consolePanel: '#141821',
  consoleSurface: '#1C222E',
  consoleBtn: '#1D2330',
  consoleHover: '#283042',
  hairline: '#2D3546',
  hairlineLight: '#465168',
  hazardYellow: '#F5C724',
  hazardYellowHover: '#FDE047',
  ivory: '#F7F5EE',
  slateSand: '#A8B3C5',
  crimson: '#E63946',
  crimsonDark: '#9B1C26',
  emerald: '#22C55E',

  // Sun-Baked Sandstone Gameplay Chamber (warm contrast vs dark console menus)
  amberGrid: '#E0AC4D',
  amberLight: '#E5B558',
  amberDark: '#D4993B',
  espresso: '#0B0D11',
  espressoPanel: '#141821',
  espressoSoft: '#2D3546',
  cream: '#F7F5EE',
  creamMuted: '#A8B3C5',
} as const;

export interface WorldBlueprintTheme {
  bgBase: string;
  bgCanvasTop: string;
  bgCanvasBottom: string;
  gridLine: string;
  crosshair: string;
}

const WORLD_BLUEPRINT_THEMES: Record<number, WorldBlueprintTheme> = {
  1: {
    bgBase: '#DFAA4B',
    bgCanvasTop: '#E5B558',
    bgCanvasBottom: '#D4993B',
    gridLine: 'rgba(17, 20, 27, 0.065)',
    crosshair: 'rgba(17, 20, 27, 0.08)',
  },
  2: {
    bgBase: '#DCA649',
    bgCanvasTop: '#E2B155',
    bgCanvasBottom: '#CF9438',
    gridLine: 'rgba(17, 20, 27, 0.065)',
    crosshair: 'rgba(17, 20, 27, 0.08)',
  },
  3: {
    bgBase: '#D9A248',
    bgCanvasTop: '#DFAD52',
    bgCanvasBottom: '#CA8E35',
    gridLine: 'rgba(17, 20, 27, 0.065)',
    crosshair: 'rgba(17, 20, 27, 0.08)',
  },
  4: {
    bgBase: '#E2AE4E',
    bgCanvasTop: '#E8B95C',
    bgCanvasBottom: '#D79C3C',
    gridLine: 'rgba(17, 20, 27, 0.065)',
    crosshair: 'rgba(17, 20, 27, 0.08)',
  },
};

export function getWorldBlueprintTheme(worldNumber: number): WorldBlueprintTheme {
  return WORLD_BLUEPRINT_THEMES[worldNumber] ?? WORLD_BLUEPRINT_THEMES[1];
}

export function getAmberBlueprintStyle(worldNumber = 1): React.CSSProperties {
  const theme = getWorldBlueprintTheme(worldNumber);
  return {
    backgroundColor: theme.bgBase,
    backgroundImage: [
      `linear-gradient(to right, ${theme.gridLine} 1px, transparent 1px)`,
      `linear-gradient(to bottom, ${theme.gridLine} 1px, transparent 1px)`,
      `linear-gradient(180deg, ${theme.bgCanvasTop} 0%, ${theme.bgCanvasBottom} 100%)`,
    ].join(', '),
    backgroundSize: '36px 36px, 36px 36px, 100% 100%',
  };
}

export const LEVEL_DEVIL_MENU_STYLE: React.CSSProperties = {
  backgroundColor: '#11141B',
  backgroundImage:
    'radial-gradient(circle at 66% 44%, rgba(245, 199, 36, 0.09), transparent 54%), linear-gradient(180deg, #151A24 0%, #0E1117 100%)',
};

/**
 * Option C — Neo-Retro Arcade Console Blueprint Backdrop:
 * Deep matte obsidian-slate canvas with subtle gold architectural blueprint grid
 * and warm radial spotlight behind the stage monitor.
 */
export const GOLDEN_BLUEPRINT_STYLE: React.CSSProperties = {
  backgroundColor: '#11141B',
  backgroundImage: [
    'linear-gradient(to right, rgba(245, 199, 36, 0.055) 1px, transparent 1px)',
    'linear-gradient(to bottom, rgba(245, 199, 36, 0.055) 1px, transparent 1px)',
    'radial-gradient(circle at 68% 46%, rgba(245, 199, 36, 0.085), transparent 52%)',
    'linear-gradient(180deg, #161B26 0%, #0E1118 100%)',
  ].join(', '),
  backgroundSize: '32px 32px, 32px 32px, 100% 100%, 100% 100%',
  backgroundPosition: 'center center, center center, 0 0, 0 0',
};

export const DARK_BLUEPRINT_STYLE: React.CSSProperties = {
  backgroundColor: '#0B0D11',
  backgroundImage:
    'radial-gradient(circle at 68% 40%, rgba(245, 199, 36, 0.08), transparent 55%), linear-gradient(180deg, #141821 0%, #0B0D11 100%)',
};

export const HAZARD_STRIPE_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(-45deg, #F5C724 0px, #F5C724 7px, #0B0D11 7px, #0B0D11 14px)',
};
