import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LEVEL_MAP, GAME_SPEED_MS, QUESTIONS } from './constants';
import { Position, GameStatus, Ghost, Question, DIRECTIONS } from './types';
import { QuestionModal } from './components/QuestionModal';
import { Controls } from './components/Controls';
import { Play, RotateCcw, Trophy, Skull } from 'lucide-react';

// Helpers
const getInitialState = () => {
  const walls: Position[] = [];
  const pellets: Position[] = [];
  let playerStart: Position = { x: 1, y: 1 };
  const ghostsStart: Ghost[] = [];
  
  // Parse map
  LEVEL_MAP.forEach((row, y) => {
    row.split('').forEach((char, x) => {
      if (char === '#') walls.push({ x, y });
      if (char === 'o') pellets.push({ x, y });
      if (char === 'P') playerStart = { x, y };
      if (char === 'G') {
         ghostsStart.push({ 
           id: ghostsStart.length, 
           pos: { x, y }, 
           color: ghostsStart.length === 0 ? 'text-red-500' : 'text-pink-500', 
           dir: DIRECTIONS.UP 
         });
      }
    });
  });

  return { walls, pellets, playerStart, ghostsStart };
};

const MapData = getInitialState();

export default function App() {
  const [gameState, setGameState] = useState<GameStatus>(GameStatus.MENU);
  const [playerPos, setPlayerPos] = useState<Position>(MapData.playerStart);
  const [currentDir, setCurrentDir] = useState<Position>(DIRECTIONS.STOP);
  const [nextDir, setNextDir] = useState<Position>(DIRECTIONS.STOP);
  const [ghosts, setGhosts] = useState<Ghost[]>(MapData.ghostsStart);
  const [pellets, setPellets] = useState<Position[]>(MapData.pellets);
  const [score, setScore] = useState(0);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  
  // Refs for loop
  const playerPosRef = useRef(playerPos);
  const ghostsRef = useRef(ghosts);
  const gameStateRef = useRef(gameState);
  const nextDirRef = useRef(nextDir);
  const currentDirRef = useRef(currentDir);
  
  // Sync refs
  useEffect(() => { playerPosRef.current = playerPos; }, [playerPos]);
  useEffect(() => { ghostsRef.current = ghosts; }, [ghosts]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { nextDirRef.current = nextDir; }, [nextDir]);
  useEffect(() => { currentDirRef.current = currentDir; }, [currentDir]);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStateRef.current !== GameStatus.PLAYING) return;
      
      switch (e.key) {
        case 'ArrowUp': setNextDir(DIRECTIONS.UP); break;
        case 'ArrowDown': setNextDir(DIRECTIONS.DOWN); break;
        case 'ArrowLeft': setNextDir(DIRECTIONS.LEFT); break;
        case 'ArrowRight': setNextDir(DIRECTIONS.RIGHT); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const startGame = () => {
    setPlayerPos(MapData.playerStart);
    setGhosts(MapData.ghostsStart);
    setPellets(MapData.pellets);
    setCurrentDir(DIRECTIONS.STOP);
    setNextDir(DIRECTIONS.STOP);
    setScore(0);
    setGameState(GameStatus.PLAYING);
  };

  const checkCollision = (pos: Position, obstacles: Position[]) => {
    return obstacles.some(obs => obs.x === pos.x && obs.y === pos.y);
  };

  const getNextPosition = (current: Position, dir: Position) => {
    return { x: current.x + dir.x, y: current.y + dir.y };
  };

  // Game Loop
  useEffect(() => {
    const loop = setInterval(() => {
      if (gameStateRef.current !== GameStatus.PLAYING) return;

      // 1. Determine Player Movement
      let targetDir = nextDirRef.current;
      let nextPos = getNextPosition(playerPosRef.current, targetDir);

      // If next direction is blocked, try to continue current direction
      if (checkCollision(nextPos, MapData.walls)) {
        targetDir = currentDirRef.current;
        nextPos = getNextPosition(playerPosRef.current, targetDir);
      } else {
        // We can turn, so update current direction
        setCurrentDir(targetDir);
      }

      // If current direction is also blocked, stop
      if (checkCollision(nextPos, MapData.walls)) {
        nextPos = playerPosRef.current;
      }

      // 2. Move Player
      setPlayerPos(nextPos);

      // 3. Check Pellet Collision (Objectives)
      const pelletIndex = pellets.findIndex(p => p.x === nextPos.x && p.y === nextPos.y);
      if (pelletIndex !== -1) {
        // Trigger Question
        setGameState(GameStatus.PAUSED_FOR_QUESTION);
        // Randomly pick a question (or sequential, but random is more replayable)
        const randomQ = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
        setActiveQuestion(randomQ);
        // We don't remove pellet yet; only on correct answer
      }

      // 4. Ghost AI (Simple)
      // Only move ghosts every other tick to make them slower, or move them every tick but with worse pathfinding
      // Let's move them every tick but random directions at intersections
      const newGhosts = ghostsRef.current.map(ghost => {
        const validMoves = [DIRECTIONS.UP, DIRECTIONS.DOWN, DIRECTIONS.LEFT, DIRECTIONS.RIGHT].filter(d => {
           // Don't reverse immediately if possible (simple heuristic)
           if (d.x === -ghost.dir.x && d.y === -ghost.dir.y) return false;
           return !checkCollision(getNextPosition(ghost.pos, d), MapData.walls);
        });
        
        // If dead end (only reverse available), add it back
        if (validMoves.length === 0) {
           validMoves.push({ x: -ghost.dir.x, y: -ghost.dir.y });
        }

        // Simple tracking: Filter moves that decrease Manhattan distance to player
        const trackingMoves = validMoves.filter(d => {
           const nextGhostPos = getNextPosition(ghost.pos, d);
           const currentDist = Math.abs(ghost.pos.x - playerPosRef.current.x) + Math.abs(ghost.pos.y - playerPosRef.current.y);
           const nextDist = Math.abs(nextGhostPos.x - playerPosRef.current.x) + Math.abs(nextGhostPos.y - playerPosRef.current.y);
           return nextDist < currentDist;
        });

        // 40% chance to track, 60% random (to make it beatable)
        let chosenDir = ghost.dir;
        if (trackingMoves.length > 0 && Math.random() < 0.4) {
           chosenDir = trackingMoves[Math.floor(Math.random() * trackingMoves.length)];
        } else if (validMoves.length > 0) {
           chosenDir = validMoves[Math.floor(Math.random() * validMoves.length)];
        }

        return { ...ghost, pos: getNextPosition(ghost.pos, chosenDir), dir: chosenDir };
      });

      setGhosts(newGhosts);

      // 5. Check Ghost Collision
      const hitGhost = newGhosts.some(g => g.pos.x === nextPos.x && g.pos.y === nextPos.y);
      if (hitGhost) {
        setGameState(GameStatus.GAME_OVER);
      }

    }, GAME_SPEED_MS);

    return () => clearInterval(loop);
  }, [pellets]); // Re-bind if pellets change to access updated state

  const handleQuestionAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      setScore(s => s + 100);
      setGameState(GameStatus.PLAYING);
      
      // Remove the pellet at player position
      setPellets(prev => {
        const newPellets = prev.filter(p => p.x !== playerPos.x || p.y !== playerPos.y);
        if (newPellets.length === 0) {
          setTimeout(() => setGameState(GameStatus.VICTORY), 100);
        }
        return newPellets;
      });
    } else {
      // Wrong answer
      setGameState(GameStatus.PLAYING);
      // Optional: Penalty score?
      setScore(s => Math.max(0, s - 50));
      // Move player back one step to avoid immediate re-trigger? 
      // Or just keep them there but require moving off and on again?
      // Simple fix: Keep them there, loop resumes, they might trigger it again if they stay.
      // Better: Reset player to start pos? No, too harsh.
      // Let's just resume. The logic in loop checks `pelletIndex`.
      // To prevent instant re-open, we could push player 1 tile away towards valid empty space.
      // Or simply: The loop runs, checks collision. 
      // Let's just push player to safe adjacent spot or Start if trapped.
      setPlayerPos(MapData.playerStart); 
    }
    setActiveQuestion(null);
  };

  const getGridStyle = () => {
    return {
      gridTemplateColumns: `repeat(${LEVEL_MAP[0].length}, minmax(0, 1fr))`,
    };
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* HUD */}
      <div className="w-full max-w-2xl flex justify-between items-center mb-4 px-4">
        <div className="text-yellow-400 font-bold text-xl md:text-2xl drop-shadow-md">
          SCORE: {score}
        </div>
        <div className="text-cyan-400 text-xs md:text-sm text-right">
          OBJETIVOS: {pellets.length}
        </div>
      </div>

      {/* GAME BOARD */}
      <div className="relative bg-slate-900 border-4 border-slate-800 rounded-lg shadow-2xl shadow-purple-900/20 p-1">
        <div className="grid gap-0" style={getGridStyle()}>
          {LEVEL_MAP.map((row, y) => (
            row.split('').map((char, x) => {
              const isWall = char === '#';
              const isPellet = pellets.some(p => p.x === x && p.y === y);
              const isPlayer = playerPos.x === x && playerPos.y === y;
              const ghost = ghosts.find(g => g.pos.x === x && g.pos.y === y);

              return (
                <div 
                  key={`${x}-${y}`} 
                  className={`
                    w-4 h-4 sm:w-6 sm:h-6 md:w-8 md:h-8 flex items-center justify-center
                    ${isWall ? 'bg-slate-800 border-[0.5px] border-slate-700/50 rounded-sm' : ''}
                  `}
                >
                  {isPellet && !isPlayer && !ghost && (
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-400 rounded-full animate-pulse shadow-[0_0_8px_#fbbf24]" />
                  )}
                  {isPlayer && (
                    <div className="w-3 h-3 sm:w-5 sm:h-5 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee] relative">
                      {/* Pacman Mouth Logic could go here, simplified as circle */}
                      <div className="absolute top-1 right-1 w-1 h-1 bg-black rounded-full" />
                    </div>
                  )}
                  {ghost && (
                    <div className={`w-3 h-3 sm:w-5 sm:h-5 ${ghost.color} bg-current rounded-t-full relative shadow-[0_0_10px_currentColor]`}>
                       <div className="absolute top-1 left-0.5 w-1 h-1 bg-white rounded-full" />
                       <div className="absolute top-1 right-0.5 w-1 h-1 bg-white rounded-full" />
                    </div>
                  )}
                </div>
              );
            })
          ))}
        </div>

        {/* OVERLAYS */}
        {gameState === GameStatus.MENU && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center p-6 z-10 backdrop-blur-sm">
            <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-6 leading-relaxed py-2">
              CURRICU-MAN
            </h1>
            <p className="text-slate-300 text-xs md:text-sm font-sans mb-8 max-w-md">
              Aprende sobre la concreción curricular. Come los objetivos y responde correctamente para ganar.
            </p>
            <button 
              onClick={startGame}
              className="group relative px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-all flex items-center gap-2"
            >
              <Play size={20} fill="currentColor" />
              JUGAR
              <div className="absolute inset-0 rounded-lg ring-2 ring-white/30 group-hover:ring-white/50 animate-pulse"></div>
            </button>
          </div>
        )}

        {gameState === GameStatus.GAME_OVER && (
          <div className="absolute inset-0 bg-red-900/90 flex flex-col items-center justify-center text-center p-6 z-10 backdrop-blur-sm">
            <Skull size={48} className="text-red-200 mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">GAME OVER</h2>
            <p className="text-red-200 font-sans mb-6">Los fantasmas de la burocracia te atraparon.</p>
            <button 
              onClick={startGame}
              className="px-6 py-3 bg-white text-red-900 font-bold rounded-lg hover:bg-red-100 transition-colors flex items-center gap-2"
            >
              <RotateCcw size={18} /> Reintentar
            </button>
          </div>
        )}

        {gameState === GameStatus.VICTORY && (
          <div className="absolute inset-0 bg-green-900/90 flex flex-col items-center justify-center text-center p-6 z-10 backdrop-blur-sm">
            <Trophy size={48} className="text-yellow-400 mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">¡VICTORIA!</h2>
            <p className="text-green-100 font-sans mb-2">¡Has dominado la concreción curricular!</p>
            <p className="text-xl text-yellow-400 font-bold mb-6">Puntuación: {score}</p>
            <button 
              onClick={startGame}
              className="px-6 py-3 bg-white text-green-900 font-bold rounded-lg hover:bg-green-100 transition-colors flex items-center gap-2"
            >
              <RotateCcw size={18} /> Jugar de nuevo
            </button>
          </div>
        )}
      </div>

      {/* Mobile Controls */}
      <Controls onDirectionChange={(dir) => setNextDir(dir)} />

      {/* Question Modal */}
      {gameState === GameStatus.PAUSED_FOR_QUESTION && activeQuestion && (
        <QuestionModal 
          question={activeQuestion} 
          onAnswer={handleQuestionAnswer} 
        />
      )}

      {/* Instructions Footer */}
      <div className="mt-8 text-slate-500 text-[10px] md:text-xs font-sans text-center max-w-lg hidden md:block">
        Usa las flechas del teclado para moverte. <br/>
        Objetivo: Recolectar todos los puntos amarillos respondiendo preguntas.
      </div>
    </div>
  );
}