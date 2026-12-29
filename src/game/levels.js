/**
 * Commission levels for G1744: Luthier Planisphere.
 * Each level defines concentric rings with star nodes and target resonator angles.
 */
export const LEVELS = [
  {
    id: 1,
    title: '1744 Cremona Violin',
    description: 'Align the outer spruce and inner brass rings with the f-hole resonators.',
    instrument: 'violin',
    toleranceDeg: 10,
    chord: [196.0, 293.66, 440.0, 659.25], // G3 D4 A4 E5
    rings: [
      { name: 'Spruce Outer', radiusFactor: 0.78, color: '#d4a853', initialDeg: 45, targetDeg: 0, nodesDeg: [0, 180] },
      { name: 'Ebony Inner', radiusFactor: 0.52, color: '#b58938', initialDeg: -70, targetDeg: 0, nodesDeg: [90, 270] },
    ],
    resonatorsDeg: [0, 90, 180, 270],
  },
  {
    id: 2,
    title: 'Baroque Lute',
    description: 'Three concentric rosettes must align with the celestial gut-string nodes.',
    instrument: 'lute',
    toleranceDeg: 9,
    chord: [196.0, 246.94, 293.66, 392.0],
    rings: [
      { name: 'Cedar Outer', radiusFactor: 0.82, color: '#d4a853', initialDeg: 110, targetDeg: 0, nodesDeg: [30, 210] },
      { name: 'Maple Mid', radiusFactor: 0.60, color: '#c4933f', initialDeg: -55, targetDeg: 0, nodesDeg: [120, 300] },
      { name: 'Ivory Core', radiusFactor: 0.38, color: '#e6c57a', initialDeg: 85, targetDeg: 0, nodesDeg: [0] },
    ],
    resonatorsDeg: [0, 30, 120, 210, 300],
  },
  {
    id: 3,
    title: 'Archtop Resonator',
    description: 'Interconnected brass rings couple together—synchronize all three to open the portal.',
    instrument: 'archtop',
    toleranceDeg: 8,
    couplingFactor: 0.25,
    chord: [220.0, 277.18, 329.63, 440.0],
    rings: [
      { name: 'Brass Outer', radiusFactor: 0.84, color: '#d4a853', initialDeg: -120, targetDeg: 0, nodesDeg: [45, 225] },
      { name: 'Walnut Mid', radiusFactor: 0.62, color: '#b58938', initialDeg: 95, targetDeg: 0, nodesDeg: [135, 315] },
      { name: 'Pearl Core', radiusFactor: 0.40, color: '#f0d799', initialDeg: -40, targetDeg: 0, nodesDeg: [90, 270] },
    ],
    resonatorsDeg: [45, 90, 135, 225, 270, 315],
  },
  {
    id: 4,
    title: 'Celestial Theorbo',
    description: 'Extended bass-course alignment with strong ring coupling and rapid tension barriers.',
    instrument: 'theorbo',
    toleranceDeg: 7,
    couplingFactor: 0.35,
    chord: [146.83, 220.0, 293.66, 369.99],
    rings: [
      { name: 'Bass Outer', radiusFactor: 0.85, color: '#d4a853', initialDeg: 140, targetDeg: 0, nodesDeg: [0, 120, 240] },
      { name: 'Cypress Mid', radiusFactor: 0.63, color: '#c4933f', initialDeg: -95, targetDeg: 0, nodesDeg: [60, 180, 300] },
      { name: 'Brass Core', radiusFactor: 0.41, color: '#e6c57a', initialDeg: 65, targetDeg: 0, nodesDeg: [30, 210] },
    ],
    resonatorsDeg: [0, 30, 60, 120, 180, 210, 240, 300],
  },
  {
    id: 5,
    title: 'Echo Chamber 1744',
    description: 'Rotating acoustic platforms, hidden constellations, and limited battery cells.',
    instrument: 'echo_chamber',
    toleranceDeg: 6,
    couplingFactor: 0.4,
    echoMode: true,
    initialBattery: 65,
    chord: [261.63, 329.63, 392.0, 523.25],
    rings: [
      { name: 'Zodiac Outer', radiusFactor: 0.88, color: '#d4a853', initialDeg: -135, targetDeg: 0, nodesDeg: [0, 90, 180, 270] },
      { name: 'Spruce Mid', radiusFactor: 0.69, color: '#c4933f', initialDeg: 80, targetDeg: 0, nodesDeg: [45, 225] },
      { name: 'Ebony Inner', radiusFactor: 0.50, color: '#b58938', initialDeg: -60, targetDeg: 0, nodesDeg: [135, 315] },
      { name: 'Star Core', radiusFactor: 0.31, color: '#ffd57e', initialDeg: 115, targetDeg: 0, nodesDeg: [180] },
    ],
    resonatorsDeg: [0, 45, 90, 135, 180, 225, 270, 315],
  },
  {
    id: 6,
    title: 'Grand Finale: 1744 Opus',
    description: 'Masterwork finale: synchronize all four coupled rigs through rapid tension barriers.',
    instrument: 'opus_finale',
    toleranceDeg: 5,
    couplingFactor: 0.45,
    echoMode: true,
    initialBattery: 60,
    chord: [220.0, 277.18, 329.63, 440.0, 554.37],
    rings: [
      { name: 'Celestial Outer', radiusFactor: 0.89, color: '#d4a853', initialDeg: 150, targetDeg: 0, nodesDeg: [0, 90, 180, 270] },
      { name: 'Harmonic Mid', radiusFactor: 0.70, color: '#c4933f', initialDeg: -110, targetDeg: 0, nodesDeg: [45, 135, 225, 315] },
      { name: 'Resonator Inner', radiusFactor: 0.51, color: '#b58938', initialDeg: 95, targetDeg: 0, nodesDeg: [60, 240] },
      { name: 'Opus Core', radiusFactor: 0.32, color: '#ffd57e', initialDeg: -75, targetDeg: 0, nodesDeg: [120, 300] },
    ],
    resonatorsDeg: [0, 45, 60, 90, 120, 135, 180, 225, 240, 270, 300, 315],
  },
];
