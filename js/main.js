// === Canvas compacto ===
const canvas = document.getElementById("canvas");             // Obtiene el elemento <canvas> con id="canvas" del HTML
const ctx = canvas.getContext("2d");                          // Pide el contexto 2D, que permite dibujar figuras

canvas.width = 600;                                           // Define el ancho fijo del canvas (en píxeles)
canvas.height = 400;                                          // Define la altura fija del canvas (en píxeles)
canvas.style.background = "#f0f0f0";                          // Establece un color de fondo gris claro para resaltar los círculos

// === Utilidades ===
const randInt = (min, max) =>                                 // Función auxiliar para generar enteros aleatorios en [min, max]
  Math.floor(Math.random() * (max - min + 1)) + min;          // Implementación del entero aleatorio inclusivo

const colors = [                                              // Paleta de colores para asignar a los círculos (varios colores llamativos)
  "#ff5733", "#33ff57", "#3357ff", "#ff33a6", "#ff8c33",
  "#33fff6", "#a633ff", "#ffd433", "#33ff9d", "#ff3333"
];

// === Clase Circle con rebote seguro ===
class Circle {                                                // Define la clase Circle que modela un círculo en movimiento
  constructor(x, y, radius, color, text, speed) {             // Constructor con posición (x,y), radio, color, texto y velocidad
    this.posX = x;                                            // Guarda la posición X actual del círculo
    this.posY = y;                                            // Guarda la posición Y actual del círculo
    this.radius = radius;                                     // Radio del círculo (en píxeles)
    this.color = color;                                       // Color de relleno del círculo
    this.text = text;                                         // Texto que se mostrará centrado dentro del círculo
    this.speed = speed;                                       // Magnitud de la velocidad (en píxeles por frame)

    const dirX = Math.random() < 0.5 ? -1 : 1;                // Determina aleatoriamente si inicia moviéndose a izquierda (-1) o derecha (1)
    const dirY = Math.random() < 0.5 ? -1 : 1;                // Determina aleatoriamente si inicia moviéndose hacia arriba (-1) o abajo (1)
    this.dx = dirX * this.speed;                              // Componente horizontal de la velocidad (px/frame)
    this.dy = dirY * this.speed;                              // Componente vertical de la velocidad (px/frame)
  }

  draw(context) {                                             // Método para dibujar el círculo y su texto
    context.beginPath();                                      // Inicia un nuevo trazo
    context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false); // Dibuja el arco completo (círculo)
    context.fillStyle = this.color;                           // Define color de relleno del círculo
    context.fill();                                           // Rellena el círculo con el color indicado
    context.lineWidth = 2;                                    // Define grosor de la línea del borde
    context.strokeStyle = "#000";                             // Color del borde (negro)
    context.stroke();                                         // Dibuja el borde
    context.textAlign = "center";                             // Centra el texto horizontalmente respecto a (posX)
    context.textBaseline = "middle";                          // Centra el texto verticalmente respecto a (posY)
    context.font = "16px Arial";                              // Define la fuente y tamaño del texto
    context.fillStyle = "#fff";                               // Color del texto (blanco) para buen contraste
    context.fillText(this.text, this.posX, this.posY);        // Dibuja el texto en el centro del círculo
    context.closePath();                                      // Cierra el trazo actual
  }

  update(context, canvasWidth, canvasHeight) {                // Método que actualiza posición y gestiona el rebote
    let nextX = this.posX + this.dx;                          // Calcula la siguiente posición X (predicción)
    let nextY = this.posY + this.dy;                          // Calcula la siguiente posición Y (predicción)

    // --- Colisión horizontal (paredes izquierda/derecha) ---
    if (nextX + this.radius > canvasWidth) {                  // Si el borde derecho del círculo cruza el ancho del canvas
      nextX = canvasWidth - this.radius;                      // Reubica el círculo pegado a la pared derecha (sin salirse)
      this.dx = -Math.abs(this.dx);                           // Invierte dirección horizontal para que rebote hacia la izquierda
    } else if (nextX - this.radius < 0) {                     // Si el borde izquierdo del círculo se sale por X < 0
      nextX = this.radius;                                    // Reubica el círculo pegado a la pared izquierda
      this.dx = Math.abs(this.dx);                            // Invierte dirección horizontal para que rebote hacia la derecha
    }

    // --- Colisión vertical (paredes superior/inferior) ---
    if (nextY + this.radius > canvasHeight) {                 // Si el borde inferior del círculo cruza la altura del canvas
      nextY = canvasHeight - this.radius;                     // Reubica el círculo pegado al borde inferior
      this.dy = -Math.abs(this.dy);                           // Invierte dirección vertical para que rebote hacia arriba
    } else if (nextY - this.radius < 0) {                     // Si el borde superior del círculo se sale por Y < 0
      nextY = this.radius;                                    // Reubica el círculo pegado al borde superior
      this.dy = Math.abs(this.dy);                            // Invierte dirección vertical para que rebote hacia abajo
    }

    this.posX = nextX;                                        // Aplica la posición X corregida (ya con rebote si tocó pared)
    this.posY = nextY;                                        // Aplica la posición Y corregida (ya con rebote si tocó pared)

    this.draw(context);                                       // Dibuja el círculo en su nueva posición
  }
}

// === Crear 10 círculos asegurando que nazcan dentro del canvas ===
const circles = [];                                           // Arreglo que contendrá todos los círculos

for (let i = 0; i < 10; i++) {                                // Repite 10 veces para crear 10 círculos
  const radius = randInt(20, 50);                             // Elige un radio aleatorio entre 20 y 50 px
  const x = randInt(radius, canvas.width - radius);           // Elige X inicial para que el círculo esté completamente dentro
  const y = randInt(radius, canvas.height - radius);          // Elige Y inicial para que el círculo esté completamente dentro
  const color = colors[i % colors.length];                    // Asigna un color de la paleta (cíclico)
  const speed = randInt(1, 3);                                // Velocidad aleatoria moderada entre 1 y 3 px/frame
  circles.push(new Circle(x, y, radius, color, i + 1, speed)); // Crea el círculo numerado y lo agrega al arreglo
}

// === Animación ===
function loop() {                                             // Función de animación que se ejecuta en cada frame
  requestAnimationFrame(loop);                                // Solicita al navegador llamar a 'loop' en el próximo frame
  ctx.clearRect(0, 0, canvas.width, canvas.height);           // Limpia todo el canvas para redibujar desde cero

  for (const c of circles) {                                  // Recorre todos los círculos creados
    c.update(ctx, canvas.width, canvas.height);               // Actualiza su posición con rebote y los dibuja
  }
}

loop();                                                       // Inicia el bucle de animación
