"use client"

export const ProjectGauge = ({ value = 75 }) => {
  const ticks = 60; // Number of segments for both desktop and mobile
  const radius = 80;
  const centerX = 100;
  const centerY = 100;
  
  return (
    <div className="flex flex-col items-center w-full md:max-w-52">
      {/* 1. Desktop Gauge Arch (remains the same) */}
      <div className="relative hidden md:block w-full aspect-[2/1.2]  ">
        <svg viewBox="0 0 200 120" className="w-full h-full mb-4">
          {Array.from({ length: ticks }).map((_, i) => {
            const angleDeg = 180 + (i * 180) / (ticks - 1);
            const angleRad = (angleDeg * Math.PI) / 180;
            
            const x1 = centerX + (radius - 12) * Math.cos(angleRad);
            const y1 = centerY + (radius - 12) * Math.sin(angleRad);
            const x2 = centerX + radius * Math.cos(angleRad);
            const y2 = centerY + radius * Math.sin(angleRad);
            
            const isActive = i <= (value / 100) * (ticks - 1);
            
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={isActive ? "#14B8A6" : "#E5E7EB"}
                strokeWidth="3"
                strokeLinecap="round"
                className="transition-colors duration-500"
              />
            );
          })}
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <div className="flex items-baseline ">
            <span className="text-3xl font-bold tracking-tighter text-slate-600">{Number(value.toFixed(1))}%</span>
  
          </div>
          <div className="flex justify-between w-[85%] text-[10px] font-bold text-slate-400">
            <span>0</span>
            <span>100</span>
          </div>
        </div>
      </div>

      {/* 2. Mobile/Small Screen (Segmented Straight Progress) */}
      <div className="md:hidden w-full space-y-4 px-2 py-4 ">
        {/* Progress Text */}
        <div className="flex justify-between items-end">
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Progress</span>
            <span className="text-2xl font-black text-slate-600 leading-none">{Number(value.toFixed(1))}%</span>
          </div>
          <span className="text-[10px] font-bold text-slate-400">Target: 100%</span>
        </div>

        {/* The Segmented Bar (Straight Ticks) */}
        <div className="flex justify-between items-center gap-[2px] h-6 w-full">
          {Array.from({ length: ticks }).map((_, i) => {
            const isActive = i <= (value / 100) * (ticks - 1);
            return (
              <div
                key={i}
                className={`h-full w-full rounded-full transition-all duration-500 ${
                  isActive ? "bg-[#14B8A6]" : "bg-gray-200"
                }`}
                style={{ 
                  transitionDelay: `${i * 20}ms` // Adds a nice loading sequence effect
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  )
}
