/**
 * Admission: the level-1 bricks of the foundations. Each takes raw values
 * from any caller and either admits them, as values only it can make, or
 * refuses them with a reason, in a stated order.
 */
export {
  admitCount,
  isCount,
  MAXIMUM_COUNT,
  type Count,
  type CountRefusal,
  type CountRefusalReason,
} from './count-and-position/count.js';
export {
  admitPosition,
  isPosition,
  type Position,
  type PositionRefusal,
  type PositionRefusalReason,
} from './count-and-position/position.js';
