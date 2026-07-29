// Colorblind-validated categorical palette (fixed hue order — never cycle/reassign).
// See dataviz skill: worst adjacent CVD ΔE 9.1 light / 8.4 dark (OKLab, target ≥8).
export const CATEGORICAL_LIGHT = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#4a3aa7', '#e34948'];
export const CATEGORICAL_DARK = ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#008300', '#9085e9', '#e66767'];

export const SEQUENTIAL_LIGHT = '#2a78d6';
export const SEQUENTIAL_DARK = '#3987e5';

export function getChartTheme(isDark) {
  return {
    categorical: isDark ? CATEGORICAL_DARK : CATEGORICAL_LIGHT,
    sequential: isDark ? SEQUENTIAL_DARK : SEQUENTIAL_LIGHT,
    gridColor: isDark ? '#2c2c2a' : '#e1e0d9',
    axisColor: isDark ? '#383835' : '#c3c2b7',
    textColor: isDark ? '#c3c2b7' : '#52514e',
    surface: isDark ? '#1a1a19' : '#fcfcfb',
  };
}
