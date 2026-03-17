export const settings = {
  dimensions: [ 1024, 512 ]
};

export const sketch = () => {
  return ({ context, width, height }) => {
    context.fillStyle = 'white';
    context.fillRect(0, 0, width, height);
  };
};

class Particle {
  constructor({x, y, radius = 10}) {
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
