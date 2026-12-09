/** One tile of the trace, which the strip repeats so it can scroll without a seam. */
export const WIDTH = 400;
export const HEIGHT = 330;

export const LANES = [59, 95, 131, 167, 203, 239, 275];

/** The task.Run fan-out: the parent on lane 2, its children on the three lanes under it. */
export const FAN = { lane: 2, fork: 160, join: 280, end: 310 };
export const CHILD = { from: FAN.fork + 12, run: 16 };

export const BAR = 10;
export const DEPTH: [number, number] = [5, -4];

/** How fast the strip runs while the card is hovered, in viewBox px a second, and its ease durations. */
const SPEED = 44;
const EASE_IN = 0.45;
const EASE_OUT = 0.28;

export type Tone = 'white' | 'red';
export type Bar = { lane: number; from: number; to: number; tone: Tone };
export type Wait = { lane: number; from: number; to: number; tone: Tone; isDashed?: boolean };
type Faces = { top: string; front: string; side: string; groove: string };

/** Deterministic PRNG so the trace matches on the server and in the browser. */
function seeded(seed: number) {
    return () => {
        seed = (seed * 16807) % 2147483647;

        return (seed - 1) / 2147483646;
    };
}

function layTile(): { bars: Bar[]; waits: Wait[] } {
    const random = seeded(7);
    const between = (min: number, max: number) => Math.round(min + random() * (max - min));
    const bars: Bar[] = [];
    const waits: Wait[] = [];

    LANES.forEach((_, lane) => {
        const isFanLane = lane >= FAN.lane && lane <= FAN.lane + 3;
        let x = between(4, 40);

        while (x < WIDTH - 60) {
            const run = between(18, 40);
            const wait = between(26, 64);
            const tail = between(10, 24);
            const end = x + run + wait + tail;

            if (end > WIDTH - 12) break;
            if (isFanLane && end > FAN.fork - 20 && x < FAN.end + 16) {
                x = FAN.end + 16;
                continue;
            }

            bars.push(
                { lane, from: x, to: x + run, tone: 'white' },
                { lane, from: x + run + wait, to: end, tone: 'white' },
            );
            waits.push({ lane, from: x + run, to: x + run + wait, tone: 'white' });
            x = end + between(10, 26);
        }
    });

    bars.push(
        { lane: FAN.lane, from: FAN.fork - 30, to: FAN.fork, tone: 'red' },
        { lane: FAN.lane, from: FAN.join, to: FAN.end, tone: 'red' },
    );
    waits.push({ lane: FAN.lane, from: FAN.fork, to: FAN.join, tone: 'red', isDashed: true });
    [
        { lane: FAN.lane + 1, wait: 226, end: 248 },
        { lane: FAN.lane + 2, wait: 246, end: 266 },
        { lane: FAN.lane + 3, wait: 208, end: 230 },
    ].forEach(({ lane, wait, end }) => {
        bars.push(
            { lane, from: CHILD.from, to: CHILD.from + CHILD.run, tone: 'red' },
            { lane, from: wait, to: end, tone: 'red' },
        );
        waits.push({ lane, from: CHILD.from + CHILD.run, to: wait, tone: 'red' });
    });

    return { bars, waits };
}

export const TILE = /* @__PURE__ */ layTile();

export const LINE = { color: '#ffffff', minor: 0.11, major: 0.2 };
const LIFT = DEPTH[1] / 2;
const LANE_STEP = LANES[1] - LANES[0];
export const DIVIDERS = [...LANES.map((y) => y - LANE_STEP / 2 + LIFT), LANES[LANES.length - 1] + LANE_STEP / 2 + LIFT];

function shade(hex: string, factor: number): string {
    const value = Number.parseInt(hex.slice(1), 16);
    const channel = (shift: number) => Math.round(Math.min(255, ((value >> shift) & 255) * factor));

    return `#${[16, 8, 0].map((shift) => channel(shift).toString(16).padStart(2, '0')).join('')}`;
}

const GO_FIELD = '#80874f';

export const PALETTE: { field: string; faces: Record<Tone, Faces> } = {
    field: GO_FIELD,
    faces: {
        white: {
            top: shade(GO_FIELD, 0.88),
            front: shade(GO_FIELD, 0.54),
            side: shade(GO_FIELD, 0.35),
            groove: shade(GO_FIELD, 0.43),
        },
        red: { top: '#ffffff', front: '#f4f4e6', side: '#b8b98a', groove: '#e4e3c8' },
    },
};

export const TONES = Object.keys(PALETTE.faces) as Tone[];

export const points = (...corners: [number, number][]) => corners.map(([x, y]) => `${x},${y}`).join(' ');

export function mix(from: string, to: string, amount: number): string {
    const channels = (hex: string) => [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
    const [a, b] = [channels(from), channels(to)];

    return `#${a
        .map((value, index) =>
            Math.round(value + (b[index] - value) * amount)
                .toString(16)
                .padStart(2, '0'),
        )
        .join('')}`;
}

export function scrollOnHover(element: SVGGElement) {
    const card = element.closest('.group');
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let isHovered = false;
    let velocity = 0;
    let offset = 0;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
        const seconds = last ? Math.min((now - last) / 1000, 0.05) : 0;
        last = now;

        const target = isHovered ? SPEED : 0;
        const ease = isHovered ? EASE_IN : EASE_OUT;
        velocity += (target - velocity) * (1 - Math.exp(-seconds / ease));
        offset = (offset + velocity * seconds) % WIDTH;
        element.setAttribute('transform', `translate(${-offset} 0)`);

        if (!isHovered && velocity < 0.5) {
            frame = 0;
            return;
        }
        frame = requestAnimationFrame(tick);
    };

    const start = () => {
        if (frame) return;
        last = 0;
        frame = requestAnimationFrame(tick);
    };
    const enter = () => {
        isHovered = true;
        start();
    };
    const leave = () => {
        isHovered = false;
    };

    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointerleave', leave);

    return () => {
        cancelAnimationFrame(frame);
        card.removeEventListener('pointerenter', enter);
        card.removeEventListener('pointerleave', leave);
    };
}
