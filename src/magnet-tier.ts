// Preserve the established upgrade prices, grip limits and reach.
// Higher tiers acquire several existing eligible pieces in one pulse.
export const magnetTiers=[
 {capacity:0,range:0,mass:0,pulse:0},
 {capacity:1,range:3.5,mass:1.2,pulse:1},
 {capacity:4,range:4.35,mass:3,pulse:2},
 {capacity:7,range:5.2,mass:8,pulse:3}
] as const;
