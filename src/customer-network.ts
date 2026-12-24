// Shared coordinates for the main road and new southerly road loop.
// Geometry, map and automated traffic consume the same fixed axes.
export const FACTORY_EXIT={x:221,z:7.5,halfWidth:6} as const;
export const CUSTOMER_RING={west:950,east:1370,z:200,halfWidth:6} as const;

// Both automated route starts and their marked standing bays use these
// poses; the visual parking position must not drift from the real truck.
export const DRIVER_BERTH={x:279,z:34,yaw:-Math.PI/2} as const;
export const DRIVER_BERTH_2={x:330,z:34,yaw:-Math.PI/2} as const;
