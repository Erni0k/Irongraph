import body from '../../assets/data/body.json';
import type { Muscle } from './exerciseCatalog';

type BodyMap = {
  width: number;
  height: number;
  /** Where each muscle is, on both views at once, as an SVG path. */
  muscles: Record<Muscle, string>;
  /** Everything that is not one of the muscles: head, hands, knees, shins and feet. */
  rest: string;
};

/** Outlines of a body, seen from the front on the left and from the back on the right. */
export const BODY_MAP: BodyMap = body;
