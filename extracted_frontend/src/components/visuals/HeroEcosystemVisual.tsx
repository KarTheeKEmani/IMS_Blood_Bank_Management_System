import React, { useEffect, useRef, useState } from 'react';

interface NodeData {
  id: string;
  name: string;
  type: 'hub' | 'hospital' | 'donor' | 'cold-vault';
  label: string;
  stat: string;
  angle: number;
  radius: number;
  activePulse?: boolean;
}

const NODES: NodeData[] = [
  { id: 'node-1', name: 'Regional Trauma ICU', type: 'hospital', label: 'Mass General', stat: '4 Units En Route', angle: -0.6, radius: 195, activePulse: true },
  { id: 'node-2', name: 'Cold Vault Alpha', type: 'cold-vault', label: 'Cryo-Vault 01', stat: '3.6°C • Optimal', angle: 0.85, radius: 175 },
  { id: 'node-3', name: 'Apheresis Center', type: 'donor', label: 'Donor Station 4', stat: 'Active Collection', angle: 2.3, radius: 190, activePulse: true },
  { id: 'node-4', name: 'Children\'s Surgery OR', type: 'hospital', label: 'Pediatric Cardiac', stat: 'Matched O- Ready', angle: 3.8, radius: 210 }
];

export const HeroEcosystemVisual: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeNode, setActiveNode] = useState<NodeData | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 700);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 560);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Microscopic blood cell particles
    const particles = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 4 + 2,
      baseRadius: Math.random() * 160 + 80,
      speed: (Math.random() * 0.003 + 0.001) * (Math.random() > 0.5 ? 1 : -1),
      angle: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.6 + 0.2,
      wobble: Math.random() * 10,
      wobbleSpeed: Math.random() * 0.02 + 0.01
    }));

    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // Draw faint concentric orbital tracking rings
      const rings = [110, 175, 220, 270];
      rings.forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = idx === 1 ? 'rgba(225, 29, 72, 0.12)' : 'rgba(0, 0, 0, 0.04)';
        ctx.lineWidth = 1;
        if (idx % 2 === 1) {
          ctx.setLineDash([4, 8]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Draw particle flow in concentric elliptical biological streams
      particles.forEach((p) => {
        p.angle += p.speed;
        const currentR = p.baseRadius + Math.sin(time * p.wobbleSpeed + p.wobble) * 8;
        const px = cx + Math.cos(p.angle) * currentR;
        const py = cy + Math.sin(p.angle) * (currentR * 0.88);

        // Render delicate biconcave erythrocyte / bio-dot
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(225, 29, 72, ${p.opacity * 0.7})`;
        ctx.fill();

        // Subtle soft inner nucleus
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fill();
      });

      // Draw subtle orbital connection lines from center to nodes
      NODES.forEach((node) => {
        const nx = cx + Math.cos(node.angle + time * 0.05) * node.radius;
        const ny = cy + Math.sin(node.angle + time * 0.05) * (node.radius * 0.88);

        // Bezier connection curve to core
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const midX = (cx + nx) / 2 + Math.sin(time) * 10;
        const midY = (cy + ny) / 2 - 15;
        ctx.quadraticCurveTo(midX, midY, nx, ny);
        ctx.strokeStyle = node.id === activeNode?.id ? 'rgba(225, 29, 72, 0.4)' : 'rgba(225, 29, 72, 0.12)';
        ctx.lineWidth = node.id === activeNode?.id ? 1.5 : 1;
        ctx.stroke();

        // Node circle marker
        ctx.beginPath();
        ctx.arc(nx, ny, node.id === activeNode?.id ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#E11D48';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Outer pulse ring if active
        if (node.activePulse) {
          const pulseR = 6 + (Math.sin(time * 3 + node.radius) + 1) * 4;
          ctx.beginPath();
          ctx.arc(nx, ny, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(225, 29, 72, ${0.4 - (pulseR - 6) / 20})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      // Central ambient biotech glow
      const radialGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 140);
      radialGlow.addColorStop(0, 'rgba(225, 29, 72, 0.18)');
      radialGlow.addColorStop(0.5, 'rgba(225, 29, 72, 0.05)');
      radialGlow.addColorStop(1, 'rgba(225, 29, 72, 0)');
      ctx.fillStyle = radialGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 140, 0, Math.PI * 2);
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeNode]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setMousePos({ x, y });
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative w-full max-w-4xl h-[460px] md:h-[540px] mx-auto flex items-center justify-center select-none"
      aria-label="VitalFlow Connected Blood Ecosystem Visual"
    >
      {/* Dynamic Interactive Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" />

      {/* Central Hero Bio-Unit Centerpiece */}
      <div 
        className="relative z-10 flex flex-col items-center justify-center transition-transform duration-700 ease-out"
        style={{
          transform: `translate3d(${mousePos.x * 0.03}px, ${mousePos.y * 0.03}px, 0)`
        }}
      >
        {/* Core Blood Vessel Architecture Container */}
        <div className="relative w-44 h-56 md:w-52 md:h-64 rounded-3xl bg-neutral-900/90 backdrop-blur-xl border border-neutral-800/90 shadow-2xl p-4 flex flex-col justify-between overflow-hidden group">
          {/* Subtle internal red arterial glow */}
          <div className="absolute -top-12 -left-12 w-40 h-40 rounded-full bg-rose-600/30 blur-2xl pointer-events-none group-hover:bg-rose-600/40 transition-all duration-700"></div>
          <div className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-red-700/25 blur-2xl pointer-events-none"></div>

          {/* Top header telemetry of the unit */}
          <div className="flex items-center justify-between z-10 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              <span className="font-mono text-[10px] tracking-wider text-rose-300 font-semibold uppercase">O- Universal</span>
            </div>
            <span className="font-mono text-[10px] text-neutral-400">450 mL</span>
          </div>

          {/* Suspended biological fluid meniscus & micro-lines */}
          <div className="relative my-auto flex flex-col items-center justify-center py-2">
            <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-b from-rose-900/40 via-red-950/70 to-black/80 border border-rose-500/25 flex items-center justify-center shadow-inner overflow-hidden">
              {/* Internal pulsating glow */}
              <div className="absolute inset-0 bg-radial from-rose-500/30 to-transparent animate-subtle-pulse"></div>

              {/* Bio-Flow Graphic wave */}
              <svg className="w-16 h-16 text-rose-500 relative z-10 opacity-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="url(#bloodGrad)" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                <defs>
                  <linearGradient id="bloodGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E11D48" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#881337" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute bottom-1 font-mono text-[9px] text-rose-200/80 font-medium">
                3.6°C
              </div>
            </div>
          </div>

          {/* Bottom live integrity metric */}
          <div className="z-10 border-t border-white/10 pt-2 flex items-center justify-between text-[11px]">
            <span className="text-neutral-400 font-medium">Chain of Custody</span>
            <span className="font-mono text-emerald-400 font-semibold text-[10px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Verified
            </span>
          </div>
        </div>

        {/* Ambient base shadow and subtle reflection ring */}
        <div className="w-36 h-3 bg-neutral-900/10 rounded-full blur-md mt-4"></div>
      </div>

      {/* Floating Micro Labels / Node Callouts */}
      {NODES.map((node) => {
        // Calculated positions matching orbital angles
        const angle = node.angle;
        const leftPct = 50 + Math.cos(angle) * 38;
        const topPct = 50 + Math.sin(angle) * 34;

        return (
          <div 
            key={node.id}
            onMouseEnter={() => setActiveNode(node)}
            onMouseLeave={() => setActiveNode(null)}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              transform: 'translate(-50%, -50%)'
            }}
            className="absolute z-20 cursor-pointer group transition-all duration-300"
          >
            <div className="px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-neutral-200 shadow-sm hover:border-rose-400 hover:shadow-md transition-all duration-200 flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${node.activePulse ? 'bg-rose-500 animate-pulse' : 'bg-neutral-400'}`}></span>
              <span className="text-[11px] font-medium text-neutral-800 tracking-tight whitespace-nowrap">{node.label}</span>
              <span className="font-mono text-[10px] text-neutral-600 pl-1 border-l border-neutral-100 hidden sm:inline">{node.stat}</span>
            </div>
          </div>
        );
      })}

      {/* Discreet bottom status hint */}
      <div className="absolute bottom-1 font-mono text-[10px] text-neutral-600 tracking-wider uppercase flex items-center gap-2">
        <span className="w-1 h-1 rounded-full bg-rose-500"></span>
        <span>Ecosystem Mesh • Sub-second Synced</span>
      </div>
    </div>
  );
};
