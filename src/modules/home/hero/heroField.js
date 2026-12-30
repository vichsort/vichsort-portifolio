import { createFloorLayer } from '@/shared/ascii/layers/floorLayer';
import {
  createCometsLayer,
  createStarsLayer,
  createWanderersLayer,
} from '@/shared/ascii/layers/satellitesLayer';

/**
 * Layers of the hero background, back to front.
 * The floor comes first to reserve its area before the satellites take cells.
 */
export function createHeroLayers() {
  return [
    createFloorLayer(),
    createStarsLayer(),
    createWanderersLayer(),
    createCometsLayer(),
  ];
}
