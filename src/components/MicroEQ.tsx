export function MicroEQ({ active = true }: { active?: boolean }) {
  return (
    <div className="flex items-end gap-[2px] h-3.5 w-4" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`eq-bar w-[3px] rounded-full bg-nusa-green ${active ? '' : 'opacity-40'}`}
          style={{
            height: '100%',
            animationPlayState: active ? 'running' : 'paused',
            transform: active ? undefined : 'scaleY(0.35)',
          }}
        />
      ))}
    </div>
  );
}
