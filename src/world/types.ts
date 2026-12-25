export type LumiAnimationState = 'idle' | 'walk' | 'run' | 'jump' | 'wave' | 'celebrate';

export interface VirtualInput {
  moveX: number;
  moveY: number;
  run: boolean;
  jumpRequested: boolean;
}
