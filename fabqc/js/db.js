/* db.js — IndexedDB 儲存層（多筆驗布 + blob 給照片/簽名用）
   全域 window.FQC.db。離線優先：純前端，無後端。 */
window.FQC = window.FQC || {};
FQC.db = (function(){
  const DB='fabqc', VER=1, STORE='inspections', BLOBS='blobs';
  let _db=null;
  function open(){
    return new Promise((res,rej)=>{
      if(_db) return res(_db);
      const r = indexedDB.open(DB,VER);
      r.onupgradeneeded = e=>{
        const db = e.target.result;
        if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE,{keyPath:'id'});
        if(!db.objectStoreNames.contains(BLOBS)) db.createObjectStore(BLOBS);
      };
      r.onsuccess = e=>{ _db=e.target.result; res(_db); };
      r.onerror  = e=>rej(e.target.error);
    });
  }
  function store(name,mode){ return open().then(db=>db.transaction(name,mode).objectStore(name)); }
  function wrap(rq){ return new Promise((res,rej)=>{ rq.onsuccess=()=>res(rq.result); rq.onerror=()=>rej(rq.error); }); }

  return {
    getAll(){ return store(STORE,'readonly').then(s=>wrap(s.getAll())); },
    get(id){ return store(STORE,'readonly').then(s=>wrap(s.get(id))); },
    put(insp){ insp.updatedAt=new Date().toISOString(); return store(STORE,'readwrite').then(s=>wrap(s.put(insp))).then(()=>insp); },
    remove(id){ return store(STORE,'readwrite').then(s=>wrap(s.delete(id))); },
    putBlob(key,blob){ return store(BLOBS,'readwrite').then(s=>wrap(s.put(blob,key))); },
    getBlob(key){ return store(BLOBS,'readonly').then(s=>wrap(s.get(key))); },
    removeBlob(key){ return store(BLOBS,'readwrite').then(s=>wrap(s.delete(key))); },
    // 從舊 v1 的 localStorage 單筆資料遷移（一次性）
    migrateFromLocalStorage(){
      try{
        const raw = localStorage.getItem('fabqc_inspection_v1');
        if(!raw) return Promise.resolve(0);
        const o = JSON.parse(raw);
        if(!o || !o.id) return Promise.resolve(0);
        return this.get(o.id).then(exist=>{
          if(exist) return 0;
          o.schema=o.schema||'Group_EsQC'; o.results=o.results||[];
          return this.put(o).then(()=>{ localStorage.removeItem('fabqc_inspection_v1'); return 1; });
        });
      }catch(e){ return Promise.resolve(0); }
    }
  };
})();
