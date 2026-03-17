import random from 'canvas-sketch-util/random.js';

export const settings = {
  dimensions: [ 2048, 1024 ],
  animate: true,
  fps: 60,
};

let circleMaxRadius, canvasHeight, canvasWidth;
const cursor = { x: -9999, y: -9999 }
let isDarkMode = false;

export const sketch = ({ canvas, width, height }) => {
  setUpEventListeners(canvas);
  canvasWidth = width;
  canvasHeight = height;

  const particles = [];
  circleMaxRadius = height * 0.8;
  const circleNum = 1;
  const particlesInCircle = 300;
  for (let i = 1; i <= circleNum; i++) {
    for (let j = 0; j < particlesInCircle; j++) {
      let [x, y] = random.insideCircle(circleMaxRadius / i);
      x = Math.floor(x);
      y = -Math.abs(Math.floor(y));
      particles.push(new Particle({ x, y }));
    }
  }
  
  return ({ context, width, height, frame }) => {
    context.fillStyle = isDarkMode ? '#0c0026' : 'white';
    context.fillRect(0, 0, width, height);

    const gradient = context.createRadialGradient(
      width * 0.5, height, 0,
      width * 0.5, height, height * 1.5
    );
    gradient.addColorStop(0, 'rgba(255, 153, 0, 1)');
    gradient.addColorStop(0.4, 'rgba(253, 94, 83, 0.6)');
    gradient.addColorStop(0.7, 'rgba(103, 58, 183, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    context.save();
    context.translate(width * 0.5, height);
    
    context.lineWidth = 1;
    particles.forEach(particle => {
      particle.draw(context);
      particle.update(frame);

      const linearGradient = context.createLinearGradient(0, 0, particle.x, particle.y);
      linearGradient.addColorStop(0, 'rgba(0, 0, 0, 0');
      linearGradient.addColorStop(1, particle.strokeColor);
      context.strokeStyle = linearGradient;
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
  constructor({x, y, radius = 3}) {
    this.x = x;
    this.y = y;
    this.initRadius = radius;
    this.radius = radius;
    this.initX = x;
    this.initY = y;
    this.pullFactor = 0.02;
    this.pushFactor = 0.05;
    this.dampFactor = 0.95;

    this.minDistToCursor = 300;
    this.ax = 0;
    this.ay = 0;
    this.vx = 0;
    this.vy = 0;

    this.opacity = 1;
    this.fillR = 103;
    this.fillG = 58;
    this.fillB = 183;

    // for animating pulsation
    this.animAngle = Math.PI * 2 * random.value();
  }

  get fillColor() {
    return `rgba(${this.fillR}, ${this.fillG}, ${this.fillB}, ${this.opacity})`;
  }

  get strokeColor() {
    return `rgba(${this.fillR}, ${this.fillG}, ${this.fillB}, ${this.opacity / 2 + 0.1})`;
  }

  draw(context) {
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fillStyle = this.fillColor;
    context.fill();
    context.closePath();
  }

  update(frame) {
    // size and opacity
    this.animAngle = (this.animAngle + 0.02) % (Math.PI * 2);
    this.radius = this.initRadius * ((Math.sin(this.animAngle) + 1) / 2);
    const distFromCenter = Math.sqrt(this.x * this.x + this.y * this.y);
    const maxOpacity = Math.max(0.8, 1 - (distFromCenter / circleMaxRadius));
    this.opacity = (this.radius / this.initRadius) * maxOpacity;
    const t = Math.min(1, distFromCenter / circleMaxRadius);
    if (isDarkMode) {
      this.fillR = 255 + (159 - 255) * t;
      this.fillG = 153 + (168 - 153) * t;
      this.fillB = 0 + (218 - 0) * t;
    } else {
      this.fillR = 103 + (255 - 103) * t;
      this.fillG = 58 + (105 - 58) * t;
      this.fillB = 183 + (180 - 183) * t;
    }  
    
    // applying noise
    const xFactor = Math.abs(this.x) / circleMaxRadius;
    const yFactor = this.y / circleMaxRadius;
    const noise = random.noise2D(this.initX + frame / 6, this.initY + frame / 6, 0.006, 90)
    this.x = this.initX + xFactor * noise;
    this.y = this.initY + yFactor * noise;

    let deltaX, deltaY, deltaHyp;
    // pulling force
    deltaX = this.initX - this.x;
    deltaY = this.initY - this.y;
    this.ax = deltaX * this.pullFactor;
    this.ay = deltaY * this.pullFactor;

    // pushing force
    deltaX = (this.x + canvasWidth * 0.5) - cursor.x;
    deltaY = (this.y + canvasHeight) - cursor.y;
    deltaHyp = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const cursorProximity = this.minDistToCursor - deltaHyp;

    if (cursorProximity > 0) {
      this.ax += (deltaX / deltaHyp) * cursorProximity * this.pushFactor;
      this.ay += (deltaY / deltaHyp) * cursorProximity * this.pushFactor;
    }

    this.vx += this.ax;
    this.vy += this.ay;
    this.vx *= this.dampFactor;
    this.vy *= this.dampFactor;
    this.x += this.vx;
    this.y += this.vy;
  }

}


function setUpEventListeners(elCanvas) {
  elCanvas.addEventListener('mousemove', (event) => {
    const x = (event.offsetX / elCanvas.offsetWidth) * elCanvas.width;
    const y = (event.offsetY / elCanvas.offsetHeight) * elCanvas.height;
    cursor.x = x;
    cursor.y = y;
  });

  elCanvas.addEventListener('mouseleave', () => {
    cursor.x = -9999;
    cursor.y = -9999;
  })

  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      isDarkMode = !isDarkMode;
      document.body.classList.toggle('dark', isDarkMode);
    });
  }
}