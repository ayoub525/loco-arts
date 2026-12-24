import logoMark from '../../assets/logo-mark.png';

const SWIMMING_FISH = [
  {
    id: 'fish-top-lead',
    topClass: 'top-[116px] md:top-[132px]',
    size: 'w-12 sm:w-16 md:w-20',
    opacity: 'opacity-50',
    duration: '18s',
    bobDuration: '3.6s',
    delay: '-3s',
    bobDelay: '-0.5s',
    startX: '-10vw',
    endX: '102vw',
    bobY: '14px',
  },
  {
    id: 'fish-upper-mid',
    topClass: 'top-[220px] md:top-[260px]',
    size: 'w-9 sm:w-12 md:w-14',
    opacity: 'opacity-30',
    duration: '23s',
    bobDuration: '4.2s',
    delay: '-14s',
    bobDelay: '-1.8s',
    startX: '102vw',
    endX: '-10vw',
    bobY: '11px',
  },
  {
    id: 'fish-mid',
    topClass: 'top-[50%]',
    size: 'w-14 sm:w-20',
    opacity: 'opacity-20',
    duration: '28s',
    bobDuration: '4.8s',
    delay: '-9s',
    bobDelay: '-2.6s',
    startX: '-12vw',
    endX: '104vw',
    bobY: '16px',
  },
  {
    id: 'fish-lower',
    topClass: 'top-[78%]',
    size: 'w-10 sm:w-14',
    opacity: 'opacity-25',
    duration: '24s',
    bobDuration: '4.0s',
    delay: '-19s',
    bobDelay: '-1.1s',
    startX: '100vw',
    endX: '-12vw',
    bobY: '12px',
  },
];

/**
 * Ambient decorative layer rendering the LOCO fish mark swimming back and forth
 * like a fish in the sea, prominently along the top and softly across the site background.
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
            className={`absolute left-0 ${fish.topClass} will-change-transform loco-fish-swim`}
            style={{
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
                  className={`${fish.size} h-auto object-contain ${fish.opacity} drop-shadow-[0_0_14px_rgba(255,255,255,0.18)]`}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
