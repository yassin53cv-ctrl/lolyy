(function(){
  "use strict";

  /* ---------- Loader ---------- */
  window.addEventListener("load", function(){
    setTimeout(function(){
      document.getElementById("loader").classList.add("hide");
    }, 900);
  });

  /* ---------- Background floating hearts (ambient canvas) ---------- */
  var canvas = document.getElementById("hearts-canvas");
  var ctx = canvas.getContext("2d");
  var W, H, DPR;
  var ambientHearts = [];

  function resize(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR,0,0,DPR,0,0);
  }
  window.addEventListener("resize", resize);
  resize();

  function makeHeart(){
    return {
      x: Math.random() * W,
      y: H + 40 + Math.random() * H * 0.5,
      size: 8 + Math.random() * 14,
      speed: 0.25 + Math.random() * 0.55,
      drift: (Math.random() - 0.5) * 0.6,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.015,
      opacity: 0.08 + Math.random() * 0.22,
      hue: Math.random() > 0.5 ? "pink" : "purple"
    };
  }

  var HEART_COUNT = window.innerWidth < 600 ? 16 : 26;
  for (var i=0;i<HEART_COUNT;i++){
    var h = makeHeart();
    h.y = Math.random() * H;
    ambientHearts.push(h);
  }

  function drawHeart(x, y, size, opacity, hue){
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = opacity;
    var grad = ctx.createLinearGradient(-size, -size, size, size);
    if (hue === "pink"){
      grad.addColorStop(0, "#ff8fd0");
      grad.addColorStop(1, "#c084fc");
    } else {
      grad.addColorStop(0, "#c084fc");
      grad.addColorStop(1, "#8b5cf6");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    var topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -size/2, 0, -size/2, topCurveHeight);
    ctx.bezierCurveTo(-size/2, size*0.7, 0, size*0.9, 0, size*1.3);
    ctx.bezierCurveTo(0, size*0.9, size/2, size*0.7, size/2, topCurveHeight);
    ctx.bezierCurveTo(size/2, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  var lastT = performance.now();
  function animateAmbient(t){
    var dt = Math.min(t - lastT, 40); lastT = t;
    ctx.clearRect(0,0,W,H);
    for (var i=0;i<ambientHearts.length;i++){
      var h = ambientHearts[i];
      h.y -= h.speed * (dt/16);
      h.sway += h.swaySpeed * (dt/16);
      var x = h.x + Math.sin(h.sway) * 18;
      drawHeart(x, h.y, h.size, h.opacity, h.hue);
      if (h.y < -40){
        ambientHearts[i] = makeHeart();
      }
    }
    requestAnimationFrame(animateAmbient);
  }
  requestAnimationFrame(animateAmbient);

  /* ---------- Password logic ---------- */
  var input = document.getElementById("password-input");
  var field = document.getElementById("field");
  var unlockBtn = document.getElementById("unlock-btn");
  var errorMsg = document.getElementById("error-msg");
  var overlay = document.getElementById("success-overlay");
  var closeBtn = document.getElementById("close-success");
  var toggleBtn = document.getElementById("toggle-visibility");

  toggleBtn.addEventListener("click", function(){
    if (input.type === "password"){
      input.type = "text";
    } else {
      input.type = "password";
    }
  });

  function checkPassword(){
    var val = input.value.trim();
    if (val === "Malak"){
      errorMsg.classList.remove("show");
      field.classList.remove("shake");
      showSuccess();
    } else {
      field.classList.remove("shake");
      void field.offsetWidth; // restart animation
      field.classList.add("shake");
      errorMsg.classList.add("show");
    }
  }

  unlockBtn.addEventListener("click", checkPassword);
  input.addEventListener("keydown", function(e){
    if (e.key === "Enter") checkPassword();
  });
  input.addEventListener("input", function(){
    errorMsg.classList.remove("show");
  });

  closeBtn.addEventListener("click", function(){
    overlay.classList.remove("active");
    stopConfetti();
  });

  /* ---------- Success confetti + hearts ---------- */
  var confettiCanvas = document.getElementById("confetti-canvas");
  var cctx = confettiCanvas.getContext("2d");
  var confettiPieces = [];
  var confettiRunning = false;
  var confettiRAF = null;

  function resizeConfetti(){
    var d = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = window.innerWidth * d;
    confettiCanvas.height = window.innerHeight * d;
    confettiCanvas.style.width = window.innerWidth + "px";
    confettiCanvas.style.height = window.innerHeight + "px";
    cctx.setTransform(d,0,0,d,0,0);
  }
  window.addEventListener("resize", resizeConfetti);
  resizeConfetti();

  var colors = ["#ff8fd0", "#ff5ba0", "#c084fc", "#8b5cf6", "#fff2fa", "#d9a9ff"];

  function spawnConfetti(){
    var count = window.innerWidth < 600 ? 70 : 130;
    confettiPieces = [];
    for (var i=0;i<count;i++){
      var isHeart = Math.random() > 0.55;
      confettiPieces.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * window.innerHeight * 0.5,
        size: isHeart ? (6 + Math.random()*10) : (4 + Math.random()*6),
        speedY: 1.5 + Math.random() * 3,
        speedX: (Math.random()-0.5) * 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random()-0.5) * 8,
        color: colors[Math.floor(Math.random()*colors.length)],
        shape: isHeart ? "heart" : (Math.random() > 0.5 ? "rect" : "circle"),
        opacity: 0.8 + Math.random()*0.2
      });
    }
  }

  function drawConfettiHeart(p){
    var s = p.size;
    cctx.beginPath();
    cctx.moveTo(0, s*0.3);
    cctx.bezierCurveTo(0,0,-s/2,0,-s/2,s*0.3);
    cctx.bezierCurveTo(-s/2, s*0.7, 0, s*0.85, 0, s*1.2);
    cctx.bezierCurveTo(0, s*0.85, s/2, s*0.7, s/2, s*0.3);
    cctx.bezierCurveTo(s/2,0,0,0,0,s*0.3);
    cctx.closePath();
    cctx.fill();
  }

  function animateConfetti(){
    cctx.clearRect(0,0,window.innerWidth, window.innerHeight);
    var active = false;
    for (var i=0;i<confettiPieces.length;i++){
      var p = confettiPieces[i];
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.y*0.01);
      p.rotation += p.rotationSpeed;
      if (p.y < window.innerHeight + 30) active = true;

      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rotation * Math.PI/180);
      cctx.globalAlpha = p.opacity;
      cctx.fillStyle = p.color;
      if (p.shape === "heart"){
        drawConfettiHeart(p);
      } else if (p.shape === "rect"){
        cctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.5);
      } else {
        cctx.beginPath();
        cctx.arc(0,0,p.size/2,0,Math.PI*2);
        cctx.fill();
      }
      cctx.restore();
    }
    if (confettiRunning){
      confettiRAF = requestAnimationFrame(animateConfetti);
    }
  }

  function stopConfetti(){
    confettiRunning = false;
    if (confettiRAF) cancelAnimationFrame(confettiRAF);
    cctx.clearRect(0,0,window.innerWidth, window.innerHeight);
  }

  function showSuccess(){
    overlay.classList.add("active");
    spawnConfetti();
    confettiRunning = true;
    animateConfetti();
  }

})();