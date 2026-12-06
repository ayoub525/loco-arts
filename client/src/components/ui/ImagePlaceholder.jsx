import logoMark from '../../assets/logo-mark.png';

export default function ImagePlaceholder({ className = '', aspectRatio = '3/4', text = 'LOCO ARTS STUDIO' }) {
  return (
    <div
      className={`bg-[#0b0b0b] border border-neutral-800 flex flex-col items-center justify-center text-neutral-500 text-xs relative overflow-hidden ${className}`}
      style={{ aspectRatio }}
    >
      <img src={logoMark} alt="LOCO Arts" className="w-16 h-16 object-contain opacity-25 mb-2" />
      <span className="text-center px-4 uppercase tracking-[0.2em] font-heading">{text}</span>
    </div>
  );
}
