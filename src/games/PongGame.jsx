// games/PongGame.jsx
import React, { useState, useEffect, useRef } from 'react';

export default function PongGame({ onComplete }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = 400;
    canvas.height = 300;

    let ballX = 200, ballY = 150;
    let ballDX = 3, ballDY = 3;
    const paddleHeight = 60, paddleWidth = 10;
    let playerY = 120, aiY = 120;
    let gameWon = false;

    function drawBall() {
      ctx.beginPath();
      ctx.arc(ballX, ballY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#00ffff';
      ctx.fill();
      ctx.closePath();
    }

    function drawPaddles() {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(10, playerY, paddleWidth, paddleHeight);
      ctx.fillRect(canvas.width - 20, aiY, paddleWidth, paddleHeight);
    }

    function moveAI() {
      const targetY = ballY - paddleHeight / 2;
      aiY += (targetY - aiY) * 0.1;
    }

    function draw() {
      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawBall();
      drawPaddles();
      moveAI();

      ballX += ballDX;
      ballY += ballDY;

      if (ballY < 8 || ballY > canvas.height - 8) ballDY = -ballDY;

      if (
        ballX < 20 && ballY > playerY && ballY < playerY + paddleHeight ||
        ballX > canvas.width - 20 && ballY > aiY && ballY < aiY + paddleHeight
      ) {
        ballDX = -ballDX;
        setScore(s => s + 1);
        if (score > 9 && !gameWon) {
          gameWon = true;
          setTimeout(() => onComplete(15), 500);
        }
      }

      if (ballX < 0 || ballX > canvas.width) {
        setTimeout(() => onComplete(Math.max(5, score)), 500);
      }
    }

    const interval = setInterval(draw, 16);

    const movePaddle = (e) => {
      playerY = e.clientY - canvas.getBoundingClientRect().top - paddleHeight / 2;
      playerY = Math.max(0, Math.min(canvas.height - paddleHeight, playerY));
    };

    canvas.addEventListener('mousemove', movePaddle);

    return () => {
      clearInterval(interval);
      canvas.removeEventListener('mousemove', movePaddle);
    };
  }, [onComplete, score]);

  return (
    <div className="text-center space-y-2">
      <h3 className="text-lg font-bold">Pong</h3>
      <canvas
        ref={canvasRef}
        className="border border-gray-600 rounded shadow-lg mx-auto block"
      />
      <p className="text-sm text-gray-400">Move mouse to control paddle</p>
    </div>
  );
}