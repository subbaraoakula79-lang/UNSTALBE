import React from 'react';

export const PALETTE = {
  // Level Devil Flat-Tactile Pixel-Art Palette (1:1 Parity with Godot UITheme.gd — Zero Purple)
  parchment: '#E6DEC8',
  parchmentSoft: '#DCD3BC',
  deepInk: '#16141A',
  darkCharcoal: '#232029',
  charcoalSurface: '#2C2733',
  crimson: '#DF4A3E',
  crimsonHover: '#EC5B4F',
  crimsonDark: '#A82F25',
  amber: '#F4B829',
  amberHover: '#F9C94E',
  cream: '#FBF8F0',
  creamHover: '#FFFFFF',
  stone: '#B4AC96',
  stoneDark: '#8F8773',
  emerald: '#22C55E',

  // Legacy aliases mapped cleanly to Level Devil tokens
  consoleDarkest: '#16141A',
  consoleCanvas: '#E6DEC8',
  consolePanel: '#232029',
  consoleSurface: '#2C2733',
  consoleBtn: '#FBF8F0',
  consoleHover: '#FFFFFF',
  hairline: '#3A3442',
  hairlineLight: '#524B5C',
  hazardYellow: '#F4B829',
  hazardYellowHover: '#F9C94E',
  ivory: '#FBF8F0',
  slateSand: '#B4AC96',
  amberGrid: '#E6DEC8',
  amberLight: '#EBE4D0',
  amberDark: '#DFD6BE',
  espresso: '#16141A',
  espressoPanel: '#232029',
  espressoSoft: '#3A3442',
  creamMuted: '#B4AC96',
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
    bgBase: '#E6DEC8',
    bgCanvasTop: '#EAE3CE',
    bgCanvasBottom: '#E0D7BF',
    gridLine: 'rgba(22, 20, 26, 0.065)',
    crosshair: 'rgba(22, 20, 26, 0.09)',
  },
  2: {
    bgBase: '#E4DBC3',
    bgCanvasTop: '#E8E0C9',
    bgCanvasBottom: '#DDD4BB',
    gridLine: 'rgba(22, 20, 26, 0.065)',
    crosshair: 'rgba(22, 20, 26, 0.09)',
  },
  3: {
    bgBase: '#E2D8BF',
    bgCanvasTop: '#E6DEC6',
    bgCanvasBottom: '#DAD0B6',
    gridLine: 'rgba(22, 20, 26, 0.065)',
    crosshair: 'rgba(22, 20, 26, 0.09)',
  },
  4: {
    bgBase: '#E6DEC8',
    bgCanvasTop: '#ECE5D2',
    bgCanvasBottom: '#DFD6BE',
    gridLine: 'rgba(22, 20, 26, 0.065)',
    crosshair: 'rgba(22, 20, 26, 0.09)',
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
    backgroundSize: '32px 32px, 32px 32px, 100% 100%',
  };
}

export const LEVEL_DEVIL_MENU_STYLE: React.CSSProperties = {
  backgroundColor: '#E6DEC8',
  backgroundImage: [
    'linear-gradient(to right, rgba(22, 20, 26, 0.055) 1px, transparent 1px)',
    'linear-gradient(to bottom, rgba(22, 20, 26, 0.055) 1px, transparent 1px)',
    'linear-gradient(180deg, #EBE4D0 0%, #E1D8C0 100%)',
  ].join(', '),
  backgroundSize: '32px 32px, 32px 32px, 100% 100%',
};

/**
 * Level Devil Flat-Tactile Warm Parchment Backdrop:
 * Crisp warm architectural parchment with subtle ink drafting grid.
 */
export const GOLDEN_BLUEPRINT_STYLE: React.CSSProperties = {
  backgroundColor: '#E6DEC8',
  backgroundImage: [
    'linear-gradient(to right, rgba(22, 20, 26, 0.06) 1px, transparent 1px)',
    'linear-gradient(to bottom, rgba(22, 20, 26, 0.06) 1px, transparent 1px)',
    'linear-gradient(180deg, #EBE4D0 0%, #DFD6BE 100%)',
  ].join(', '),
  backgroundSize: '32px 32px, 32px 32px, 100% 100%',
  backgroundPosition: 'center center, center center, 0 0',
};

export const DARK_BLUEPRINT_STYLE: React.CSSProperties = {
  backgroundColor: '#16141A',
  backgroundImage:
    'linear-gradient(180deg, #232029 0%, #16141A 100%)',
};

export const HAZARD_STRIPE_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(-45deg, #F4B829 0px, #F4B829 7px, #16141A 7px, #16141A 14px)',
};
