import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';

/** Whip pan: fast directional slide with heavy horizontal motion blur. */
type Props = {direction?: 'left' | 'right' | 'up' | 'down'};

const WhipPan: React.FC<TransitionPresentationComponentProps<Props>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const dir = passedProps.direction ?? 'left';
  const axis = dir === 'left' || dir === 'right' ? 'X' : 'Y';
  const sign = dir === 'left' || dir === 'up' ? -1 : 1;
  const e = Easing.bezier(0.85, 0, 0.15, 1)(presentationProgress);
  const offset = presentationDirection === 'exiting' ? interpolate(e, [0, 1], [0, 100 * sign]) : interpolate(e, [0, 1], [-100 * sign, 0]);
  const blur = Math.sin(presentationProgress * Math.PI) * 40;
  return (
    <AbsoluteFill style={{transform: `translate${axis}(${offset}%)`, filter: `blur(${blur}px)`}}>{children}</AbsoluteFill>
  );
};

export const whipPan = (props: Props = {}): TransitionPresentation<Props> => ({component: WhipPan, props});
