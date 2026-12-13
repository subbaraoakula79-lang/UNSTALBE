import React from 'react';

export const PALETTE = {
  amberGrid: '#D49A42',
  amberLight: '#DEAA58',
  amberDark: '#BE8432',
  espresso: '#18120C',
  espressoPanel: '#241A11',
  espressoSoft: '#352619',
  hazardYellow: '#F5C724',
  hazardYellowHover: '#FDE047',
  cream: '#F7F3E8',
  creamMuted: '#D6C8B0',
  crimson: '#E63946',
  crimsonDark: '#9B1C26',
  emerald: '#22C55E',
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
    bgBase: '#D49A42',
    bgCanvasTop: '#D9A14A',
    bgCanvasBottom: '#C78B35',
    gridLine: 'rgba(24, 18, 12, 0.085)',
    crosshair: 'rgba(24, 18, 12, 0.24)',
  },
  2: {
    bgBase: '#CC8A47',
    bgCanvasTop: '#D3924F',
    bgCanvasBottom: '#B87433',
    gridLine: 'rgba(24, 18, 12, 0.09)',
    crosshair: 'rgba(24, 18, 12, 0.24)',
  },
  3: {
    bgBase: '#C59A5B',
    bgCanvasTop: '#CCA162',
    bgCanvasBottom: '#AF8345',
    gridLine: 'rgba(24, 18, 12, 0.09)',
    crosshair: 'rgba(24, 18, 12, 0.24)',
  },
  4: {
    bgBase: '#DAA542',
    bgCanvasTop: '#E0AC4B',
    bgCanvasBottom: '#BF872C',
    gridLine: 'rgba(24, 18, 12, 0.095)',
    crosshair: 'rgba(24, 18, 12, 0.25)',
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
      `radial-gradient(circle at 1px 1px, ${theme.crosshair} 1px, transparent 0)`,
      `linear-gradient(${theme.gridLine} 1px, transparent 1px)`,
      `linear-gradient(90deg, ${theme.gridLine} 1px, transparent 1px)`,
    ].join(', '),
    backgroundSize: '128px 128px, 32px 32px, 32px 32px',
  };
}

export const DARK_BLUEPRINT_STYLE: React.CSSProperties = {
  backgroundColor: '#18120C',
  backgroundImage: [
    'radial-gradient(circle at 1px 1px, rgba(245, 199, 36, 0.14) 1px, transparent 0)',
    'linear-gradient(rgba(247, 243, 232, 0.045) 1px, transparent 1px)',
    'linear-gradient(90deg, rgba(247, 243, 232, 0.045) 1px, transparent 1px)',
  ].join(', '),
  backgroundSize: '128px 128px, 32px 32px, 32px 32px',
};

export const HAZARD_STRIPE_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(-45deg, #F5C724 0px, #F5C724 7px, #18120C 7px, #18120C 14px)',
};
