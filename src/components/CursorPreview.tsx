import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

const GAP = 20;
/** The least space kept between the box and the window's edge. */
const EDGE = 8;
/** Gap for 'side' placement: closer, since the preview sits level with the cursor. */
const SIDE_GAP = 14;
/** How much of the remaining distance the box covers each frame: lower is smoother and lazier. */
const EASE = 0.18;

interface CursorPreviewProps {
  /** What floats next to the cursor: a <video> (played while shown) or an <img>. */
  preview: ReactNode;
  /** Extra class for the floating box, e.g. to size it. */
  boxClassName?: string;
  /**
   * 'corner': below-right of the cursor (default). 'left': below-left.
   * 'side': just right of the cursor, centred on it vertically.
   */
  placement?: 'corner' | 'left' | 'side';
  /** Wrapper element: 'span' to wrap inline content such as a name. */
  as?: 'div' | 'span';
  className?: string;
  children: ReactNode;
}

/** Shows a small preview next to the mouse cursor while it is over the children. */
export const CursorPreview = ({ preview, boxClassName, placement = 'corner', as: Tag = 'div', className, children }: CursorPreviewProps) => {
  const boxRef = useRef<HTMLSpanElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const [shown, setShown] = useState(false);

  const video = () => boxRef.current?.querySelector('video');

  const place = () => {
    if (boxRef.current) boxRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;
  };

  // Glide the box towards the target each frame, so changing sides near an edge slides instead of jumping.
  const tick = () => {
    const p = pos.current;
    const t = target.current;
    p.x += (t.x - p.x) * EASE;
    p.y += (t.y - p.y) * EASE;
    place();
    frame.current = Math.abs(t.x - p.x) > 0.1 || Math.abs(t.y - p.y) > 0.1 ? requestAnimationFrame(tick) : 0;
  };

  const aim = (e: PointerEvent) => {
    const w = boxRef.current?.offsetWidth ?? 0;
    const h = boxRef.current?.offsetHeight ?? 0;
    const cx = e.clientX;
    const cy = e.clientY;
    const gap = placement === 'side' ? SIDE_GAP : GAP;
    const toLeft = cx - gap - w;
    const toRight = cx + gap;
    // Flip to the other side of the cursor near the edge of the window.
    const flipped = placement === 'left'
      ? (toLeft < 0 ? toRight : toLeft)
      : (toRight + w > window.innerWidth ? toLeft : toRight);
    // In a window too narrow for either side, it stays on screen even if it has to cover the cursor.
    const x = Math.max(EDGE, Math.min(flipped, window.innerWidth - w - EDGE));
    if (placement === 'side') {
      target.current = { x, y: cy - h / 2 };
      return;
    }
    // Vertically: below the cursor; if that doesn't fit, level with it; if that doesn't fit either, above it.
    let y = cy + GAP;
    if (y + h > window.innerHeight) {
      y = cy + h / 2 <= window.innerHeight ? cy - h / 2 : cy - GAP - h;
    }
    target.current = { x, y };
  };

  const follow = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    aim(e);
    if (!frame.current) frame.current = requestAnimationFrame(tick);
  };

  const enter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    aim(e);
    // Appear right at the cursor rather than sliding in from where it was last hidden.
    pos.current = { ...target.current };
    place();
    setShown(true);
    video()?.play().catch(() => {});
  };

  const leave = () => {
    setShown(false);
    video()?.pause();
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const boxClass = ['cursor-preview', boxClassName, shown && 'cursor-preview--shown'].filter(Boolean).join(' ');
  return (
    <Tag className={className} onPointerEnter={enter} onPointerMove={follow} onPointerLeave={leave}>
      {children}
      <span ref={boxRef} className={boxClass} aria-hidden="true">
        {preview}
      </span>
    </Tag>
  );
};
