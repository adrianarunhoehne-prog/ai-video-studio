import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';

/**
 * "Zoom-through" transition: outgoing scene punches in with motion blur and flashes,
 * incoming scene settles from slight over-scale. Use with <TransitionSeries>.
 */
type Props = {flash?: string};

const ZoomThroughPresentation: React.FC<TransitionPresentationComponentProps<Props>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const p = presentationProgress;
  const style = useMemo<React.CSSProperties>(() => {
    if (presentationDirection === 'exiting') {
      const s = interpolate(p, [0, 1], [1, 2.4], {easing: Easing.bezier(0.7, 0, 0.84, 0)});
      return {transform: `scale(${s})`, filter: `blur(${p * 28}px) brightness(${1 + p * 1.5})`, opacity: 1 - Math.max(0, p - 0.55) / 0.45};
    }
    const s = interpolate(p, [0, 1], [1.35, 1], {easing: Easing.bezier(0.16, 1, 0.3, 1)});
    return {transform: `scale(${s})`, filter: `blur(${(1 - p) * 20}px)`, opacity: Math.min(1, p * 2.2)};
  }, [p, presentationDirection]);
  const flash = presentationDirection === 'entering' ? Math.max(0, 1 - Math.abs(p - 0.45) / 0.25) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{background: passedProps.flash ?? '#fff', opacity: flash * 0.85, mixBlendMode: 'screen'}} /> : null}
    </AbsoluteFill>
  );
};

export const zoomThrough = (props: Props = {}): TransitionPresentation<Props> => ({
  component: ZoomThroughPresentation,
  props,
});
