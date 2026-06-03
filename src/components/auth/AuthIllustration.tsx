import React, { useState, useRef, useEffect } from 'react';

type Position = { x: number; y: number };

const stages = [
  {
    id: 'resume',
    label: 'Resume Prep',
    color: '#F43F5E',
    subNodes: [
      { id: 'resume_templates', label: 'Templates' },
      { id: 'resume_ats', label: 'ATS Score' },
      { id: 'resume_keywords', label: 'Keywords' },
      { id: 'resume_verbs', label: 'Action Verbs' },
      { id: 'resume_cover', label: 'Cover Letter' },
      { id: 'resume_format', label: 'Formatting' }
    ]
  },
  {
    id: 'aptitude',
    label: 'Aptitude Tests',
    color: '#F59E0B',
    subNodes: [
      { id: 'apt_quant', label: 'Quant' },
      { id: 'apt_logical', label: 'Logical' },
      { id: 'apt_verbal', label: 'Verbal' },
      { id: 'apt_data', label: 'Data Interp.' },
      { id: 'apt_puzzles', label: 'Puzzles' },
      { id: 'apt_spatial', label: 'Spatial' }
    ]
  },
  {
    id: 'skills',
    label: 'Skill Building',
    color: '#8B5CF6',
    subNodes: [
      { id: 'skills_coding', label: 'Coding' },
      { id: 'skills_comm', label: 'Comm' },
      { id: 'skills_domain', label: 'Domain' },
      { id: 'skills_projects', label: 'Projects' },
      { id: 'skills_sys', label: 'System Design' },
      { id: 'skills_soft', label: 'Soft Skills' }
    ]
  },
  {
    id: 'interviews',
    label: 'Mock Interviews',
    color: '#10B981',
    subNodes: [
      { id: 'int_ai', label: 'AI Mock' },
      { id: 'int_voice', label: 'Voice Check' },
      { id: 'int_feedback', label: 'Feedback' },
      { id: 'int_confidence', label: 'Confidence' },
      { id: 'int_body', label: 'Body Language' },
      { id: 'int_behav', label: 'Behavioral' }
    ]
  }
];

const getStagePositions = (stageIndex: number) => {
  const stage = stages[stageIndex];
  const pos: Record<string, Position> = { center: { x: 300, y: 300 } };
  const numNodes = stage.subNodes.length;
  
  stage.subNodes.forEach((node, i) => {
    // Distribute evenly around a circle, starting from top (-90 degrees)
    const angle = (Math.PI * 2 * i) / numNodes - Math.PI / 2;
    const r = 160; // radius
    pos[node.id] = {
      x: 300 + Math.cos(angle) * r,
      y: 300 + Math.sin(angle) * r
    };
  });
  return pos;
};

const Thread = ({ from, to, color = '#CBD5E1' }: { from: Position; to: Position; color?: string }) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  // A slight curve based on the distance
  const path = `M ${from.x} ${from.y} Q ${from.x + dx * 0.5} ${from.y - 20}, ${to.x} ${to.y}`;
  return <path d={path} stroke={color} strokeWidth={3} fill="none" className="transition-colors duration-500" />;
};

const AuthIllustration: React.FC = () => {
  const [stageIndex, setStageIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const [positions, setPositions] = useState<Record<string, Position>>(getStagePositions(0));
  
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });
  const [hasDragged, setHasDragged] = useState(false);
  
  const svgRef = useRef<SVGSVGElement>(null);

  // Auto-advance stages every 3.5 seconds if not interacting
  useEffect(() => {
    if (isInteracting || draggingNode) return;
    
    const interval = setInterval(() => {
      setStageIndex(prev => (prev + 1) % stages.length);
    }, 3500);
    
    return () => clearInterval(interval);
  }, [isInteracting, draggingNode]);

  // When stage changes, smoothly update target positions
  useEffect(() => {
    setPositions(prev => {
      const targets = getStagePositions(stageIndex);
      // Keep center node at its current dragged position, only update subnodes
      return { ...targets, center: prev.center || targets.center };
    });
  }, [stageIndex]);

  const getSVGPoint = (e: React.PointerEvent | PointerEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const svg = svgRef.current;
    const point = new DOMPoint(e.clientX, e.clientY);
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const transformed = point.matrixTransform(ctm.inverse());
      return { x: transformed.x, y: transformed.y };
    }
    return { x: 0, y: 0 };
  };

  const handlePointerDown = (e: React.PointerEvent, nodeId: string) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getSVGPoint(e);
    const nodePos = positions[nodeId] || { x: 300, y: 300 };
    setDragOffset({
      x: pt.x - nodePos.x,
      y: pt.y - nodePos.y
    });
    setDraggingNode(nodeId);
    setHasDragged(false);
    setIsInteracting(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingNode) return;
    const pt = getSVGPoint(e);
    const newX = pt.x - dragOffset.x;
    const newY = pt.y - dragOffset.y;
    
    setPositions(prev => {
      const dx = newX - prev[draggingNode].x;
      const dy = newY - prev[draggingNode].y;
      
      const nextPos = { ...prev };
      nextPos[draggingNode] = { x: newX, y: newY };
      
      // Move all direct children if dragging center
      if (draggingNode === 'center') {
        const stage = stages[stageIndex];
        stage.subNodes.forEach(child => {
          if (nextPos[child.id]) {
             nextPos[child.id] = { x: nextPos[child.id].x + dx, y: nextPos[child.id].y + dy };
          }
        });
      }
      
      return nextPos;
    });
    setHasDragged(true);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (draggingNode) {
      setDraggingNode(null);
      e.currentTarget.releasePointerCapture(e.pointerId);
      
      // Delay releasing interaction so auto-play doesn't snap immediately
      setTimeout(() => setIsInteracting(false), 2000);
    }
  };

  // Rubberband physics: Spring back to target initial positions when let go
  useEffect(() => {
    if (draggingNode) return;

    let animationFrameId: number;

    const springBack = () => {
      setPositions(prev => {
        let needsUpdate = false;
        const next = { ...prev };
        const targetPositions = getStagePositions(stageIndex);

        for (const key in next) {
          const target = targetPositions[key];
          const current = next[key];
          
          if (!target) continue;

          const dx = target.x - current.x;
          const dy = target.y - current.y;

          if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            needsUpdate = true;
            next[key] = {
              x: current.x + dx * 0.15,
              y: current.y + dy * 0.15
            };
          } else {
            next[key] = { x: target.x, y: target.y };
          }
        }

        if (needsUpdate) {
          animationFrameId = requestAnimationFrame(springBack);
        }
        return next;
      });
    };

    animationFrameId = requestAnimationFrame(springBack);
    return () => cancelAnimationFrame(animationFrameId);
  }, [draggingNode, stageIndex]);

  // Prevent default scrolling on mobile when dragging nodes
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const preventScroll = (e: TouchEvent) => {
      if (draggingNode) e.preventDefault();
    };
    svg.addEventListener('touchmove', preventScroll, { passive: false });
    return () => svg.removeEventListener('touchmove', preventScroll);
  }, [draggingNode]);

  const currentStage = stages[stageIndex];
  const centerPos = positions.center || { x: 300, y: 300 };

  return (
    <svg
      ref={svgRef}
      className="relative z-10 w-[100%] max-w-[600px] object-contain drop-shadow-2xl select-none"
      viewBox="0 0 600 600"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ fontFamily: 'Inter, system-ui, sans-serif', touchAction: 'none' }}
      overflow="visible"
      onPointerMove={handlePointerMove}
      onMouseLeave={() => setIsInteracting(false)}
    >
      <defs>
        {/* Soft Drop Shadow for nodes */}
        <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#0F172A" floodOpacity="0.08" />
        </filter>
        
        {/* Glow effect for active elements */}
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>

        {/* Central Node Gradient */}
        <linearGradient id="center-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={currentStage.color} />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Subtle Grid Pattern for background */}
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#F1F5F9" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Premium Background Card */}
      <rect x="10" y="30" width="580" height="540" rx="32" fill="white" className="pointer-events-none" />
      <rect x="10" y="30" width="580" height="540" rx="32" fill="url(#grid)" className="pointer-events-none opacity-60" />
      <rect x="10" y="30" width="580" height="540" rx="32" fill="none" stroke="#E2E8F0" strokeWidth="1" className="pointer-events-none" />
      
      {/* Title */}
      <g className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <text x="300" y="85" fill="#0F172A" fontSize="24" fontWeight="800" textAnchor="middle" className="pointer-events-none tracking-tight">Placement Prep Journey</text>
        <text x="300" y="110" fill="#64748B" fontSize="14" fontWeight="500" textAnchor="middle" className="pointer-events-none">Drag the nodes to explore the roadmap</text>
      </g>

      {/* Progress indicators */}
      <g transform="translate(240, 530)">
        {stages.map((s, i) => (
          <circle 
            key={`dot-${i}`} 
            cx={i * 40} cy={0} r={i === stageIndex ? 5 : 4} 
            fill={i === stageIndex ? s.color : '#CBD5E1'} 
            className="transition-all duration-500 ease-in-out" 
          />
        ))}
      </g>

      {/* Sub-Threads for Current Stage */}
      {currentStage.subNodes.map(child => {
        const childPos = positions[child.id] || { x: 300, y: 300 };
        return (
          <g key={`line-${child.id}`} className="animate-draw-line">
            <Thread from={centerPos} to={childPos} color={currentStage.color} />
          </g>
        );
      })}

      {/* Sub-Nodes for Current Stage */}
      {currentStage.subNodes.map((child, i) => {
        const pos = positions[child.id] || { x: 300, y: 300 };
        const delay = `${i * 0.1}s`;
        return (
          <g 
            key={child.id}
            className="cursor-grab active:cursor-grabbing animate-pop-in" 
            style={{ animationDelay: delay }}
            onPointerDown={(e) => handlePointerDown(e, child.id)}
            onPointerUp={handlePointerUp}
          >
            {/* Pill Background with sleek shadow */}
            <rect 
              x={pos.x - 55} 
              y={pos.y - 18} 
              width={110} 
              height={36} 
              rx={18} 
              fill="white" 
              stroke="#E2E8F0" 
              strokeWidth="1.5" 
              filter="url(#soft-shadow)"
              className="transition-all duration-300 hover:stroke-slate-300"
            />
            {/* Color Accent dot */}
            <circle cx={pos.x - 40} cy={pos.y} r="4" fill={currentStage.color} className="pointer-events-none" />
            
            <text x={pos.x + 4} y={pos.y + 4} fill="#1E293B" fontSize="12" fontWeight="600" textAnchor="middle" className="pointer-events-none select-none tracking-wide">
              {child.label}
            </text>
          </g>
        );
      })}

      {/* Central Node */}
      <g className="cursor-grab active:cursor-grabbing animate-float" onPointerDown={(e) => handlePointerDown(e, 'center')} onPointerUp={handlePointerUp}>
        {/* Pulsing rings */}
        <circle cx={centerPos.x} cy={centerPos.y} r="65" fill={currentStage.color} opacity="0.05" className="pointer-events-none animate-pulse-ring" />
        <circle cx={centerPos.x} cy={centerPos.y} r="55" fill={currentStage.color} opacity="0.1" className="pointer-events-none" />
        
        {/* Main Center Sphere */}
        <circle cx={centerPos.x} cy={centerPos.y} r="45" fill="url(#center-grad)" filter="url(#glow)" className="transition-all duration-500" />
        
        {/* Multiline text for center node */}
        {currentStage.label.split(' ').map((word, i) => (
          <text 
            key={`${stageIndex}-${i}`} 
            x={centerPos.x} 
            y={centerPos.y + (i === 0 ? -6 : 12)} 
            fill="white" 
            fontSize="14" 
            fontWeight="700" 
            textAnchor="middle" 
            className="pointer-events-none animate-fade-in tracking-wider"
          >
            {word}
          </text>
        ))}
      </g>

      <style>{`
        .animate-pop-in {
          animation: popIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out both;
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
        .animate-pulse-ring {
          animation: pulseRing 2.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
          transform-origin: center;
        }
        .animate-draw-line {
          animation: drawLine 0.6s ease-out both;
        }
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.8) translateY(15px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
          100% { transform: translateY(0px); }
        }
        @keyframes pulseRing {
          0% { transform: scale(0.85); opacity: 0.15; }
          70% { transform: scale(1.15); opacity: 0; }
          100% { transform: scale(1.2); opacity: 0; }
        }
        @keyframes drawLine {
          from { opacity: 0; stroke-dasharray: 0 500; }
          to { opacity: 1; stroke-dasharray: 500 0; }
        }
      `}</style>
    </svg>
  );
};

export default AuthIllustration;
