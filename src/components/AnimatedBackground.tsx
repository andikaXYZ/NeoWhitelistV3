export default function AnimatedBackground() {
  return (
    <>
      {/* Mesh Gradient Background */}
      <div className="fixed inset-0 bg-mesh-gradient animate-mesh-float pointer-events-none z-0" />

      {/* Aurora Effect */}
      <div className="aurora-effect" />

      {/* Floating Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Orb 1 - Blue */}
        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 dark:bg-blue-500/10 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '0s' }}
        />

        {/* Orb 2 - Cyan */}
        <div
          className="absolute top-3/4 right-1/4 w-96 h-96 bg-cyan-500/20 dark:bg-cyan-500/10 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '2s' }}
        />

        {/* Orb 3 - Purple */}
        <div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/15 dark:bg-purple-500/8 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '4s' }}
        />
      </div>

      {/* Grid Pattern */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.02] dark:opacity-[0.05]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgb(148 163 184) 1px, transparent 1px),
            linear-gradient(to bottom, rgb(148 163 184) 1px, transparent 1px)
          `,
          backgroundSize: '4rem 4rem'
        }}
      />
    </>
  );
}
