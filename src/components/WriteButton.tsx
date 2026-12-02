import { useEffect, useRef, type PointerEvent } from 'react';
import { profile } from '../data';
import { createFlight } from './flight';
import { SendIcon } from './Icons';

/** The "Write to me" button: its paper airplane flies around it at random while hovered, then glides back to its place. */
export const WriteButton = () => {
  const button = useRef<HTMLAnchorElement>(null);
  const flight = useRef<ReturnType<typeof createFlight> | null>(null);

  const takeOff = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const svg = button.current?.querySelector('svg');
    if (!svg || !button.current) return;
    flight.current ??= createFlight(svg, button.current);
    flight.current.fly();
  };

  useEffect(() => () => flight.current?.stop(), []);

  return (
    <a
      ref={button}
      className="btn-primary"
      href={`mailto:${profile.email}`}
      onPointerEnter={takeOff}
      onPointerLeave={() => flight.current?.land()}
    >
      <SendIcon />
      Write to me
    </a>
  );
};
