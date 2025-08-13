// games/FlappyBird.jsx
import React, { useState, useEffect } from 'react';

export default function FlappyBird({ onComplete }) {
  const [birdY, setBirdY] = useState(150);
  const [velocity, setVelocity] = useState(0);
  const [pipes, setPipes] = useState([{ x: 400, gap: 120, height: Math.random() * 100 + 50 }]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const gravity = 0.5;
    const gameLoop = setInterval(() => {
      if (gameOver) return;

      setVelocity(v => v + gravity);
      setBirdY(y => y + velocity);

      setPipes(prev =>
        prev
          .map(pipe => ({ ...pipe, x: pipe.x - 2 }))
          .filter(pipe => pipe.x > -60)
      );

      setPipes(prev => {
        const updated = prev.map(pipe => {
          if (pipe.x === 200) {
            setScore(s => s + 1);
          }
          return pipe;
        });

        if (updated.length === 0 || updated[updated.length - 1].x < 300) {
          updated.push({
            x: 400,
            gap: 120,
            height: Math.random() * 100 + 50,
          });
        }

        return updated;
      });

      const hitPipe = pipes.some(pipe => {
        return (
          50 < pipe.x + 60 &&
          50 + 30 > pipe.x &&
          (birdY < pipe.height || birdY + 30 > pipe.height + pipe.gap)
        );
      });

      if (birdY > 300 || birdY < 0 || hitPipe) {
        setGameOver(true);
        setTimeout(() => onComplete(Math.max(5, score * 2)), 600);
      }
    }, 30);

    return () => clearInterval(gameLoop);
  }, [birdY, velocity, pipes, gameOver, score, onComplete]);

  const jump = () => {
    if (!gameOver) setVelocity(-8);
  };

  return (
    <div
      className="w-80 h-96 bg-gradient-to-b from-blue-300 to-blue-600 border border-gray-600 rounded mx-auto relative overflow-hidden cursor-pointer"
      onClick={jump}
    >
      {/* Bird */}
      <div
        className="absolute w-8 h-6 bg-yellow-400 rounded-full"
        style={{ left: '50px', top: `${birdY}px` }}
      />

      {/* Pipes */}
      {pipes.map((pipe, i) => (
        <div key={i}>
          <div
            className="absolute bg-green-600"
            style={{
              left: `${pipe.x}px`,
              top: 0,
              width: 60,
              height: pipe.height,
            }}
          />
          <div
            className="absolute bg-green-600"
            style={{
              left: `${pipe.x}px`,
              top: pipe.height + pipe.gap,
              width: 60,
              height: 300 - pipe.height - pipe.gap,
            }}
          />
        </div>
      ))}

      {/* Ground */}
      <div className="absolute bottom-0 w-full h-10 bg-amber-700" />

      {/* Score */}
      <div className="absolute top-4 left-4 text-white font-bold text-xl">{score}</div>

      {gameOver && (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center">
          <div className="text-white text-center">
            <div>Game Over!</div>
            <div>Score: {score}</div>
          </div>
        </div>
      )}
    </div>
  );
}