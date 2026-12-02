/*
 * A paper airplane that flies around its button at random, and glides home when called back.
 * It strings manoeuvres together (weave, drift, U-turn, loop), each random in length, height and speed. Each starts in
 * the direction the last one ended and bends gently enough for the plane, so it never turns a corner or leaves the button.
 */

interface Vec { x: number; y: number }
/** Start, two control points, end. */
type Curve = [Vec, Vec, Vec, Vec];

/** How far the plane's middle stays from the button's edge, so its tip doesn't poke out. */
const INSET = 12.5;
/** Pixels per second. */
const SPEED = { takeoff: 40, slow: 80, fast: 230, home: 120, touchdown: 14 };
/** Slow enough for a U-turn or a loop. */
const TURNING = 90;
/** How quickly the speed may change, in pixels per second per second. */
const PICK_UP = 320;
const BRAKE = 600;
/** Sharpest turn, in radians per second: the plane slows down in bends to keep to it. */
const TURN = 10;
/** The shortest stretch in which it can weave from one lane to the other. */
const WEAVE = 30;
/** Radius of the turn it makes onto its place. */
const FINAL = 6.5;
/** The icon rests facing up-right. */
const REST = -Math.PI / 4;

const random = (from: number, to: number) => from + Math.random() * (to - from);
const toward = (p: Vec, angle: number, length: number): Vec => ({ x: p.x + Math.cos(angle) * length, y: p.y + Math.sin(angle) * length });
const distance = (a: Vec, b: Vec) => Math.hypot(b.x - a.x, b.y - a.y);

const pointOn = ([a, b, c, d]: Curve, t: number): Vec => {
  const u = 1 - t;
  const mix = (k: keyof Vec) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
  return { x: mix('x'), y: mix('y') };
};
const velocityOn = ([a, b, c, d]: Curve, t: number): Vec => {
  const u = 1 - t;
  const mix = (k: keyof Vec) => 3 * u * u * (b[k] - a[k]) + 6 * u * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k]);
  return { x: mix('x'), y: mix('y') };
};
/** How sharply it bends, as 1 / radius. */
const bendOn = (curve: Curve, t: number) => {
  const [a, b, c, d] = curve;
  const v = velocityOn(curve, t);
  const pull = (k: keyof Vec) => 6 * (1 - t) * (c[k] - 2 * b[k] + a[k]) + 6 * t * (d[k] - 2 * c[k] + b[k]);
  return Math.abs(v.x * pull('y') - v.y * pull('x')) / Math.max(Math.hypot(v.x, v.y) ** 3, 0.001);
};
const lengthFrom = (curve: Curve, t: number) => {
  let total = 0;
  for (let i = 0; i < 12; i++) total += distance(pointOn(curve, t + ((1 - t) * i) / 12), pointOn(curve, t + ((1 - t) * (i + 1)) / 12));
  return total;
};
/** An arc as curves, from a place and direction; `turn` is in radians, positive to the right. */
const arc = (from: Vec, heading: number, radius: number, turn: number): Curve[] => {
  const pieces = Math.ceil(Math.abs(turn) / (Math.PI / 2) - 0.001);
  const part = turn / pieces;
  const side = Math.sign(turn);
  const centre = toward(from, heading + (side * Math.PI) / 2, radius);
  const reach = (4 / 3) * Math.tan(Math.abs(part) / 4) * radius;
  return Array.from({ length: pieces }, (_, i): Curve => {
    const way = heading + part * i;
    const a = toward(centre, way - (side * Math.PI) / 2, radius);
    const d = toward(centre, way + part - (side * Math.PI) / 2, radius);
    return [a, toward(a, way, reach), toward(d, way + part, -reach), d];
  });
};

export const createFlight = (svg: SVGSVGElement, button: HTMLElement) => {
  const box = button.getBoundingClientRect();
  const own = svg.getBoundingClientRect();
  const home: Vec = { x: own.x + own.width / 2 - box.x, y: own.y + own.height / 2 - box.y };
  const middle = box.height / 2;
  /** Between these, the pill is at its full height. U-turns may reach past them, into its round ends. */
  const left = middle;
  const right = box.width - middle;
  /** Where the final turn begins: over the plane's place, flying left. */
  const gate: Vec = { x: home.x + FINAL * Math.cos(REST - Math.PI / 2), y: home.y + FINAL * Math.sin(REST - Math.PI / 2) - FINAL };
  /** Distance from the gate at which it can still be lined up for. */
  const LINE_UP = 14;

  let at = home;
  let heading = REST;
  let speed: number = SPEED.takeoff;
  let cruise: number = SPEED.slow;
  let t = 0;
  let curve: Curve | null = null;
  let queue: Curve[] = [];
  let where: 'home' | 'lane' = 'home';
  /** Flying right (1) or left (-1), in the lower (1) or upper (-1) lane. */
  let dir = 1;
  let lane = -1;
  let goingHome = false;
  let landing = false;
  let frame = 0;
  let last = 0;

  const roomFrom = (x: number) => (dir > 0 ? right - x : x - left);
  const someHeight = () => random(middle - INSET - 2, middle - INSET);

  /** On to another x, in the upper or lower lane, level at the end. */
  const glide = (x: number, toLane: number) => {
    const to: Vec = { x, y: middle + toLane * someHeight() };
    const reach = Math.abs(x - at.x) / 2;
    lane = toLane;
    queue = [[at, toward(at, heading, reach), { x: to.x - dir * reach, y: to.y }, to]];
  };
  const uTurn = () => {
    queue = arc(at, heading, Math.abs(at.y - middle), -dir * lane * Math.PI);
    dir = -dir;
    lane = -lane;
  };
  const loop = () => {
    queue = arc(at, heading, Math.abs(at.y - middle), -dir * lane * 2 * Math.PI);
  };
  const takeOff = () => {
    dir = 1;
    lane = -1;
    where = 'lane';
    const to: Vec = { x: home.x + random(22, 34), y: middle - someHeight() };
    queue = [[home, toward(home, REST, 8), { x: to.x - 12, y: to.y }, to]];
  };
  const comeIn = () => {
    const reach = (at.x - gate.x) / 2;
    queue = [[at, toward(at, heading, reach), { x: gate.x + reach, y: gate.y }, gate], ...arc(gate, Math.PI, FINAL, -1.25 * Math.PI)];
    where = 'home';
    landing = true;
  };

  const wander = () => {
    const room = roomFrom(at.x);
    const whim = Math.random();
    // The faster it goes, the longer a weave has to be.
    const weave = Math.max(WEAVE, Math.sqrt(12 * speed));
    const slow = speed <= TURNING;
    cruise = random(SPEED.slow, SPEED.fast);
    if (slow && whim < 0.25) loop();
    else if (room < 15 || (slow && (room < WEAVE || whim < 0.4))) uTurn();
    else if (room >= weave && whim < 0.8) glide(at.x + dir * random(weave, Math.max(weave, Math.min(room, 65))), -lane);
    else glide(at.x + dir * random(15, Math.min(room, 50)), lane);
  };

  /** One manoeuvre closer to the upper lane flying left, from where it can come in. */
  const headHome = () => {
    cruise = SPEED.home;
    if (speed > TURNING && roomFrom(at.x) > 45) {
      glide(at.x + dir * 25, lane);
      return;
    }
    const wide = at.x - gate.x;
    if (dir < 0 && lane < 0 && wide >= LINE_UP) comeIn();
    else if (dir < 0 && lane > 0 && wide >= WEAVE + LINE_UP) glide(at.x - WEAVE, -1);
    else if (dir > 0 && lane > 0 && wide < LINE_UP) glide(gate.x + LINE_UP + 4, 1);
    else if (dir > 0 && lane < 0 && right - at.x >= WEAVE) glide(at.x + WEAVE, 1);
    else uTurn();
  };

  const step = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (!curve) {
      if (!queue.length) {
        if (where === 'home') takeOff();
        else if (goingHome) headHome();
        else wander();
      }
      curve = queue.shift()!;
      t = 0;
    }

    // Looks ahead, along this curve and into the next, to brake before a bend and not in it.
    let wanted = cruise;
    for (let i = 0, seen = 0, from = at; i <= 10; i++) {
      const u = t + i * 0.1;
      const [on, v] = u <= 1 ? [curve, u] : [queue[0], u - 1];
      if (!on) {
        // The end of what is planned: a turn may come next, if the plane is called home or running out of room.
        const limit = goingHome || roomFrom((queue[queue.length - 1] ?? curve)[3].x) < 50 ? TURNING * 0.85 : SPEED.fast;
        wanted = Math.min(wanted, Math.sqrt(limit ** 2 + BRAKE * seen));
        break;
      }
      const point = pointOn(on, v);
      seen += distance(from, point);
      from = point;
      wanted = Math.min(wanted, Math.sqrt((TURN / Math.max(bendOn(on, v), 0.001)) ** 2 + BRAKE * seen));
    }
    if (goingHome && landing) {
      const rest = queue.reduce((sum, c) => sum + lengthFrom(c, 0), lengthFrom(curve, t));
      wanted = Math.max(Math.min(wanted, rest * 3), SPEED.touchdown);
    }
    speed += Math.min(Math.max(wanted - speed, -BRAKE * dt), PICK_UP * dt);

    // Along the curves by distance, in small steps, and on into the next one.
    for (let go = speed * dt; go > 0 && curve; go -= 0.25) {
      const v = velocityOn(curve, t);
      t += Math.min(go, 0.25) / Math.max(Math.hypot(v.x, v.y), 1);
      if (t >= 1) {
        at = curve[3];
        curve = queue.shift() ?? null;
        t = 0;
      }
    }
    if (curve) {
      at = pointOn(curve, t);
      const way = velocityOn(curve, t);
      heading = Math.atan2(way.y, way.x);
    } else {
      // A manoeuvre is over: they all end level, or at home.
      heading = landing ? REST : dir > 0 ? 0 : Math.PI;
      if (landing && goingHome) {
        stop();
        return;
      }
      landing = false;
    }
    svg.style.transform = `translate(${at.x - home.x}px, ${at.y - home.y}px) rotate(${heading - REST}rad)`;
    frame = requestAnimationFrame(step);
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    svg.style.transform = '';
    at = home;
    heading = REST;
    speed = SPEED.takeoff;
    curve = null;
    queue = [];
    where = 'home';
    landing = goingHome = false;
  };

  return {
    /** Takes off. If it was on its way home, it finishes the manoeuvre it is on and flies off again. */
    fly: () => {
      goingHome = false;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    },
    /** Finishes the manoeuvre it is on, then glides home and comes in facing the way it rests. */
    land: () => {
      if (!frame) return;
      goingHome = true;
    },
    stop,
  };
};
