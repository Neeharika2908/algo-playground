import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, SkipBack, SkipForward, FastForward, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateBubbleSortSteps, generateMergeSortSteps, generateBinarySearchSteps, generateDijkstraSteps } from '../lib/visualizations';

function Visualizer({ activeAlgo, algoData, customSteps }) {
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(300); // slightly slower default for trace execution visibility

  const timerRef = useRef(null);

  // Auto-generate steps for predefined algorithms
  useEffect(() => {
    setIsPlaying(false);
    setCurrentStep(0);

    if (algoData?.isCustom) return;

    let genSteps = [];
    if (activeAlgo === 'bubble_sort') {
      const arr = [45, 23, 78, 12, 56, 89, 34, 67, 90, 10];
      genSteps = generateBubbleSortSteps(arr);
    } else if (activeAlgo === 'merge_sort') {
      const arr = [45, 23, 78, 12, 56, 89, 34, 67, 90, 10];
      genSteps = generateMergeSortSteps(arr);
    } else if (activeAlgo === 'binary_search') {
      const arr = [10, 12, 23, 34, 45, 56, 67, 78, 89, 90];
      genSteps = generateBinarySearchSteps(arr, 67);
    } else if (activeAlgo === 'dijkstra') {
      genSteps = generateDijkstraSteps();
    }
    setSteps(genSteps);
  }, [activeAlgo, algoData]);

  // Sync custom step traces generated after execution
  useEffect(() => {
    if (algoData?.isCustom) {
      setSteps(customSteps || []);
      setCurrentStep(0);
      setIsPlaying(false);
    }
  }, [customSteps, algoData]);

  useEffect(() => {
    if (isPlaying && currentStep < steps.length - 1) {
      timerRef.current = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, speed);
    } else if (currentStep >= steps.length - 1) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timerRef.current);
  }, [isPlaying, currentStep, steps, speed]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const stop = () => { setIsPlaying(false); setCurrentStep(0); };
  const stepBack = () => { setIsPlaying(false); setCurrentStep(p => Math.max(0, p - 1)); };
  const stepForward = () => { setIsPlaying(false); setCurrentStep(p => Math.min(steps.length - 1, p + 1)); };

  const current = steps[currentStep];

  const renderVisuals = () => {
    if (algoData?.isCustom && steps.length === 0) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '16px' }}>
          <Info size={32} color="var(--accent-primary)" opacity={0.6} />
          <div style={{ maxWidth: '300px', textAlign: 'center', lineHeight: '1.5', fontSize: '0.95rem' }}>
            Click <strong>Run Code</strong>. The visualizer will play back any arrays printed via standard output starting with <code>[VISUAL]</code>.
          </div>
        </div>
      );
    }

    if (!current) return <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Loading frames...</div>;

    const activeType = algoData?.isCustom ? algoData.visType : activeAlgo;

    if (activeType === 'bubble_sort' || activeType === 'merge_sort' || activeType === 'sorting') {
      const maxVal = Math.max(...current.array, 1); // fallback to 1 to avoid NaN division
      return (
        <div style={{ display: 'flex', alignItems: 'flex-end', height: '100%', gap: '6px', padding: '24px 20px 40px' }}>
          <AnimatePresence>
            {current.array.map((val, idx) => {
              let color = 'white';
              let isSpecial = false;
              if (activeAlgo === 'bubble_sort') {
                if (current.active?.includes(idx)) { color = 'var(--accent-primary)'; isSpecial = true; }
                else if (current.sorted?.includes(idx)) { color = 'var(--status-success)'; isSpecial = true; }
              } else if (!algoData?.isCustom) {
                if (current.active?.includes(idx)) { color = 'var(--accent-secondary)'; isSpecial = true; }
                else if (current.comparing?.includes(idx)) { color = 'var(--status-warning)'; isSpecial = true; }
              } else {
                // For custom sorting, just style them dynamically based on changing values if we wanted to
                color = 'var(--accent-tertiary)';
              }
              return (
                <motion.div
                  key={`${idx}-${algoData?.isCustom ? idx : (activeAlgo === 'bubble_sort' ? val : idx)}`}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  style={{
                    flex: 1,
                    height: `${(val / maxVal) * 100}%`,
                    background: color,
                    borderRadius: '8px 8px 0 0',
                    position: 'relative',
                    display: 'flex', justifyContent: 'center',
                    boxShadow: isSpecial ? `0 0 15px ${color}` : 'none'
                  }}
                >
                  <span style={{ position: 'absolute', bottom: '-28px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', transform: isSpecial ? 'scale(1.1)' : 'scale(1)', transition: 'all 0.2s ease' }}>{val}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      );
    }

    if (activeType === 'binary_search' || activeType === 'searching') {
      return (
        <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: '12px', padding: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <AnimatePresence>
            {current.array.map((val, idx) => {
              let bgColor = 'rgba(255,255,255,0.05)';
              let borderColor = 'rgba(255,255,255,0.1)';
              let scale = 1;
              let isFound = false;

              if (!algoData?.isCustom) {
                if (idx >= current.l && idx <= current.r) {
                  bgColor = 'rgba(255,255,255,0.15)';
                  borderColor = 'rgba(255,255,255,0.3)';
                }
                if (idx === current.m) {
                  borderColor = 'var(--accent-primary)';
                  bgColor = 'rgba(99, 102, 241, 0.2)';
                  scale = 1.1;
                }
                if (idx === current.found) {
                  bgColor = 'rgba(16, 185, 129, 0.2)';
                  borderColor = 'var(--status-success)';
                  scale = 1.2;
                  isFound = true;
                }
              }

              return (
                <motion.div
                  key={idx}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: scale }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  style={{
                    width: '48px', height: '48px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: bgColor,
                    border: `2px solid ${borderColor}`,
                    borderRadius: '12px',
                    fontWeight: isFound || (!algoData?.isCustom && idx === current.m) ? 700 : 500,
                    boxShadow: isFound ? '0 0 20px rgba(16,185,129,0.4)' : ((!algoData?.isCustom && idx === current.m) ? '0 0 15px rgba(99,102,241,0.4)' : 'none')
                  }}
                >
                  {val}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      );
    }

    if (activeType === 'dijkstra') {
      return (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', padding: '24px', gap: '24px', justifyContent: 'center' }}
        >
          <div style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-primary)' }}></span>
            Distances from Node 0
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {current.dist?.map((d, i) => {
              const isActive = current.activeNode === i;
              const isVisited = current.visited.includes(i);
              let bg = 'rgba(255,255,255,0.05)';
              let border = '1px solid rgba(255,255,255,0.1)';
              if (isActive) { bg = 'var(--accent-primary)'; border = '1px solid var(--accent-primary)'; }
              else if (isVisited) { bg = 'rgba(16,185,129,0.1)'; border = '1px solid var(--status-success)'; }

              return (
                <motion.div
                  key={i}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0, scale: isActive ? 1.1 : 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  style={{
                    padding: '16px',
                    background: bg,
                    border: border,
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    minWidth: '80px',
                    boxShadow: isActive ? '0 0 20px rgba(99,102,241,0.4)' : (isVisited ? '0 0 10px rgba(16,185,129,0.2)' : 'none')
                  }}
                >
                  <span style={{ fontSize: '0.8rem', color: isActive ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)' }}>Node {i}</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700, color: isActive ? 'white' : (isVisited ? 'var(--status-success)' : 'var(--text-main)') }}>{d === 99 ? '∞' : d}</span>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      );
    }

    if (activeType === 'none') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          Execution Trace Data Not Displayable.
        </div>
      );
    }

    return null;
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, position: 'relative' }}>
        {renderVisuals()}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '16px', background: 'rgba(0,0,0,0.3)', borderTop: '1px solid var(--border-color)', gap: '16px', backdropFilter: 'blur(10px)' }}>
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} className="btn-icon" onClick={stepBack} disabled={currentStep === 0 || steps.length === 0}><SkipBack size={20} /></motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          className="btn-primary"
          onClick={togglePlay}
          disabled={steps.length === 0}
          style={{ padding: '12px', borderRadius: '50%', width: '48px', height: '48px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          {isPlaying ? <Square size={20} fill="white" /> : <Play size={20} fill="white" style={{ marginLeft: '4px' }} />}
        </motion.button>
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} className="btn-icon" onClick={stepForward} disabled={currentStep >= steps.length - 1 || steps.length === 0}><SkipForward size={20} /></motion.button>
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} className="btn-icon" onClick={stop} disabled={steps.length === 0}><Square size={20} /></motion.button>

        <div style={{ width: '1px', height: '32px', background: 'var(--border-color)', margin: '0 12px' }}></div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '20px' }}>
          <FastForward size={16} color="var(--text-muted)" />
          <input
            type="range"
            min="10" max="1000" step="10"
            value={1010 - speed}
            onChange={(e) => setSpeed(1010 - parseInt(e.target.value))}
            style={{
              width: '120px',
              accentColor: 'var(--accent-primary)',
              cursor: 'pointer'
            }}
          />
        </div>

        <div style={{ position: 'absolute', right: '16px', fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>
          Frame {steps.length > 0 ? currentStep + 1 : 0} / {steps.length}
        </div>
      </div>
    </div>
  );
}

export default Visualizer;
