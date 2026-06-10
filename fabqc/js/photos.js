/* photos.js — 相片工具（recombine 自 generative-lab/dye-moisture-log 的 shrink/objURL 模式）
   照片以 Blob 直接存 IndexedDB（隨驗布記錄），顯示用 object URL，匯出/報告時才轉 base64。
   全域 window.FQC.photos */
window.FQC = window.FQC || {};
FQC.photos = (function(){
  const cache = new Map();                       // blob -> objectURL（避免重複建立）
  function objURL(b){ if(!cache.has(b)) cache.set(b, URL.createObjectURL(b)); return cache.get(b); }
  function freeURLs(){ for(const u of cache.values()) URL.revokeObjectURL(u); cache.clear(); }

  // 壓縮：createImageBitmap(含 EXIF 轉正) → canvas 縮放 → JPEG Blob
  async function shrink(file, max=1600, q=0.7){
    let w,h,draw;
    try{
      const bmp = await createImageBitmap(file,{imageOrientation:'from-image'});
      w=bmp.width; h=bmp.height; draw=c=>{c.getContext('2d').drawImage(bmp,0,0,c.width,c.height); bmp.close&&bmp.close();};
    }catch(e){
      const img = await new Promise((res,rej)=>{const i=new Image();const u=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(u);res(i);};i.onerror=rej;i.src=u;});
      w=img.naturalWidth; h=img.naturalHeight; draw=c=>c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    }
    const sc = Math.min(1, max/Math.max(w,h));
    const c = document.createElement('canvas');
    c.width = Math.max(1,Math.round(w*sc)); c.height = Math.max(1,Math.round(h*sc));
    draw(c);
    return await new Promise(res=>c.toBlob(b=>res(b||file),'image/jpeg',q));
  }

  const blobToDataURL = b => new Promise(r=>{const fr=new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(b);});
  const dataURLToBlob = async u => (await fetch(u)).blob();

  return {objURL, freeURLs, shrink, blobToDataURL, dataURLToBlob};
})();
