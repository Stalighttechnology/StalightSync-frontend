import React, { useState, useRef, useEffect } from 'react';

type Position = { x: number; y: number };

const initialPositions: Record<string, Position> = {
  center: { x: 300, y: 300 },
  campus: { x: 300, y: 160 },
  students: { x: 300, y: 440 },
  analytics: { x: 130, y: 300 },
  companies: { x: 470, y: 300 },

  // Campus sub-nodes
  campus_faculties: { x: 210, y: 100 },
  campus_batches: { x: 300, y: 90 },
  campus_settings: { x: 390, y: 100 },

  // Students sub-nodes
  students_profiles: { x: 210, y: 500 },
  students_resumes: { x: 300, y: 510 },
  students_scores: { x: 390, y: 500 },

  // Analytics sub-nodes
  analytics_reports: { x: 70, y: 210 },
  analytics_trends: { x: 40, y: 300 },
  analytics_insights: { x: 70, y: 390 },

  // Companies sub-nodes
  companies_jobs: { x: 530, y: 210 },
  companies_candidates: { x: 560, y: 270 },
  companies_interviews: { x: 560, y: 330 },
  companies_offers: { x: 530, y: 390 },
};

const getChildrenOf = (nodeId: string) => {
  if (nodeId === 'center') return ['campus', 'students', 'analytics', 'companies'];
  if (nodeId === 'campus') return ['campus_faculties', 'campus_batches', 'campus_settings'];
  if (nodeId === 'students') return ['students_profiles', 'students_resumes', 'students_scores'];
  if (nodeId === 'analytics') return ['analytics_reports', 'analytics_trends', 'analytics_insights'];
  if (nodeId === 'companies') return ['companies_jobs', 'companies_candidates', 'companies_interviews', 'companies_offers'];
  return [];
};

const subNodeLabels: Record<string, string> = {
  campus_faculties: 'Faculties', campus_batches: 'Batches', campus_settings: 'Settings',
  students_profiles: 'Profiles', students_resumes: 'Resumes', students_scores: 'Scores',
  analytics_reports: 'Reports', analytics_trends: 'Trends', analytics_insights: 'Insights',
  companies_jobs: 'Jobs', companies_candidates: 'Candidates', companies_interviews: 'Interviews', companies_offers: 'Offers'
};

const Thread = ({ from, to, color = '#CBD5E1', active }: { from: Position; to: Position; color?: string; active?: boolean }) => {
  const dx = to.x - from.x;
  const path = `M ${from.x} ${from.y} C ${from.x + dx * 0.5} ${from.y}, ${from.x + dx * 0.5} ${to.y}, ${to.x} ${to.y}`;
  return <path d={path} stroke={active ? '#818CF8' : color} strokeWidth={active ? 4 : 2} fill="none" className="transition-colors duration-300" />;
};

const AuthIllustration: React.FC = () => {
  const [activeNode, setActiveNode] = useState<string>('companies');
  const [positions, setPositions] = useState<Record<string, Position>>(initialPositions);
  
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });
  const [hasDragged, setHasDragged] = useState(false);
  
  const svgRef = useRef<SVGSVGElement>(null);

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
    const nodePos = positions[nodeId];
    setDragOffset({
      x: pt.x - nodePos.x,
      y: pt.y - nodePos.y
    });
    setDraggingNode(nodeId);
    setHasDragged(false);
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
      
      // Move all direct children
      const children = getChildrenOf(draggingNode);
      children.forEach(child => {
        if (nextPos[child]) {
           nextPos[child] = { x: nextPos[child].x + dx, y: nextPos[child].y + dy };
        }
      });
      
      // If moving center, also move grand-children
      if (draggingNode === 'center') {
          children.forEach(child => {
              const grandChildren = getChildrenOf(child);
              grandChildren.forEach(gc => {
                  if (nextPos[gc]) {
                      nextPos[gc] = { x: nextPos[gc].x + dx, y: nextPos[gc].y + dy };
                  }
              });
          });
      }
      
      return nextPos;
    });
    setHasDragged(true);
  };

  const handlePointerUp = (e: React.PointerEvent, nodeId: string) => {
    if (draggingNode) {
      setDraggingNode(null);
      e.currentTarget.releasePointerCapture(e.pointerId);
      if (!hasDragged && ['campus', 'students', 'analytics', 'companies'].includes(nodeId)) {
        setActiveNode(activeNode === nodeId ? '' : nodeId);
      }
    }
  };

  // Rubberband physics: Spring back to initial positions when let go
  useEffect(() => {
    if (draggingNode) return;

    let animationFrameId: number;

    const springBack = () => {
      setPositions(prev => {
        let needsUpdate = false;
        const next = { ...prev };

        for (const key in next) {
          const target = initialPositions[key];
          const current = next[key];
          
          // Only process nodes that exist in initialPositions
          if (!target) continue;

          const dx = target.x - current.x;
          const dy = target.y - current.y;

          if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            needsUpdate = true;
            // 0.15 is the spring elasticity factor. Lower = slower, Higher = faster snap.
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
  }, [draggingNode]);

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

  return (
    <svg
      ref={svgRef}
      className="relative z-10 w-[100%] max-w-[600px] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.15)] select-none"
      viewBox="0 0 600 600"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ fontFamily: 'Inter, system-ui, sans-serif', touchAction: 'none' }}
      overflow="visible"
      onPointerMove={handlePointerMove}
    >
      {/* Background card (decorative) */}
      <rect x="20" y="40" width="560" height="520" rx="24" fill="white" stroke="#E2E8F0" strokeWidth="1" className="pointer-events-none" />
      
      {/* Title */}
      <text x="300" y="90" fill="#0F172A" fontSize="22" fontWeight="800" textAnchor="middle" className="pointer-events-none">Stalight Sync Architecture</text>
      <text x="300" y="115" fill="#64748B" fontSize="14" fontWeight="500" textAnchor="middle" className="pointer-events-none">Drag any node like a thread!</text>

      {/* Main Threads */}
      <Thread from={positions.center} to={positions.campus} active={activeNode === 'campus'} />
      <Thread from={positions.center} to={positions.students} active={activeNode === 'students'} />
      <Thread from={positions.center} to={positions.analytics} active={activeNode === 'analytics'} />
      <Thread from={positions.center} to={positions.companies} active={activeNode === 'companies'} />

      {/* Active Branch Sub-Threads */}
      {activeNode && getChildrenOf(activeNode).map(child => (
        <Thread key={`line-${child}`} from={positions[activeNode]} to={positions[child]} color="#A5B4FC" />
      ))}

      {/* Central Node */}
      <g className="cursor-grab active:cursor-grabbing" onPointerDown={(e) => handlePointerDown(e, 'center')} onPointerUp={(e) => handlePointerUp(e, 'center')}>
        <circle cx={positions.center.x} cy={positions.center.y} r="50" fill="#EDE9FE" opacity="0.6" className="pointer-events-none" />
        <circle cx={positions.center.x} cy={positions.center.y} r="40" fill="#7C3AED" className="hover:fill-[#6D28D9] transition-colors" />
        <text x={positions.center.x} y={positions.center.y + 6} fill="white" fontSize="16" fontWeight="bold" textAnchor="middle" className="pointer-events-none">SYNC</text>
      </g>

      {/* Main Nodes */}
      {[
        { id: 'campus', label: 'Campus', color: '#818CF8' },
        { id: 'students', label: 'Students', color: '#818CF8' },
        { id: 'analytics', label: 'Analytics', color: '#F59E0B' },
        { id: 'companies', label: 'Companies', color: '#10B981' }
      ].map(node => {
        const isActive = activeNode === node.id;
        const pos = positions[node.id];
        return (
          <g 
            key={node.id}
            className="cursor-grab active:cursor-grabbing" 
            onPointerDown={(e) => handlePointerDown(e, node.id)}
            onPointerUp={(e) => handlePointerUp(e, node.id)}
          >
            <rect 
              x={pos.x - 50} 
              y={pos.y - 15} 
              width={100} 
              height={30} 
              rx={15} 
              fill={isActive ? '#EEF2FF' : 'white'} 
              stroke={isActive ? '#6366F1' : '#E2E8F0'} 
              strokeWidth="2" 
              className="transition-colors shadow-sm hover:shadow-md" 
            />
            <text x={pos.x} y={pos.y + 4} fill={isActive ? '#4F46E5' : '#1E293B'} fontSize="12" fontWeight="700" textAnchor="middle" className="pointer-events-none select-none">{node.label}</text>
            <circle cx={pos.x + 35} cy={pos.y} r="4" fill={node.color} className="pointer-events-none" />
          </g>
        );
      })}

      {/* Sub-Nodes (Only render if active) */}
      {activeNode && getChildrenOf(activeNode).map(childId => {
        const pos = positions[childId];
        return (
          <g 
            key={childId}
            className="cursor-grab active:cursor-grabbing animate-fade-in" 
            onPointerDown={(e) => handlePointerDown(e, childId)}
            onPointerUp={(e) => handlePointerUp(e, childId)}
          >
            <rect 
              x={pos.x - 40} 
              y={pos.y - 12} 
              width={80} 
              height={24} 
              rx={12} 
              fill="#F8FAFC" 
              stroke="#818CF8" 
              strokeWidth="1" 
              className="shadow-sm"
            />
            <text x={pos.x} y={pos.y + 3} fill="#4F46E5" fontSize="10" fontWeight="600" textAnchor="middle" className="pointer-events-none select-none">
              {subNodeLabels[childId]}
            </text>
          </g>
        );
      })}

      <style>{`
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </svg>
  );
};

export default AuthIllustration;
