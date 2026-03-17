import random from 'canvas-sketch-util/random.js';

export const settings = {
  dimensions: [ 2048, 1024 ]
};

export const sketch = ({ width, height }) => {
  const particles = [];
  const circleMaxRadius = height * 0.8;
  const circleNum = 1;
  const particlesInCircle = 200;
  for (let i = 1; i <= circleNum; i++) {
    for (let j = 0; j < particlesInCircle; j++) {
      let [x, y] = random.insideCircle(circleMaxRadius / i);
      x = Math.floor(x);
      y = -Math.abs(Math.floor(y));
      console.log(y)
      particles.push(new Particle({ x, y }));
    }
  }
  return ({ context, width, height }) => {
    context.fillStyle = 'white';
    context.fillRect(0, 0, width, height);

    context.save();
    context.translate(width * 0.5, height);
    
    context.fillStyle = 'black';
    context.strokeStyle = 'black';
    context.lineWidth = 3
    particles.forEach(particle => {
      particle.draw(context);
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(0, 0);
      context.closePath();
      context.stroke();
    });

    context.restore();
  };
};

class Particle {
  constructor({x, y, radius = 5}) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.initX = x;
    this.initY = y;
  }

  draw(context) {
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fill();
    context.closePath();
  }
}
