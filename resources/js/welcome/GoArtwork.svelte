<!--
@component
Laravel Go's hero artwork: a goroutine trace on olive with running work as raised slabs, waits as connecting lines,
and one task.Run fan-out forking to three goroutines and joining them. On hover the lanes ease into motion.
-->
<script lang="ts">
    import {
        BAR,
        CHILD,
        DEPTH,
        DIVIDERS,
        FAN,
        HEIGHT,
        LANES,
        LINE,
        PALETTE,
        TILE,
        TONES,
        WIDTH,
        mix,
        points,
        scrollOnHover,
        type Bar,
    } from './artwork';

    const id = $props.id();
    const grain = `${id}-grain`;
    const shades = `${id}-front`;
    const noise = `${id}-noise`;
    const grainAmount = 0.6;

    const parentY = LANES[FAN.lane];
    const forkX = CHILD.from + (CHILD.run + DEPTH[0]) / 2;
</script>

{#snippet slab(bar: Bar)}
    {@const [dx, dy] = DEPTH}
    {@const top = LANES[bar.lane] - BAR / 2}
    {@const bottom = top + BAR}
    {@const faces = PALETTE.faces[bar.tone]}
    <g filter={`url(#${grain})`}>
        <polygon
            points={points([bar.to, top], [bar.to + dx, top + dy], [bar.to + dx, bottom + dy], [bar.to, bottom])}
            fill={faces.side}
        />
        <polygon
            points={points([bar.from, top], [bar.from + dx, top + dy], [bar.to + dx, top + dy], [bar.to, top])}
            fill={faces.top}
        />
        <rect x={bar.from} y={top} width={bar.to - bar.from} height={BAR} fill={`url(#${shades}-${bar.tone})`} />
    </g>
    <polyline
        points={points([bar.from, top], [bar.to, top], [bar.to + dx, top + dy])}
        fill="none"
        stroke={mix(faces.top, '#ffffff', 0.6)}
        stroke-opacity={0.5}
        stroke-width={0.75}
        stroke-linejoin="round"
        stroke-linecap="round"
    />
{/snippet}

{#snippet tile(offset: number)}
    <g transform={`translate(${offset} 0)`}>
        <g>
            {#each DIVIDERS as y, index (y)}
                <line
                    x1={0}
                    x2={WIDTH}
                    y1={y}
                    y2={y}
                    stroke={LINE.color}
                    stroke-opacity={index === 0 || index === DIVIDERS.length - 1 ? LINE.major : LINE.minor}
                    stroke-width={1}
                    vector-effect="non-scaling-stroke"
                />
            {/each}
        </g>

        {#each TILE.waits as wait, index (index)}
            <line
                x1={wait.from}
                x2={wait.to}
                y1={LANES[wait.lane]}
                y2={LANES[wait.lane]}
                stroke={PALETTE.faces[wait.tone].groove}
                stroke-width={1.25}
                stroke-dasharray={wait.isDashed ? '3 2' : undefined}
            />
        {/each}

        <line
            x1={forkX}
            x2={forkX}
            y1={parentY}
            y2={LANES[FAN.lane + 3]}
            stroke={PALETTE.faces.red.groove}
            stroke-width={1.5}
            stroke-dasharray="2 2"
        />

        {#each TILE.bars as bar, index (index)}
            {@render slab(bar)}
        {/each}
    </g>
{/snippet}

<div class="absolute inset-0 overflow-hidden" style:background-color={PALETTE.field}>
    <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_52%_46%,rgba(255,255,245,0.09)_0%,rgba(36,40,18,0.22)_100%)]"
    ></div>
    <svg
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 z-10 overflow-hidden mix-blend-overlay"
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        style:opacity={0.75}
    >
        <defs>
            <filter id={noise}>
                <feTurbulence type="turbulence" baseFrequency={1} numOctaves={1} stitchTiles="stitch" />
                <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.8 0" />
            </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${noise})`} />
    </svg>
    <svg
        aria-hidden="true"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        class="absolute inset-y-0 left-1/2 aspect-[400/330] h-full -translate-x-1/2 overflow-visible"
    >
        <defs>
            <filter id={grain} x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
                <feTurbulence
                    type="fractalNoise"
                    baseFrequency={0.9}
                    numOctaves={2}
                    stitchTiles="stitch"
                    result="turbulence"
                />
                <feColorMatrix
                    in="turbulence"
                    type="matrix"
                    values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"
                    result="noise"
                />
                <feComposite
                    in="SourceGraphic"
                    in2="noise"
                    operator="arithmetic"
                    k1={0}
                    k2={1}
                    k3={grainAmount}
                    k4={-grainAmount / 2}
                    result="speckled"
                />
                <feComposite in="speckled" in2="SourceGraphic" operator="in" />
            </filter>
            {#each TONES as tone (tone)}
                {@const { top, front, side } = PALETTE.faces[tone]}
                <linearGradient id={`${shades}-${tone}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color={mix(front, top, 0.35)} />
                    <stop offset="1" stop-color={mix(front, side, 0.45)} />
                </linearGradient>
            {/each}
        </defs>
        <g {@attach scrollOnHover}>
            {#each [-WIDTH, 0, WIDTH, WIDTH * 2] as offset (offset)}
                {@render tile(offset)}
            {/each}
        </g>
    </svg>
</div>
