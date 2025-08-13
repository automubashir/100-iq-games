// games/BrickBreaker.jsx
import React, { useState, useEffect, useRef } from 'react';

export default function BrickBreaker({ onComplete }) {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('playing'); // 'playing', 'won', 'lost'

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = 400;
    canvas.height = 300;

    let ballX = 200, ballY = 250;
    let ballDX = 3, ballDY = -3;
    const paddleHeight = 10, paddleWidth = 80;
    let paddleX = (canvas.width - paddleWidth) / 2;
    const ballRadius = 8;

    const brickRowCount = 3;
    const brickColumnCount = 8;
    const brickWidth = 45;
    const brickHeight = 15;
    const brickPadding = 5;
    const brickOffsetTop = 50;
    const brickOffsetLeft = 15;

    let bricks = [];
    for (let c = 0; c < brickColumnCount; c++) {
      bricks[c] = [];
      for (let r = 0; r < brickRowCount; r++) {
        bricks[c][r] = { x: 0, y: 0, status: 1 };
      }
    }

    let score = 0;

    function drawBall() {
      ctx.beginPath();
      ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#00ffff';
      ctx.fill();
      ctx.closePath();
    }

    function drawPaddle() {
      ctx.beginPath();
      ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
      ctx.fillStyle = '#ff00ff';
      ctx.fill();
      ctx.closePath();
    }

    function drawBricks() {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          if (bricks[c][r].status === 1) {
            const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
            const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
            bricks[c][r].x = brickX;
            bricks[c][r].y = brickY;
            ctx.beginPath();
            ctx.rect(brickX, brickY, brickWidth, brickHeight);
            ctx.fillStyle = ['#ff4081', '#40c4ff', '#ffeb3b'][r];
            ctx.fill();
            ctx.closePath();
          }
        }
      }
    }

    function collisionDetection() {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          const b = bricks[c][r];
          if (b.status === 1) {
            if (
              ballX > b.x &&
              ballX < b.x + brickWidth &&
              ballY > b.y &&
              ballY < b.y + brickHeight
            ) {
              ballDY = -ballDY;
              b.status = 0;
              score++;
              if (score === brickRowCount * brickColumnCount) {
                setGameState('won');
                onComplete(20);
              }
            }
          }
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBricks();
      drawBall();
      drawPaddle();
      collisionDetection();

      if (ballX + ballDX > canvas.width - ballRadius || ballX + ballDX < ballRadius) {
        ballDX = -ballDX;
      }
      if (ballY + ballDY < ballRadius) {
        ballDY = -ballDY;
      } else if (ballY + ballDY > canvas.height - ballRadius - paddleHeight) {
        if (ballX > paddleX && ballX < paddleX + paddleWidth) {
          ballDY = -ballDY;
        } else {
          setGameState('lost');
          setTimeout(() => onComplete(5), 500);
        }
      }

      ballX += ballDX;
      ballY += ballDY;
    }

    const movePaddle = (e) => {
      const rect = canvas.getBoundingClientRect();
      const root = document.documentElement;
      let x = e.clientX - rect.left - root.scrollLeft - paddleWidth / 2;
      if (x < 0) x = 0;
      if (x > canvas.width - paddleWidth) x = canvas.width - paddleWidth;
      paddleX = x;
    };

    canvas.addEventListener('mousemove', movePaddle);

    const interval = setInterval(() => {
      if (gameState === 'playing') draw();
    }, 16);

    return () => {
      clearInterval(interval);
      canvas.removeEventListener('mousemove', movePaddle);
    };
  }, [gameState, onComplete]);

  return (
    <div className="text-center space-y-4">
      <h3 className="text-lg font-bold">Break the Bricks!</h3>
      <canvas
        ref={canvasRef}
        className="border border-gray-600 bg-black rounded shadow-lg mx-auto"
        style={{ imageRendering: 'pixelated' }}
      />
      <p className="text-sm text-gray-400">Move mouse to control paddle</p>
      {gameState === 'lost' && <p className="text-red-400 font-bold">You Lost!</p>}
      {gameState === 'won' && <p className="text-green-400 font-bold">You Won!</p>}
    </div>
  );
}