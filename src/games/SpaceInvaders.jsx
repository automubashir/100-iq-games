// games/SpaceInvaders.jsx
import React, { useState, useEffect, useRef } from 'react';

export default function SpaceInvaders({ onComplete }) {
  const [playerX, setPlayerX] = useState(180);
  const [bullets, setBullets] = useState([]);
  const [enemies, setEnemies] = useState(() => {
    const list = [];
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 6; x++) {
        list.push({ id: y * 6 + x, x: x * 50 + 50, y: y * 30 + 50 });
      }
    }
    return list;
  });

  const gameLoopRef = useRef();

  useEffect(() => {
    const moveEnemies = () => {
      setEnemies((prev) => {
        let moved = prev.map((e) => ({ ...e, y: e.y + 1 }));
        const allY = moved.map(e => e.y);
        if (Math.max(...allY) > 250) {
          onComplete(10);
          return prev;
        }
        return moved;
      });

      setBullets((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - 7 }))
          .filter((b) => b.y > 0)
      );
    };

    gameLoopRef.current = setInterval(moveEnemies, 300);
    return () => clearInterval(gameLoopRef.current);
  }, [onComplete]);

  const shoot = () => {
    setBullets((prev) => [...prev, { id: Date.now(), x: playerX + 20, y: 270 }]);
  };

  useEffect(() => {
    const hitEnemies = enemies.filter(e =>
      bullets.some(b => b.x < e.x + 40 && b.x + 2 > e.x && b.y < e.y + 20 && b.y + 10 > e.y)
    );

    if (hitEnemies.length > 0) {
      setEnemies((prev) => prev.filter((e) => !hitEnemies.some(h => h.id === e.id)));
      setBullets((prev) =>
        prev.filter((b) =>
          !hitEnemies.some(h => b.x < h.x + 40 && b.x + 2 > h.x && b.y < h.y + 20 && b.y + 10 > h.y)
        )
      );
    }

    if (enemies.length > 0 && enemies.length - hitEnemies.length === 0) {
      setTimeout(() => onComplete(25), 500);
    }
  }, [bullets, enemies, onComplete]);

  const handleKey = (e) => {
    if (e.key === 'ArrowLeft' && playerX > 0) setPlayerX(x => x - 15);
    if (e.key === 'ArrowRight' && playerX < 360) setPlayerX(x => x + 15);
    if (e.key === ' ') {
      e.preventDefault();
      shoot();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div
      tabIndex={0}
      className="outline-none w-96 h-80 bg-black border border-gray-600 rounded mx-auto relative focus:outline-none"
      onKeyDown={handleKey}
    >
      {/* Player */}
      <div
        className="absolute bottom-4 w-10 h-6 bg-green-500 mx-auto rounded-t"
        style={{ left: `${playerX}px` }}
      />

      {/* Bullets */}
      {bullets.map((b) => (
        <div
          key={b.id}
          className="absolute w-1 h-4 bg-yellow-400"
          style={{ left: `${b.x}px`, top: `${b.y}px` }}
        />
      ))}

      {/* Enemies */}
      {enemies.map((e) => (
        <div
          key={e.id}
          className="absolute w-8 h-6 border-2 border-red-500 rounded"
          style={{ left: `${e.x}px`, top: `${e.y}px` }}
        />
      ))}

      <p className="absolute top-2 left-2 text-xs text-gray-400">Use ← → and SPACE</p>
    </div>
  );
}