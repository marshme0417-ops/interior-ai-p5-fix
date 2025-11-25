let img;
let furniture = [];
let waiting = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  textSize(24);
  
  // ボタンイベント
  select('#photoInput').changed(fileSelected);
  select('#startBtn').mousePressed(sendToAI);
}

function draw() {
  background(240);
  if (img) image(img, 0, 0, width, height);
  
  // 家具描画
  furniture.forEach(f => {
    push();
    translate(f.x, f.y);
    fill(f.color);
    noStroke();
    rect(-f.w/2, -f.h/2, f.w, f.h, 20);
    fill(255);
    textSize(20);
    text(f.name, 0, 0);
    pop();
  });
  
  if (waiting) {
    fill(0, 150);
    rect(0, 0, width, height);
    fill(255);
    text("AIが考え中… 10秒くらい待ってね", width/2, height/2);
  }
}

function fileSelected() {
  let file = this.elt.files[0];
  if (file) {
    let reader = new FileReader();
    reader.onload = e => {
      img = loadImage(e.target.result, () => {
        select('#startBtn').removeAttribute('disabled');
        select('#status').html('準備OK！AIに相談ボタンを押してね');
      });
    };
    reader.readAsDataURL(file);
  }
}

async function sendToAI() {
  if (!img || waiting) return;
  waiting = true;
  select('#status').html('AIに送信中…');
  
  const base64 = img.canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
  
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({image: base64})
  });
  
  const data = await res.json();
  furniture = data.furniture;
  waiting = false;
  select('#status').html(`完成！ ${furniture.length}個の家具を提案したよ`);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}