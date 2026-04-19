import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'framer-motion';
import './index.css';
import { Play, Code, Activity, Terminal, Database, Loader2, CheckCircle2, XCircle, Sparkles, Plus, X, List, Cpu } from 'lucide-react';
import { ALGO_TEMPLATES } from './lib/templates';
import { executeCode } from './lib/piston';
import Visualizer from './components/Visualizer';

function App() {
  const [algorithms, setAlgorithms] = useState(ALGO_TEMPLATES);
  const [activeAlgo, setActiveAlgo] = useState('bubble_sort');
  const [sourceCode, setSourceCode] = useState(algorithms['bubble_sort'].code);
  const [inputStdin, setInputStdin] = useState('5\n50 40 30 20 10');
  
  const [output, setOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [execStatus, setExecStatus] = useState(null);
  
  // Custom Visualization States
  const [parsedVisualSteps, setParsedVisualSteps] = useState([]);
  
  // Analysis Tabs
  const [activeAnalysisTab, setActiveAnalysisTab] = useState('info'); // 'info' or 'steps'
  const [isGeneratingSteps, setIsGeneratingSteps] = useState(false);
  
  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAlgo, setNewAlgo] = useState({
      name: '', category: 'Sorting', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', desc: '', visType: 'sorting', algoSteps: ''
  });

  const getBoilerplate = (visType) => {
      if (visType === 'sorting' || visType === 'searching') {
          return `#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid printVisualFrame(const vector<int>& arr) {\n    cout << "[VISUAL] ";\n    for (int x : arr) cout << x << " ";\n    cout << "\\n";\n}\n\nint main() {\n    // Read input and output [VISUAL] array states to animate!\n    vector<int> arr = {50, 40, 30, 20, 10};\n    printVisualFrame(arr);\n    \n    // Do something...\n    arr[0] = 10; arr[4] = 50;\n    printVisualFrame(arr);\n    \n    return 0;\n}`;
      }
      return `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello World\\n";\n    return 0;\n}`;
  };

  // When algorithm changes, update the editor code
  useEffect(() => {
    setSourceCode(algorithms[activeAlgo].code);
    setOutput('');
    setExecStatus(null);
    setParsedVisualSteps([]);
    setActiveAnalysisTab('info');
    
    // reset input based on type roughly
    if (activeAlgo === 'dijkstra') setInputStdin('');
    else if (activeAlgo === 'binary_search') setInputStdin('10 67\n10 12 23 34 45 56 67 78 89 90');
    else setInputStdin('10\n45 23 78 12 56 89 34 67 90 10');
  }, [activeAlgo, algorithms]);

  const handleRunCode = async () => {
    setIsExecuting(true);
    setExecStatus(null);
    setOutput('Compiling via Wandbox API...\n\n');
    setParsedVisualSteps([]);
    
    const result = await executeCode(sourceCode, 'cpp', inputStdin);
    
    setIsExecuting(false);
    if (result.run) {
        let rawOutput = result.run.output || 'No output generated.';
        
        // Trace-Based Output Parsing
        const lines = rawOutput.split('\n');
        const visualSteps = [];
        const cleanLines = [];
        
        for (const line of lines) {
            if (line.startsWith('[VISUAL]')) {
                 const nums = line.replace('[VISUAL]', '').trim().split(/\s+/).map(Number).filter(n => !isNaN(n));
                 if (nums.length > 0) {
                     visualSteps.push({ array: nums });
                 }
            } else {
                 cleanLines.push(line);
            }
        }
        
        if (visualSteps.length > 0) {
            setParsedVisualSteps(visualSteps);
        }
        
        setOutput(cleanLines.join('\n'));
        setExecStatus(result.run.code === 0 ? 'success' : 'error');
    } else {
        setOutput('Failed to reach execution API.');
        setExecStatus('error');
    }
  };

  const handleGenerateAiSteps = async () => {
      let key = localStorage.getItem('gemini_api_key');
      if (!key) {
          key = prompt("Please enter your Gemini API Key to use AI generation (it will be saved locally):");
          if (!key) return;
          localStorage.setItem('gemini_api_key', key);
      }
      
      setIsGeneratingSteps(true);
      try {
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({
                  contents: [{ parts: [{ text: `Generate a highly concise, step-by-step plain English algorithmic formulation explaining this C++ code. Use clear bullet points or numbered steps. Maximum 100 words:\n\n${sourceCode}` }]}]
              })
          });
          const data = await response.json();
          if (data.error) throw new Error(data.error.message);
          
          const generatedText = data.candidates[0].content.parts[0].text;
          
          setAlgorithms(prev => ({
             ...prev,
             [activeAlgo]: { ...prev[activeAlgo], algoSteps: generatedText }
          }));
      } catch (err) {
          alert("AI Generation failed: " + err.message);
          localStorage.removeItem('gemini_api_key');
      }
      setIsGeneratingSteps(false);
  };

  const handleAddAlgo = () => {
      const id = newAlgo.name.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now();
      const n = {
          ...newAlgo,
          isCustom: true,
          code: getBoilerplate(newAlgo.visType)
      };
      setAlgorithms(prev => ({ ...prev, [id]: n }));
      setShowAddModal(false);
      setActiveAlgo(id);
      
      setNewAlgo({ name: '', category: 'Sorting', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', desc: '', visType: 'sorting', algoSteps: '' });
  };

  const algoData = algorithms[activeAlgo] || algorithms['bubble_sort'];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  return (
    <motion.div 
      className="app-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <AnimatePresence>
        {showAddModal && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
                <div style={{ maxHeight: '90vh', overflowY: 'auto', borderRadius: '16px' }}>
                <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="glass-panel" style={{ width: '600px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><Plus color="var(--accent-primary)" /> Add Custom Algorithm</h2>
                        <button className="btn-icon" onClick={() => setShowAddModal(false)}><X /></button>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Algorithm Name</label>
                            <input type="text" value={newAlgo.name} onChange={e => setNewAlgo({...newAlgo, name: e.target.value})} style={{ padding: '12px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', fontFamily: 'inherit' }} />
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Category</label>
                            <input type="text" value={newAlgo.category} onChange={e => setNewAlgo({...newAlgo, category: e.target.value})} style={{ padding: '12px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', fontFamily: 'inherit' }} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Time Complexity</label>
                            <input type="text" value={newAlgo.timeComplexity} onChange={e => setNewAlgo({...newAlgo, timeComplexity: e.target.value})} style={{ padding: '12px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', fontFamily: 'inherit' }} />
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Space Complexity</label>
                            <input type="text" value={newAlgo.spaceComplexity} onChange={e => setNewAlgo({...newAlgo, spaceComplexity: e.target.value})} style={{ padding: '12px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', fontFamily: 'inherit' }} />
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Hook Type</label>
                            <select value={newAlgo.visType} onChange={e => setNewAlgo({...newAlgo, visType: e.target.value})} style={{ padding: '12px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', fontFamily: 'inherit', outline: 'none' }}>
                                <option value="sorting">Array</option>
                                <option value="searching">Grid</option>
                                <option value="none">None</option>
                            </select>
                        </div>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Algorithm Description</label>
                        <input type="text" value={newAlgo.desc} onChange={e => setNewAlgo({...newAlgo, desc: e.target.value})} style={{ padding: '12px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', fontFamily: 'inherit' }} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Algorithm Steps (Optional Markdown)</label>
                        <textarea 
                            value={newAlgo.algoSteps} 
                            onChange={e => setNewAlgo({...newAlgo, algoSteps: e.target.value})} 
                            style={{ padding: '12px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', fontFamily: 'inherit', height: '100px', resize: 'vertical' }} 
                            placeholder="Step 1: Parse array...\nStep 2: Iterate..."
                        />
                    </div>

                    <button className="btn-primary" style={{ marginTop: '8px', padding: '16px' }} onClick={handleAddAlgo} disabled={!newAlgo.name}>Create Space</button>
                </motion.div>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.header variants={itemVariants} className="header glass-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.2)', padding: '10px', borderRadius: '12px', display: 'flex' }}>
              <Sparkles size={24} color="var(--accent-primary)" />
          </div>
          <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0, background: 'linear-gradient(45deg, #a78bfa, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Algorithm Design Playground
              </h1>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Interactive C++ Learning Environment</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary" 
            onClick={handleRunCode} 
            disabled={isExecuting}
            style={{ padding: '12px 24px', fontSize: '1rem' }}
          >
            {isExecuting ? <Loader2 size={18} className="spinner" style={{ animation: 'spin 1s linear infinite' }} /> : <Play size={18} fill="white" />} 
            {isExecuting ? 'Compiling...' : 'Run Code'}
          </motion.button>
        </div>
      </motion.header>

      {/* Sidebar */}
      <motion.aside variants={itemVariants} className="sidebar glass-panel">
        <div className="panel-header" style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Database size={18} color="var(--accent-tertiary)" /> Library</div>
          <button className="btn-icon" onClick={() => setShowAddModal(true)} style={{ padding: '4px' }}><Plus size={18} color="var(--accent-secondary)"/></button>
        </div>
        <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {Object.entries(algorithms).map(([id, algo]) => (
            <motion.div 
              key={id} 
              className={`algo-item ${activeAlgo === id ? 'active' : ''}`}
              onClick={() => setActiveAlgo(id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="algo-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  {algo.name} 
                  {algo.isCustom && <span style={{ fontSize: '0.6rem', padding: '2px 6px', background: 'var(--accent-primary)', borderRadius: '10px' }}>CUSTOM</span>}
              </div>
              <div className="algo-desc">{algo.category}</div>
            </motion.div>
          ))}
        </div>
      </motion.aside>

      {/* Code Editor */}
      <motion.section variants={itemVariants} className="editor glass-panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Code size={18} color="var(--accent-secondary)" /> {algoData.name}.cpp</div>
        </div>
        <div className="panel-content" style={{ padding: 0, overflow: 'hidden', borderRadius: '0 0 16px 16px' }}>
            <Editor
                height="100%"
                defaultLanguage="cpp"
                theme="vs-dark"
                value={sourceCode}
                onChange={(val) => setSourceCode(val)}
                options={{
                    minimap: { enabled: false },
                    fontSize: 15,
                    fontFamily: "'JetBrains Mono', monospace",
                    padding: { top: 20 },
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    cursorBlinking: "smooth",
                }}
            />
        </div>
      </motion.section>

      {/* Visualizer Panel */}
      <motion.section variants={itemVariants} className="visualizer glass-panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}><Activity size={18} color="var(--status-success)" /> Execution Visualizer</div>
          {algoData.isCustom && (
              <div style={{ fontSize: '0.8rem', color: 'var(--status-warning)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} /> Trace-Based Logic
              </div>
          )}
        </div>
        <div className="panel-content" style={{ padding: 0, overflow: 'hidden', borderRadius: '0 0 16px 16px', background: 'rgba(0,0,0,0.2)' }}>
           <Visualizer activeAlgo={activeAlgo} algoData={algoData} customSteps={parsedVisualSteps} />
        </div>
      </motion.section>

      {/* I/O Panel */}
      <motion.section variants={itemVariants} className="io-panel glass-panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Terminal size={18} color="var(--text-muted)" /> Standard I/O Console</div>
        </div>
        <div className="panel-content" style={{ display: 'flex', gap: '16px', overflow: 'hidden' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Input (stdin)</label>
              <textarea 
                  style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'var(--text-main)', padding: '12px', fontFamily: "'JetBrains Mono', monospace", resize: 'none', transition: 'border 0.3s', outline: 'none' }} 
                  value={inputStdin}
                  onChange={(e) => setInputStdin(e.target.value)}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Output (stdout)
                  {execStatus === 'success' && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><CheckCircle2 size={16} color="var(--status-success)" /></motion.div>}
                  {execStatus === 'error' && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><XCircle size={16} color="var(--status-error)" /></motion.div>}
              </label>
              <pre style={{ flex: 1, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: execStatus === 'error' ? 'var(--status-error)' : 'var(--text-main)', padding: '12px', fontFamily: "'JetBrains Mono', monospace", overflowY: 'auto', whiteSpace: 'pre-wrap', margin: 0, fontSize: '13px' }}>
                {output || '> Ready for execution'}
              </pre>
            </div>
        </div>
      </motion.section>

      {/* Analysis Panel */}
      <motion.section variants={itemVariants} className="analysis-panel glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="panel-header" style={{ padding: '0', display: 'flex' }}>
            <button 
                onClick={() => setActiveAnalysisTab('info')}
                style={{ flex: 1, borderRadius: '16px 0 0 0', padding: '16px', background: activeAnalysisTab === 'info' ? 'rgba(255,255,255,0.05)' : 'transparent', color: activeAnalysisTab === 'info' ? 'white' : 'var(--text-muted)', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' }}
            >
                <Sparkles size={16} color={activeAnalysisTab === 'info' ? "#FBBF24" : "var(--text-muted)"} /> Complexity info
            </button>
            <button 
                onClick={() => setActiveAnalysisTab('steps')}
                style={{ flex: 1, borderRadius: '0 16px 0 0', padding: '16px', background: activeAnalysisTab === 'steps' ? 'rgba(255,255,255,0.05)' : 'transparent', color: activeAnalysisTab === 'steps' ? 'white' : 'var(--text-muted)', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' }}
            >
                <List size={16} color={activeAnalysisTab === 'steps' ? "var(--accent-secondary)" : "var(--text-muted)"} /> Algorithm Steps
            </button>
        </div>
        
        <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeAnalysisTab === 'info' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
                  <div style={{ display: 'flex', gap: '16px' }}>
                      <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Time</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent-primary)', marginTop: '4px' }}>{algoData.timeComplexity}</div>
                      </div>
                      <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Space</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--status-success)', marginTop: '4px' }}>{algoData.spaceComplexity}</div>
                      </div>
                  </div>
                  <div style={{ flex: 1 }}></div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '12px' }}>
                    {algoData.desc || 'A custom algorithmic implementation designed dynamically by the user.'}
                  </div>
                </motion.div>
            )}
            
            {activeAnalysisTab === 'steps' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {algoData.algoSteps ? (
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.6', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '12px', overflowY: 'auto', flex: 1, whiteSpace: 'pre-wrap' }}>
                            {algoData.algoSteps}
                        </div>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', textAlign: 'center', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px' }}>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No algorithm steps specified.</div>
                            <button className="btn-primary" onClick={handleGenerateAiSteps} disabled={isGeneratingSteps}>
                                {isGeneratingSteps ? <Loader2 size={16} className="spinner" /> : <Cpu size={16} />} 
                                {isGeneratingSteps ? 'Analyzing...' : 'Generate with Google AI'}
                            </button>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
      </motion.section>
      
      {/* Keyframes for spinner */}
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </motion.div>
  );
}

export default App;
