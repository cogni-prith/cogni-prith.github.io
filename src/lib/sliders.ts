/**
 * Slider positions run from 0 to 100 and map onto each parameter quadratically,
 * so the small values where most of the interesting behaviour happens get most
 * of the track, and the extremes are still reachable.
 */
export const SLIDERS = { blur: 0.1, noise: 4, jitter: 0.3, shared: 1 } as const;

export const fromSlider = (position: number, max: number) => max * (position / 100) ** 2;
export const toSlider = (value: number, max: number) => Math.round(100 * Math.sqrt(value / max));
