import type { PriceTier, CustomPriceKey } from './types'

export const Config = {
  A4_WIDTH_MIN: 205,
  A4_WIDTH_MAX: 215,
  A4_HEIGHT_MIN: 292,
  A4_HEIGHT_MAX: 305,
  A3_WIDTH_MIN: 292,
  A3_WIDTH_MAX: 305,
  A3_HEIGHT_MIN: 415,
  A3_HEIGHT_MAX: 430,
  A2_WIDTH_MIN: 415,
  A2_WIDTH_MAX: 425,
  A2_HEIGHT_MIN: 589,
  A2_HEIGHT_MAX: 599,
  A1_WIDTH_MIN: 589,
  A1_WIDTH_MAX: 599,
  A1_HEIGHT_MIN: 836,
  A1_HEIGHT_MAX: 846,
  A0_WIDTH_MIN: 836,
  A0_WIDTH_MAX: 846,
  A0_HEIGHT_MIN: 1184,
  A0_HEIGHT_MAX: 1194,
  POINTS_TO_MM: 2.835,
  ROLL_WIDTHS: [914, 841, 594, 420, 297] as number[],
  ERROR_MARGIN: 5,
  MM_SQUARED_TO_M_SQUARED: 1_000_000,

  A4_COLOR_PRICES: [
    [1, 10, 2.0],
    [11, 20, 1.8],
    [21, 50, 1.6],
    [51, 100, 1.4],
    [101, 400, 1.3],
    [401, 1000, 1.1],
    [1001, Infinity, 1.0],
  ] as PriceTier[],

  A3_COLOR_PRICES: [
    [1, 10, 4.0],
    [11, 20, 3.6],
    [21, 50, 3.2],
    [51, 100, 2.8],
    [101, 400, 2.6],
    [401, 1000, 2.2],
    [1001, Infinity, 2.0],
  ] as PriceTier[],

  A4_GRAYSCALE_PRICES: [
    [1, 10, 1.0],
    [11, 30, 0.5],
    [31, 50, 0.4],
    [51, Infinity, 0.35],
  ] as PriceTier[],

  A3_GRAYSCALE_PRICES: [
    [1, 10, 2.0],
    [11, 30, 1.0],
    [31, 50, 0.8],
    [51, Infinity, 0.7],
  ] as PriceTier[],

  CUSTOM_PRICES: {
    Lines: 34,
    Mixt: 40,
    'Full Color': 60,
    Scan: 14,
  } satisfies Record<CustomPriceKey, number>,
} as const
