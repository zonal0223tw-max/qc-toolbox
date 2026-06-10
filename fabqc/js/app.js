/* app.js — UI 控制器（狀態 + 路由 + 動作 + 渲染）。資料/邏輯層在 codes/scoring/model/db。
   全域 window.FQC.app（並 alias window.app 給內嵌 handler 用） */
window.FQC = window.FQC || {};
FQC.app = (function(){
  const C=FQC.codes, S=FQC.score, M=FQC.model, DB=FQC.db;
  const $ = id => document.getElementById(id);
  const v = id => ($(id).value||'').trim();
  const clone = o => (typeof structuredClone==='function') ? structuredClone(o) : JSON.parse(JSON.stringify(o)); // 保留 Blob(照片)
  const P = FQC.photos;
  const esc = s => String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  const state = { screen:'list', cur:null, colorIdx:0, draft:M.blankPiece(), editIdx:-1, sevPick:null, search:'', _all:[] };
  const curColor = () => state.cur.results[state.colorIdx];
  function curConcl(){
    const col=curColor();
    if(state.cur.isGU){ if(!col.conclusionGU) col.conclusionGU={pf:'Pass',code:'',appr:'',remark:''}; return col.conclusionGU; }
    if(!col.conclusion) col.conclusion={pf:'Pass',code:'',appr:'',remark:''}; return col.conclusion;
  }

  /* ---------------- 路由 ---------------- */
  function go(screen){
    state.screen=screen;
    $('loginScreen').classList.toggle('hide', screen!=='login');
    $('listScreen').classList.toggle('hide', screen!=='list');
    $('inspScreen').classList.toggle('hide', screen!=='inspection');
    $('usersScreen').classList.toggle('hide', screen!=='users');
    $('navList').classList.toggle('hide', screen!=='list');
    $('navInsp').classList.toggle('hide', screen!=='inspection');
    $('navUsers').classList.toggle('hide', screen!=='users');
    $('userArea').classList.toggle('hide', screen==='login');
    $('layoutBtn').classList.toggle('hide', screen==='login');
    $('saveBadge').classList.toggle('hide', screen!=='inspection');
    if(screen!=='inspection') $('guBadge').classList.add('hide');
    if(screen==='list') renderList();
    if(screen==='users') renderUsers();
  }
  function backToList(){ if(state.cur) saveCur(); state.cur=null; go('list'); }

  /* ---------------- 清單首頁 ---------------- */
  function renderList(){
    DB.getAll().then(all=>{
      all.sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||''));
      state._all=all;
      $('listScreen').innerHTML =
        `<div class="list-head"><h2>驗布清單</h2><span class="sp"></span>
          <input class="search" id="listSearch" placeholder="搜尋 PO / 款號 / 客戶 / 供應商" value="${esc(state.search)}">
          <button class="bigadd" onclick="app.newInspection()">＋ 新驗布</button></div>
         <div class="cards" id="cardsWrap"></div>`;
      $('listSearch').oninput = e=>{ state.search=e.target.value; renderCards(); };
      renderCards();
    });
  }
  function renderCards(){
    const all=state._all||[], q=state.search.trim().toLowerCase();
    const list = q ? all.filter(i=>JSON.stringify(M.summary(i)).toLowerCase().includes(q)) : all;
    const wrap=$('cardsWrap');
    if(!list.length){
      wrap.classList.remove('cards');
      wrap.innerHTML = `<div class="list-empty"><div class="big">🧵</div>
        <div>${all.length?'無符合搜尋的驗布':'尚無驗布紀錄'}</div>
        <div style="margin-top:10px"><button class="bigadd" onclick="app.newInspection()">建立第一筆驗布</button></div></div>`;
    } else {
      wrap.classList.add('cards');
      wrap.innerHTML = list.map(cardHTML).join('');
    }
  }
  function cardHTML(insp){
    const s=M.summary(insp);
    return `<div class="icard" onclick="app.openInspection('${s.id}')">
      <div class="gbig g-${s.grade}">${s.grade}</div>
      <div class="t">${esc(s.title)}</div>
      <div class="sub">${esc(s.cust||'—')} ｜ ${esc(s.vendor||'—')}<br>${esc(s.area||'')} · ${s.colors}色 ${s.pieces}疋 · ${esc(s.date||'')}</div>
      <div class="foot">
        ${s.gu?'<span class="pill gu">GU</span>':''}
        ${s.synced?'<span class="pill sync">已上傳</span>':'<span class="pill off">離線暫存</span>'}
        <span class="del" onclick="event.stopPropagation(); app.deleteInspection('${s.id}')">刪除</span>
      </div></div>`;
  }

  /* ---------------- 驗布單 CRUD ---------------- */
  function newInspection(){ const insp=M.blankInspection(); const u=A.current(); if(u) insp.qcUser={name:u.name, account:u.account}; DB.put(insp).then(()=>openInspection(insp.id)); }
  function openInspection(id){ DB.get(id).then(insp=>{ if(!insp){alert('找不到此驗布');return;}
    state.cur=M.normalize(insp); state.colorIdx=0; state.draft=M.blankPiece(); state.editIdx=-1; go('inspection'); renderInspection(); }); }
  function deleteInspection(id){ if(confirm('刪除這筆驗布？無法復原（可先開啟匯出 JSON）')) DB.remove(id).then(renderList); }
  function saveCur(){ if(state.cur) DB.put(state.cur).then(flashSave); }
  let _t; function flashSave(){ const b=$('saveBadge'); if(b) b.textContent='已暫存 '+new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',second:'2-digit'}); }

  /* ---------------- 渲染驗布單 ---------------- */
  function renderInspection(){
    const insp=state.cur;
    $('inspIdLbl').textContent=insp.id;
    $('i_qcType').value=insp.qcType||'AllShipment';
    $('i_realQcDate').value=insp.realQcDate||'';
    $('i_qcUser').value=(insp.qcUser&&insp.qcUser.name)||'';
    $('guBadge').classList.toggle('hide', !insp.isGU);
    $('guToggle').textContent = insp.isGU ? '切標準軌' : '切 GU 軌';
    renderCtx();
    setColor(state.colorIdx);
    renderSignCard();
  }
  function renderCtx(){
    const f=$('ctxForm'); f.innerHTML='';
    C.ctxFields.forEach(c=>{
      const d=document.createElement('div'); d.className='f';
      if(c.k==='exportArea'){
        d.innerHTML=`<label>${c.t}</label><select><option value=""></option>${C.exportAreas.map(a=>`<option ${state.cur.applyForm.exportArea===a?'selected':''}>${a}</option>`).join('')}</select>`;
        d.querySelector('select').addEventListener('change',e=>{ state.cur.applyForm.exportArea=e.target.value; saveCur(); renderCtxMeta(); });
      } else {
        d.innerHTML=`<label>${c.t}</label><input value="${esc(state.cur.applyForm[c.k]||'')}">`;
        d.querySelector('input').addEventListener('input',e=>{ state.cur.applyForm[c.k]=e.target.value; saveCur(); renderCtxMeta(); });
      }
      f.appendChild(d);
    });
    renderCtxMeta();
  }
  function renderCtxMeta(){ const a=state.cur.applyForm;
    $('ctxMeta').textContent=[a.poNo,a.styleNo,a.custName].filter(Boolean).join(' · ')||'尚未輸入'; }

  function setColor(i){
    P.freeURLs();
    state.colorIdx=Math.max(0,Math.min(i, state.cur.results.length-1));
    state.draft=M.blankPiece(); state.editIdx=-1;
    $('savePieceBtn').textContent='＋ 存入此疋'; $('savePieceBtn').classList.remove('editing');
    renderColorTabs(); fillDraftInputs(); renderTogs(); renderDefectBtns(); renderChips(); recalc(); renderAcc(); renderConclUI();
    $('curColor').textContent='目前色：'+curColor().color;
  }
  function renderColorTabs(){
    const t=$('colorTabs'); t.innerHTML='';
    state.cur.results.forEach((r,i)=>{
      const g=S.rollup(r.pieces, state.cur.isGU).grade;
      const b=document.createElement('button'); b.className='ctab'+(i===state.colorIdx?' on':'');
      b.innerHTML=`${esc(r.color)} <span class="gr ${g} g">${g}</span> <span style="opacity:.6">${r.pieces.length}疋</span>`;
      b.onclick=()=>setColor(i); t.appendChild(b);
    });
    const add=document.createElement('button'); add.className='addcolor'; add.textContent='＋ 顏色';
    add.onclick=()=>{ const n=prompt('顏色名稱 Color'); if(n){ state.cur.results.push(M.blankColor(n)); saveCur(); setColor(state.cur.results.length-1); } };
    t.appendChild(add);
    const rn=document.createElement('button'); rn.className='addcolor'; rn.style.borderStyle='solid'; rn.textContent='✎ 改名';
    rn.onclick=()=>{ const n=prompt('改顏色名稱', curColor().color); if(n){ curColor().color=n; saveCur(); renderColorTabs(); $('curColor').textContent='目前色：'+curColor().color; } };
    t.appendChild(rn);
    if(state.cur.results.length>1){
      const dl=document.createElement('button'); dl.className='addcolor'; dl.style.cssText='border-color:var(--C);color:var(--C)'; dl.textContent='✕ 刪色';
      dl.onclick=()=>{ if(confirm('刪除此色及其所有疋？')){ state.cur.results.splice(state.colorIdx,1); saveCur(); setColor(0); } }; t.appendChild(dl);
    }
  }
  function renderTogs(){
    const r=$('togRow'); r.innerHTML='';
    C.appearance.forEach(a=>{
      const on=!!state.draft.appearance[a.k];
      const d=document.createElement('div'); d.className='tog';
      d.innerHTML=`<button class="${on?'bad':''}">${on?'不良':'良'}</button><small>${a.t}</small>`;
      d.querySelector('button').onclick=()=>{ state.draft.appearance[a.k]=!state.draft.appearance[a.k]; renderTogs(); recalc(); };
      r.appendChild(d);
    });
  }
  function renderDefectBtns(){
    const c=$('dGroups'); c.innerHTML='';
    C.defectGroupOrder.forEach(g=>{
      const items=C.defects.filter(d=>d.group===g); if(!items.length) return;
      const gd=document.createElement('div'); gd.className='dgroup'; gd.innerHTML=`<div class="gt">${g}</div>`;
      const bw=document.createElement('div'); bw.className='dbtns';
      items.forEach(it=>{ const b=document.createElement('button'); b.className='dbtn'; b.innerHTML=`<b>${it.code}</b>${esc(it.zh)}`; b.onclick=()=>openSev(it); bw.appendChild(b); });
      gd.appendChild(bw); c.appendChild(gd);
    });
  }
  function renderChips(){
    const c=$('draftChips'); c.innerHTML=''; const isGU=state.cur.isGU;
    state.draft.defects.forEach((d,i)=>{
      const shown = isGU ? d.valueGU : d.value;
      const np = (d.photos||[]).length;
      const s=document.createElement('span'); s.className='chip'+(isGU?' gu':''); s.title=d.code+' '+d.zh+(d.textGU?(' ('+d.textGU+')'):'');
      s.innerHTML=`${esc(d.zh)}<span class="v">${shown}</span>`+
        `<button class="cphoto" title="替這個瑕疵加照片">📷</button>`+
        (np?`<span class="cpn" title="看照片">${np}</span>`:'')+
        `<span class="x">×</span>`;
      s.querySelector('.cphoto').onclick=e=>{ e.stopPropagation(); state.defectPhotoTarget=i; $('fDefectPhoto').click(); };
      const cpn=s.querySelector('.cpn'); if(cpn) cpn.onclick=e=>{ e.stopPropagation(); openLightbox(d.photos,0); };
      s.querySelector('.x').onclick=()=>{ state.draft.defects.splice(i,1); renderChips(); recalc(); };
      c.appendChild(s);
    });
  }
  async function addDefectPhoto(idx, files){
    const d=state.draft.defects[idx]; if(!d) return;
    if(!d.photos) d.photos=[];
    for(const f of files){ try{ d.photos.push(await P.shrink(f)); }catch(e){ d.photos.push(f); } }
    renderChips();
  }
  function fillDraftInputs(){
    const d=state.draft, map={i_lot:'lot',i_piece:'piece',i_stickerYds:'stickerYds',i_checkedYds:'checkedYds',i_widthCut:'widthCut',i_widthFull:'widthFull',i_wM2:'wM2',i_wYd:'wYd',i_bow:'bow',i_skew:'skew'};
    for(const id in map) $(id).value=d[map[id]]||'';
    renderPhotoThumbs();
  }

  /* ---------------- 瑕疵照片（recombine 自 dye-moisture-log） ---------------- */
  function renderPhotoThumbs(){
    const el=$('photoThumbs'); if(!el) return;
    el.innerHTML = (state.draft.photos||[]).map((b,i)=>
      `<div class="th" style="background-image:url('${P.objURL(b)}')" data-i="${i}"><button data-rm="${i}">×</button></div>`).join('');
    el.querySelectorAll('.th').forEach(d=>{ d.onclick=e=>{ if(e.target.matches('[data-rm]')) return; openLightbox(state.draft.photos,+d.dataset.i); }; });
    el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); state.draft.photos.splice(+b.dataset.rm,1); renderPhotoThumbs(); });
  }
  async function addPhotos(files){
    for(const f of files){ try{ state.draft.photos.push(await P.shrink(f)); }catch(e){ state.draft.photos.push(f); } }
    renderPhotoThumbs();
  }
  let lbPhotos=[], lbI=0;
  function openLightbox(photos,i){ if(!photos||!photos.length) return; lbPhotos=photos; lbI=i||0; paintLB(); $('lb').classList.add('on'); }
  function paintLB(){ if(!lbPhotos.length) return; $('lbImg').src=P.objURL(lbPhotos[lbI]); $('lbIdx').textContent=`${lbI+1} / ${lbPhotos.length}`; }
  function closeLB(){ $('lb').classList.remove('on'); }
  function lbStep(d){ if(!lbPhotos.length) return; lbI=(lbI+d+lbPhotos.length)%lbPhotos.length; paintLB(); }

  /* ---------------- 供應商簽名 / 意見 ---------------- */
  let signPad=null;
  function ensureSignPad(){ if(!signPad){ signPad=FQC.sign($('signCanvas')); signPad.onEnd(saveSign); } }
  function saveSign(){ if(!signPad||!state.cur) return; signPad.toBlob(b=>{ state.cur.comments.supplySign=b; saveCur(); }); }
  function renderSignCard(){
    ensureSignPad();
    $('cm_qc').value = state.cur.comments.qc||'';
    $('cm_supply').value = state.cur.comments.supply||'';
    const sgn = state.cur.comments.supplySign;
    if(sgn instanceof Blob) signPad.loadBlob(sgn); else signPad.clear();
  }
  function saveComments(){ state.cur.comments.qc=$('cm_qc').value; state.cur.comments.supply=$('cm_supply').value; saveCur(); }
  function clearSign(){ if(signPad) signPad.clear(); if(state.cur){ state.cur.comments.supplySign=null; saveCur(); } }

  /* ---------------- 版面模式（自動 / 平板 / 手機） ---------------- */
  const VP_KEY='fabqc_vp';
  const vpOverride = ()=> localStorage.getItem(VP_KEY)||'';
  function computeVP(){ const o=vpOverride(); if(o) return o; const w=window.innerWidth; return w<600?'phone':w<1024?'tablet':'wide'; }
  function applyVP(){
    document.body.classList.remove('vp-wide','vp-tablet','vp-phone');
    document.body.classList.add('vp-'+computeVP());
    const o=vpOverride(), b=$('layoutBtn');
    if(b) b.textContent = o==='phone'?'📱 手機' : o==='tablet'?'📲 平板' : '🖥 自動';
  }
  function cycleLayout(){ const seq=['','tablet','phone'], next=seq[(seq.indexOf(vpOverride())+1)%seq.length];
    if(next) localStorage.setItem(VP_KEY,next); else localStorage.removeItem(VP_KEY); applyVP(); }
  let _rz; window.addEventListener('resize', ()=>{ clearTimeout(_rz); _rz=setTimeout(applyVP,120); });
  function setGrade(boxId,vId,grade){ $(boxId).className='gradebox g-'+grade; $(vId).textContent=grade; }
  function recalc(){
    const d=state.draft;
    d.lot=v('i_lot'); d.piece=v('i_piece'); d.stickerYds=v('i_stickerYds'); d.checkedYds=v('i_checkedYds');
    d.widthCut=v('i_widthCut'); d.widthFull=v('i_widthFull'); d.wM2=v('i_wM2'); d.wYd=v('i_wYd'); d.bow=v('i_bow'); d.skew=v('i_skew');
    const sc=S.scorer(state.cur.isGU)(d);
    $('s_ttl').textContent=sc.ttlPts+(sc.hasAll?' +報廢':'');
    $('s_avg').textContent=sc.avgPts; $('s_loss').textContent=sc.lossRate;
    $('s_avg_l').textContent = state.cur.isGU ? 'GU 平均/100碼' : '平均扣點/100碼';
    setGrade('s_gradebox','s_grade',sc.grade);
  }
  function renderAcc(){
    const r=curColor(), tb=$('accBody'), sc=S.scorer(state.cur.isGU); tb.innerHTML='';
    $('accMeta').textContent=r.pieces.length+' 疋';
    if(!r.pieces.length){ tb.innerHTML=`<tr><td colspan="7" class="empty">尚無已驗疋，於左側輸入後按「存入此疋」</td></tr>`; }
    else{
      const byLot={}; r.pieces.forEach((p,idx)=>{ const k=p.lot||'(無缸)'; (byLot[k]=byLot[k]||[]).push({p,idx}); });
      Object.keys(byLot).forEach(lot=>{
        const rows=byLot[lot], lg=S.rollup(rows.map(x=>x.p), state.cur.isGU);
        const lr=document.createElement('tr'); lr.className='lotrow';
        lr.innerHTML=`<td class="l">缸 ${esc(lot)}</td><td colspan="4">缸平均 ${lg.avg}　損耗 ${lg.loss}%</td><td><span class="gr ${lg.grade}">${lg.grade}</span></td><td></td>`;
        tb.appendChild(lr);
        rows.forEach(({p,idx})=>{
          const s=sc(p); const tr=document.createElement('tr'); if(idx===state.editIdx) tr.className='sel';
          const ph=(p.photos&&p.photos.length)?` <span class="pcount" data-ph>📷${p.photos.length}</span>`:'';
          tr.innerHTML=`<td class="l">　${esc(p.piece||'-')}${ph}</td><td>${p.checkedYds||'-'}</td><td>${s.ttlPts}${s.hasAll?'⊗':''}</td>
            <td>${s.avgPts}</td><td>${s.lossRate}</td><td><span class="gr ${s.grade}">${s.grade}</span></td>
            <td><span class="edit">改</span><span class="del">刪</span></td>`;
          tr.querySelector('.edit').onclick=()=>editPiece(idx);
          tr.querySelector('.del').onclick=()=>deletePiece(idx);
          const phEl=tr.querySelector('[data-ph]'); if(phEl) phEl.onclick=e=>{e.stopPropagation(); openLightbox(p.photos,0);};
          tb.appendChild(tr);
        });
      });
    }
    const cg=S.rollup(r.pieces, state.cur.isGU);
    $('c_avg').textContent=cg.avg; $('c_loss').textContent=cg.loss; setGrade('c_gradebox','c_grade',cg.grade);
  }
  function renderConclUI(){
    const cc=curConcl(), isGU=state.cur.isGU;
    $('cc_track').textContent = isGU?'（GU 軌）':'';
    const code=$('cc_code'), list=isGU?C.conclusionsGU:C.conclusions;
    code.innerHTML='<option value="">— 選結論碼 —</option>'+list.map(c=>`<option value="${c.code}">${c.code} ${esc(c.zh)}</option>`).join('');
    code.value=cc.code||''; $('cc_pf').value=cc.pf||'Pass'; $('cc_appr').value=cc.appr||''; $('cc_remark').value=cc.remark||'';
  }

  /* ---------------- 動作 ---------------- */
  function openSev(it){ state.sevPick=it;
    if(state.cur.isGU){ $('sevTitleGU').textContent=it.code+' '+it.zh; renderGuBtns(); $('sevModalGU').classList.add('on'); }
    else { $('sevTitle').textContent=it.code+' '+it.zh; $('sevModal').classList.add('on'); }
  }
  function renderGuBtns(){
    const c=$('sevGuBtns'); c.innerHTML='';
    C.guSeverity.forEach((r,i)=>{ const b=document.createElement('button');
      b.innerHTML=`<span class="n">${r.btn}</span><span class="tx">${r.text}</span><span class="pts">標準 ${r.val} / GU ${r.valGU}</span>`;
      b.onclick=()=>pickSevGU(i); c.appendChild(b); });
    const ab=document.createElement('button'); ab.className='all';
    ab.innerHTML=`<span class="n">All</span><span class="tx">整疋報廢</span><span class="pts">強制 C</span>`;
    ab.onclick=()=>addDefect({value:'All',valueGU:'All',textGU:'報廢'}); c.appendChild(ab);
  }
  function pickSev(val){ addDefect({value:val, valueGU:(val==='All'?'All':'0'), textGU:''}); }
  function pickSevGU(i){ const r=C.guSeverity[i]; addDefect({value:String(r.val), valueGU:String(r.valGU), textGU:r.text}); }
  function addDefect(extra){ const it=state.sevPick; if(it) state.draft.defects.push(Object.assign({code:it.code,zh:it.zh,group:it.group,photos:[]},extra));
    closeModals(); renderChips(); recalc(); }
  function closeModals(){ $('sevModal').classList.remove('on'); $('sevModalGU').classList.remove('on'); }

  function clearDraft(){ state.draft=M.blankPiece(); state.editIdx=-1; fillDraftInputs(); renderTogs(); renderChips(); recalc();
    $('savePieceBtn').textContent='＋ 存入此疋'; $('savePieceBtn').classList.remove('editing'); renderAcc(); }
  function savePiece(){
    const d=state.draft;
    if(!d.lot && !d.piece){ alert('請至少填缸或疋編號'); return; }
    const col=curColor();
    if(state.editIdx>=0){ col.pieces[state.editIdx]=clone(d); state.editIdx=-1; }
    else col.pieces.push(clone(d));
    state.draft=M.blankPiece(); fillDraftInputs(); renderTogs(); renderChips(); recalc();
    $('savePieceBtn').textContent='＋ 存入此疋'; $('savePieceBtn').classList.remove('editing');
    saveCur(); renderColorTabs(); renderAcc();
  }
  function editPiece(idx){ state.draft=clone(curColor().pieces[idx]); state.editIdx=idx;
    fillDraftInputs(); renderTogs(); renderChips(); recalc();
    const b=$('savePieceBtn'); b.textContent='✓ 更新第 '+(idx+1)+' 疋'; b.classList.add('editing');
    renderAcc(); window.scrollTo({top:0,behavior:'smooth'}); }
  function deletePiece(idx){ curColor().pieces.splice(idx,1);
    if(state.editIdx===idx) clearDraft(); state.editIdx=-1;
    saveCur(); renderColorTabs(); renderAcc(); }
  function saveConcl(){ const cc=curConcl(); cc.pf=$('cc_pf').value; cc.code=$('cc_code').value; cc.appr=$('cc_appr').value; cc.remark=$('cc_remark').value; saveCur(); }
  function setMeta(){ const insp=state.cur; insp.qcType=$('i_qcType').value; insp.realQcDate=$('i_realQcDate').value;
    insp.qcUser=Object.assign({},insp.qcUser,{name:$('i_qcUser').value}); saveCur(); }
  function toggleGU(){ state.cur.isGU=!state.cur.isGU; saveCur(); renderInspection(); }
  function toggleCard(hd){ const bd=hd.nextElementSibling; bd.style.display=bd.style.display==='none'?'':'none'; }

  async function toExport(insp){           // 產生 JSON-safe 副本，照片 Blob→base64 dataURL
    const e = JSON.parse(JSON.stringify(insp, (k,vv)=> vv instanceof Blob ? null : vv));
    for(let ci=0; ci<(insp.results||[]).length; ci++){
      const pcs = insp.results[ci].pieces||[];
      for(let pi=0; pi<pcs.length; pi++){
        const out=[]; for(const b of (pcs[pi].photos||[])) out.push(b instanceof Blob ? await P.blobToDataURL(b) : b);
        e.results[ci].pieces[pi].photos = out;
      }
    }
    if(insp.comments && insp.comments.supplySign instanceof Blob)
      e.comments.supplySign = await P.blobToDataURL(insp.comments.supplySign);
    return e;
  }
  async function exportJSON(){
    const e = await toExport(state.cur);
    const blob=new Blob([JSON.stringify(e,null,2)],{type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    a.download=`FabQC_${state.cur.applyForm.poNo||'inspection'}_${state.cur.id}.json`; a.click();
  }
  async function openReport(){
    const insp=state.cur, a=insp.applyForm, isGU=insp.isGU;
    const rows=insp.results.map(r=>{
      const cg=S.rollup(r.pieces,isGU), cc=isGU?r.conclusionGU:r.conclusion;
      const cz=(C.conclusionByCode(cc.code,isGU)||{}).zh||'';
      return `<tr><td>${esc(r.color)}</td><td>${r.pieces.length}</td><td>${cg.avg}</td><td>${cg.loss}%</td>
        <td class="g${cg.grade}">${cg.grade}</td><td>${cc.pf||''}</td><td>${esc(cc.code||'')} ${esc(cz)}</td></tr>`;
    }).join('');
    let photoTags='';
    for(const r of insp.results) for(const p of (r.pieces||[])) for(const b of (p.photos||[]))
      photoTags += `<figure><img src="${b instanceof Blob ? await P.blobToDataURL(b) : b}"><figcaption>${esc(r.color)} · ${esc(p.lot||'')}/${esc(p.piece||'')}</figcaption></figure>`;
    const photoSection = photoTags ? `<h3 class="ph-h">整疋照片（非特定瑕疵）</h3><div class="gal">${photoTags}</div>` : '';
    // 各疋瑕疵 + 綁在該瑕疵上的照片
    let defRecord='';
    for(const r of insp.results) for(const p of (r.pieces||[])){
      if(!(p.defects||[]).length) continue;
      const g=S.scorer(isGU)(p);
      let drows='';
      for(const d of p.defects){
        let thumbs='';
        for(const b of (d.photos||[])) thumbs += `<img src="${b instanceof Blob ? await P.blobToDataURL(b) : b}">`;
        drows += `<div class="drow"><span class="dname">${esc(d.zh)} <b>(${isGU?d.valueGU:d.value})</b></span><span class="dthumbs">${thumbs||'<i>無照片</i>'}</span></div>`;
      }
      defRecord += `<div class="precord"><div class="phead">${esc(r.color)} · 缸 ${esc(p.lot||'-')} / 疋 ${esc(p.piece||'-')}<span>實檢 ${p.checkedYds||'-'} 碼 · ${g.grade} 級 · 總扣 ${g.ttlPts}</span></div>${drows}</div>`;
    }
    const defectSection = defRecord ? `<h3 class="ph-h">各疋瑕疵 ＋ 照片（瑕疵與其照片綁在一起）</h3>${defRecord}` : '';
    let signImg='';
    if(insp.comments && insp.comments.supplySign instanceof Blob) signImg=`<img src="${await P.blobToDataURL(insp.comments.supplySign)}" style="max-width:300px;border:1px solid #ccc;border-radius:6px">`;
    const cm=insp.comments||{};
    const signSection = `<div class="cmt"><div><b>QC 意見</b><p>${esc(cm.qc||'—')}</p></div><div><b>供應商意見</b><p>${esc(cm.supply||'—')}</p></div><div><b>供應商簽名</b><br>${signImg||'<span style="color:#999">（未簽）</span>'}</div></div>`;
    $('reportBody').innerHTML = `
      <h2>MK 面料驗布報告${isGU?'（GU）':''}</h2>
      <div class="rsub">FabQC HTML 版 · 驗布單 ${insp.id} · ${esc(insp.realQcDate||'')}</div>
      <table class="info"><tr><td><b>PO 編號</b></td><td>${esc(a.poNo||'')}</td><td><b>款號</b></td><td>${esc(a.styleNo||'')}</td><td><b>客戶</b></td><td>${esc(a.custName||'')}</td></tr>
      <tr><td><b>供應商</b></td><td>${esc(a.vendorName||'')}</td><td><b>廠別</b></td><td>${esc(a.siteName||'')}</td><td><b>出口區</b></td><td>${esc(a.exportArea||'')}</td></tr>
      <tr><td><b>成分</b></td><td>${esc(a.contentDetail||'')}</td><td><b>染整</b></td><td>${esc(a.dyed||'')}</td><td><b>有效幅寬</b></td><td>${esc(a.validWidth||'')}</td></tr></table>
      <table class="rmain"><thead><tr><th>顏色</th><th>疋數</th><th>${isGU?'GU 平均':'平均扣點'}</th><th>損耗率</th><th>單色等級</th><th>結論</th><th>結論碼</th></tr></thead><tbody>${rows}</tbody></table>
      ${defectSection}
      ${photoSection}
      ${signSection}
      <div class="rft">本報告由 FabQC HTML 版產生 ｜ 計分依 4-point${isGU?' + GU':''} 標準</div>`;
    document.body.classList.add('rpt-open');
    $('reportOverlay').classList.add('on');
  }

  function closeReport(){ document.body.classList.remove('rpt-open'); $('reportOverlay').classList.remove('on'); }

  /* ---------------- 登入 / 使用者 ---------------- */
  const A = FQC.auth;
  function updateUserArea(){
    const u=A.current();
    $('userName').textContent = u ? u.name : '';
    $('usersBtn').classList.toggle('hide', !u || u.role!=='admin');
  }
  function doLogin(){
    const r=A.login($('lg_acct').value, $('lg_pw').value), err=$('lg_err');
    if(!r.ok){ err.textContent=r.err; err.classList.remove('hide'); return; }
    err.classList.add('hide'); $('lg_pw').value='';
    updateUserArea(); go('list');
  }
  function logout(){ if(!confirm('登出？')) return; A.logout(); state.cur=null; $('lg_acct').value=''; go('login'); }
  function openUsers(){ go('users'); }
  function renderUsers(){
    const me=A.current(), list=A.users();
    $('usersScreen').innerHTML =
      `<div class="list-head"><h2>使用者管理</h2><span class="sp"></span>
        <button class="bigadd" onclick="app.addUserPrompt()">＋ 新增使用者</button></div>
       <div class="card"><div class="bd" style="padding:0; overflow:auto">
       <table class="utable"><thead><tr><th>帳號</th><th>姓名</th><th>角色</th><th>狀態</th><th></th></tr></thead>
       <tbody>${list.map(u=>userRow(u,me)).join('')}</tbody></table></div></div>`;
    $('usersScreen').querySelectorAll('[data-act]').forEach(el=>{ el.onclick=()=>userAction(el.dataset.act, el.dataset.acct); });
  }
  function userRow(u, me){
    const isMe = me && me.account===u.account;
    return `<tr class="${u.enabled?'':'uoff'}"><td><b>${esc(u.account)}</b>${isMe?' <span style="color:var(--muted);font-size:11px">(你)</span>':''}</td>
      <td>${esc(u.name)}</td><td><span class="role ${u.role}">${u.role==='admin'?'管理員':'驗貨員'}</span></td>
      <td>${u.enabled?'啟用':'停用'}</td>
      <td style="text-align:right">
        <span class="uact" data-act="pw" data-acct="${esc(u.account)}">改密碼</span>
        ${isMe?'':`<span class="uact" data-act="toggle" data-acct="${esc(u.account)}">${u.enabled?'停用':'啟用'}</span><span class="uact danger" data-act="del" data-acct="${esc(u.account)}">刪除</span>`}
      </td></tr>`;
  }
  function userAction(act, acct){
    if(act==='pw'){ const p=prompt('新密碼 for '+acct); if(p){ A.resetPw(acct,p); alert('密碼已更新'); } }
    else if(act==='toggle'){ const u=A.users().find(x=>x.account===acct); A.setEnabled(acct, !u.enabled); renderUsers(); }
    else if(act==='del'){ if(confirm('刪除使用者 '+acct+'？')){ A.removeUser(acct); renderUsers(); } }
  }
  function addUserPrompt(){
    const account=prompt('帳號（登入用）'); if(!account) return;
    const name=prompt('姓名', account)||account;
    const role=((prompt('角色：admin 或 qc','qc')||'qc').toLowerCase()==='admin')?'admin':'qc';
    const pw=prompt('密碼','111')||'111';
    const r=A.addUser({account,name,role,pw});
    if(!r.ok){ alert(r.err); return; }
    renderUsers();
  }

  async function maybeSeedDemo(){
    try{
      if(!window.FQC || !FQC.demo) return;
      if(localStorage.getItem('fabqc_demo_seeded')) return;
      const all = await DB.getAll();
      if(all.length){ localStorage.setItem('fabqc_demo_seeded','1'); return; }
      const insp = JSON.parse(JSON.stringify(FQC.demo.inspection));
      insp.id = M.tempId(); insp.createdAt = new Date().toISOString(); insp.updatedAt = insp.createdAt;
      for(const r of insp.results||[]) for(const p of r.pieces||[]) for(const d of p.defects||[]){
        d.photos = d.photos || [];
        if(d._photo){ try{ d.photos.push(await (await fetch(d._photo)).blob()); }catch(e){} delete d._photo; }
      }
      M.normalize(insp);
      await DB.put(insp);
      localStorage.setItem('fabqc_demo_seeded','1');
    }catch(e){}
  }

  function init(){
    window.app = FQC.app;
    applyVP();
    $('fCam').onchange=e=>{ addPhotos([...e.target.files]); e.target.value=''; };
    $('fLib').onchange=e=>{ addPhotos([...e.target.files]); e.target.value=''; };
    $('fDefectPhoto').onchange=e=>{ addDefectPhoto(state.defectPhotoTarget, [...e.target.files]); e.target.value=''; };
    $('lbX').onclick=closeLB; $('lbPrev').onclick=()=>lbStep(-1); $('lbNext').onclick=()=>lbStep(1);
    $('lb').onclick=e=>{ if(e.target.id==='lb') closeLB(); };
    document.addEventListener('keydown', e=>{
      if($('lb').classList.contains('on')){ if(e.key==='Escape') closeLB(); else if(e.key==='ArrowLeft') lbStep(-1); else if(e.key==='ArrowRight') lbStep(1); return; }
      if(e.key==='Escape') closeModals();
    });
    A.seedDefaults(); updateUserArea();
    $('lg_acct').addEventListener('keydown', e=>{ if(e.key==='Enter') $('lg_pw').focus(); });
    $('lg_pw').addEventListener('keydown', e=>{ if(e.key==='Enter') doLogin(); });
    DB.migrateFromLocalStorage().then(()=>maybeSeedDemo()).catch(()=>{}).finally(()=>{ go(A.current() ? 'list' : 'login'); });
  }

  return { init, go, backToList, renderList,
    newInspection, openInspection, deleteInspection,
    recalc, clearDraft, savePiece, editPiece, deletePiece, saveConcl, setMeta, toggleGU, toggleCard,
    openSev, pickSev, pickSevGU, exportJSON, openReport,
    saveComments, clearSign, cycleLayout, closeReport,
    doLogin, logout, openUsers, addUserPrompt };
})();
document.addEventListener('DOMContentLoaded', FQC.app.init);
