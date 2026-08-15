export const FLOORS = [
  { id: 'oak',      name: 'Oak Planks',        pricePerSqFt: 6.50, base: '#b08a5e', line: '#8a6a45', pattern: 'plank', tileFt: 2 },
  { id: 'walnut',   name: 'Walnut Planks',     pricePerSqFt: 8.75, base: '#6b4a33', line: '#4e3524', pattern: 'plank', tileFt: 2 },
  { id: 'tile',     name: 'Ceramic Tile',      pricePerSqFt: 4.25, base: '#cfd6d3', line: '#aeb8b4', pattern: 'tile',  tileFt: 2 },
  { id: 'marble',   name: 'Marble Tile',       pricePerSqFt: 11.0, base: '#e8e6e1', line: '#c9c5bd', pattern: 'tile',  tileFt: 2 },
  { id: 'concrete', name: 'Polished Concrete', pricePerSqFt: 3.50, base: '#a9aca9', line: '#979a97', pattern: 'none',  tileFt: 6 },
  { id: 'carpet',   name: 'Berber Carpet',     pricePerSqFt: 2.75, base: '#b7ab98', line: '#a89c88', pattern: 'none',  tileFt: 6 },
];

export const PAINTS = [
  { id: 'swiss', name: 'Swiss Coffee', pricePerSqFt: 0.45, color: '#efe9dc' },
  { id: 'white', name: 'Gallery White',pricePerSqFt: 0.40, color: '#f4f4f0' },
  { id: 'sage',  name: 'Sage',         pricePerSqFt: 0.45, color: '#a9b49e' },
  { id: 'slate', name: 'Slate Blue',   pricePerSqFt: 0.45, color: '#7d8fa3' },
  { id: 'clay',  name: 'Warm Clay',    pricePerSqFt: 0.45, color: '#c08265' },
  { id: 'char',  name: 'Charcoal',     pricePerSqFt: 0.50, color: '#4a4d50' },
];

export const floorById = id => FLOORS.find(m => m.id === id);
export const paintById = id => PAINTS.find(m => m.id === id);
export const FABRICS = [
  { hex: '#77896b', name: 'Sage' },
  { hex: '#c97b5a', name: 'Terracotta' },
  { hex: '#d9a441', name: 'Honey' },
  { hex: '#8a6f5c', name: 'Walnut' },
  { hex: '#7d8fa3', name: 'Dusty Blue' },
  { hex: '#c2a3a0', name: 'Blush Clay' },
  { hex: '#4a4d50', name: 'Charcoal' },
  { hex: '#e6ddcb', name: 'Oat Cream' },
];

export const LIGHTING_PRESETS = {
  daylight: {
    ambientIntensity: 0.75,
    fillIntensity: 0.45,
    sunIntensity: 2.2,
    sunColor: '#fff3e0',
  },
  evening: {
    ambientIntensity: 0.55,
    fillIntensity: 0.35,
    sunIntensity: 1.5,
    sunColor: '#ffc98f',
  },
  night: {
    ambientIntensity: 0.3,
    fillIntensity: 0.2,
    sunIntensity: 0.8,
    sunColor: '#e0e0e0',
  },
  overcast: {
    ambientIntensity: 0.9,
    fillIntensity: 0.6,
    sunIntensity: 1.2,
    sunColor: '#d0d0d0',
  },
  drama: {
    ambientIntensity: 0.4,
    fillIntensity: 0.2,
    sunIntensity: 3.0,
    sunColor: '#ff8c42',
  },
};