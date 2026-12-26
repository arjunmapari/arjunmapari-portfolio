export function AmbientBackground() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Subtle architectural dot matrix */}
      <div className="absolute inset-0 bg-dot-grid opacity-70 dark:opacity-55" />

      {/* Restrained atmospheric glow pools */}
      <div
        className="animate-aura-slow absolute -top-44 left-1/2 -translate-x-1/2 w-[56rem] h-[36rem] rounded-full blur-[130px] opacity-25 dark:opacity-[0.18]"
        style={{
          background:
            'radial-gradient(circle, rgba(99, 102, 241, 0.55) 0%, rgba(139, 92, 246, 0.25) 45%, transparent 72%)',
        }}
      />
      <div
        className="animate-aura-slower absolute top-[38%] -right-40 w-[34rem] h-[34rem] rounded-full blur-[120px] opacity-20 dark:opacity-[0.13]"
        style={{
          background:
            'radial-gradient(circle, rgba(34, 211, 238, 0.5) 0%, rgba(59, 130, 246, 0.18) 50%, transparent 75%)',
        }}
      />
      <div
        className="animate-aura-slow absolute bottom-0 -left-44 w-[38rem] h-[30rem] rounded-full blur-[130px] opacity-15 dark:opacity-[0.12]"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.45) 0%, rgba(99, 102, 241, 0.14) 55%, transparent 75%)',
        }}
      />

      {/* Film grain overlay for tactile depth */}
      <div className="absolute inset-0 noise-overlay" />
    </div>
  );
}
