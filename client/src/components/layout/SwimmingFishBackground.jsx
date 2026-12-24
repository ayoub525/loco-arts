import logoMark from '../../assets/logo-mark.png';

const SWIMMING_FISH = [
  {
    id: 'fish-1',
    top: '11%',
    size: 'w-14 sm:w-20',
    opacity: 'opacity-[0.055]',
    duration: '34s',
    bobDuration: '5.6s',
    delay: '-4s',
    bobDelay: '-1.2s',
    startX: '-12vw',
    endX: '104vw',
    bobY: '12px',
  },
  {
    id: 'fish-2',
    top: '27%',
    size: 'w-20 sm:w-28',
    opacity: 'opacity-[0.04]',
    duration: '44s',
    bobDuration: '6.8s',
    delay: '-26s',
    bobDelay: '-3.1s',
    startX: '102vw',
    endX: '-14vw',
    bobY: '16px',
  },
  {
    id: 'fish-3',
    top: '45%',
    size: 'w-10 sm:w-14',
    opacity: 'opacity-[0.065]',
    duration: '26s',
    bobDuration: '4.4s',
    delay: '-11s',
    bobDelay: '-0.8s',
    startX: '6vw',
    endX: '86vw',
    bobY: '10px',
  },
  {
    id: 'fish-4',
    top: '63%',
    size: 'w-24 sm:w-32',
    opacity: 'opacity-[0.035]',
    duration: '50s',
    bobDuration: '7.4s',
    delay: '-34s',
    bobDelay: '-2.4s',
    startX: '-14vw',
    endX: '105vw',
    bobY: '18px',
  },
  {
    id: 'fish-5',
    top: '79%',
    size: 'w-12 sm:w-16',
    opacity: 'opacity-[0.055]',
    duration: '30s',
    bobDuration: '5.1s',
    delay: '-18s',
    bobDelay: '-4.0s',
    startX: '88vw',
    endX: '6vw',
    bobY: '11px',
  },
  {
    id: 'fish-6',
    top: '91%',
    size: 'w-16 sm:w-24',
    opacity: 'opacity-[0.04]',
    duration: '39s',
    bobDuration: '6.2s',
    delay: '-8s',
    bobDelay: '-2.0s',
    startX: '-10vw',
    endX: '102vw',
    bobY: '14px',
  },
];

/**
 * Ambient decorative layer rendering the LOCO fish mark swimming back and forth
 * across the dark site background with gentle wave bobbing and turnaround flips.
 */
export default function SwimmingFishBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
    >
      {SWIMMING_FISH.map((fish) => {
        const startsLeftToRight = parseFloat(fish.startX) < parseFloat(fish.endX);

        return (
          <div
            key={fish.id}
            className="absolute left-0 will-change-transform loco-fish-swim"
            style={{
              top: fish.top,
              '--fish-start': fish.startX,
              '--fish-end': fish.endX,
              '--fish-duration': fish.duration,
              '--fish-delay': fish.delay,
            }}
          >
            <div
              className={
                startsLeftToRight ? 'loco-fish-flip-lr' : 'loco-fish-flip-rl'
              }
              style={{
                '--fish-duration': fish.duration,
                '--fish-delay': fish.delay,
              }}
            >
              <div
                className="loco-fish-bob"
                style={{
                  '--bob-y': fish.bobY,
                  '--bob-duration': fish.bobDuration,
                  '--bob-delay': fish.bobDelay,
                }}
              >
                <img
                  src={logoMark}
                  alt=""
                  draggable={false}
                  className={`${fish.size} h-auto object-contain ${fish.opacity} drop-shadow-[0_0_16px_rgba(255,255,255,0.12)]`}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
