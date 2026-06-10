/* signature.js — 手寫簽名板（pointer-canvas，同 generative-lab face-puppet/card-measure 家族）
   固定內部解析度 600×180，CSS 縮放至容器寬；座標依 boundingRect 換算。
   全域 window.FQC.sign(canvas) → 控制物件 */
window.FQC = window.FQC || {};
FQC.sign = function(canvas){
  const ctx = canvas.getContext('2d');
  let endCb=null, drawing=false, last=null, dirty=false;
  ctx.lineWidth=3; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='#1f2733';

  const pos = e=>{ const r=canvas.getBoundingClientRect(); const t=e.touches?e.touches[0]:e;
    return {x:(t.clientX-r.left)*(canvas.width/r.width), y:(t.clientY-r.top)*(canvas.height/r.height)}; };
  const down = e=>{ e.preventDefault(); drawing=true; last=pos(e); };
  const move = e=>{ if(!drawing) return; e.preventDefault(); const p=pos(e);
    ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.lineTo(p.x,p.y); ctx.stroke(); last=p; dirty=true; };
  const up = ()=>{ if(!drawing) return; drawing=false; if(dirty && endCb) endCb(); };

  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);

  return {
    clear(){ ctx.clearRect(0,0,canvas.width,canvas.height); dirty=false; },
    isEmpty(){ return !dirty; },
    toBlob(cb,type){ canvas.toBlob(cb, type||'image/png'); },
    async loadBlob(blob){
      ctx.clearRect(0,0,canvas.width,canvas.height); dirty=false;
      if(!(blob instanceof Blob)) return;
      const url=URL.createObjectURL(blob); const img=new Image();
      await new Promise(res=>{ img.onload=()=>{ ctx.drawImage(img,0,0,canvas.width,canvas.height); URL.revokeObjectURL(url); dirty=true; res(); }; img.onerror=res; img.src=url; });
    },
    onEnd(fn){ endCb=fn; }
  };
};
