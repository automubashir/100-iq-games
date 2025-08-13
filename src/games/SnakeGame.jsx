// games/SnakeGame.jsx
import React, { useState, useEffect } from 'react';

export default function SnakeGame({ onComplete }) {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const boardSize = 20;
    const move = () => {
      if (gameOver) return;

      setSnake(prev => {
        const head = prev[0];
        const newX = (head.x + dx + boardSize) % boardSize;
        const newY = (head.y + dy + boardSize) % boardSize;

        const hitSelf = prev.some(segment => segment.x === newX && segment.y === newY);
        if (hitSelf) {
          setGameOver(true);
          setTimeout(() => onComplete(Math.max(5, score)), 500);
          return prev;
        }

        const newSnake = [{ x: newX, y: newY }, ...prev];
        if (newX === food.x && newY === food.y) {
          setScore(s => s + 1);
          setFood({
            x: Math.floor(Math.random() * boardSize),
            y: Math.floor(Math.random() * boardSize)
          });
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    };

    const interval = setInterval(move, 200);
    return () => clearInterval(interval);
  }, [dx, dy, food, gameOver, score, onComplete]);

  const handleKey = (e) => {
    if (e.key === 'ArrowUp' && dy === 0) { setDx(0); setDy(-1); }
    if (e.key === 'ArrowDown' && dy === 0) { setDx(0); setDy(1); }
    if (e.key === 'ArrowLeft' && dx === 0) { setDx(-1); setDy(0); }
    if (e.key === 'ArrowRight' && dx === 0) { setDx(1); setDy(0); }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div
      tabIndex={0}
      className="w-80 h-80 border border-gray-600 rounded mx-auto grid grid-cols-20 bg-black focus:outline-none"
      onKeyDown={handleKey}
    >
      {Array.from({ length: 400 }).map((_, i) => {
        const x = i % 20;
        const y = Math.floor(i / 20);
        const isSnake = snake.some(segment => segment.x === x && segment.y === y);
        const isFood = food.x === x && food.y === y;
        return (
          <div
            key={i}
            className={`border border-gray-900 ${
              isSnake ? 'bg-green-500' : isFood ? 'bg-red-500' : 'bg-gray-900'
            }`}
          />
        );
      })}
      {gameOver && (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center text-white font-bold">
          Game Over! Score: {score}
        </div>
      )}
    </div>
  );
}