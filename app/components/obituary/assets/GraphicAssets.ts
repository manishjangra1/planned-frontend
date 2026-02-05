export interface GraphicAsset {
    name: string;
    path: string;
    category: 'Religious' | 'Nature' | 'Symbols' | 'Decorative';
}

export const GRAPHIC_ASSETS: GraphicAsset[] = [
    { name: 'Jesus', path: '/img/jesus (1).png', category: 'Religious' },
    { name: 'Angels', path: '/img/Angels.png', category: 'Religious' },
    { name: 'Crosses', path: '/img/Crosses.png', category: 'Religious' },
    { name: 'Rosary Beads', path: '/img/Rosary_beads.png', category: 'Religious' },
    { name: 'Angel Wings', path: '/img/Angel _wings.png', category: 'Religious' },
    { name: 'Praying Hands', path: '/img/Praying_hands.png', category: 'Religious' },
    { name: 'Dove', path: '/img/bird.png', category: 'Nature' },
    { name: 'Leaf', path: '/img/leaf.png', category: 'Nature' },
    { name: 'Flower', path: '/img/flower-bg.png', category: 'Nature' },
    { name: 'Heart', path: '/img/heart.svg', category: 'Symbols' },
];
