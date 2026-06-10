/* model.js — 資料模型，1:1 對齊後端 Group_EsQC 階層（為 A-2 接 WSFabQCApp 鋪路）
   全域 window.FQC.model */
window.FQC = window.FQC || {};
FQC.model = (function(){
  const z = n => String(n).padStart(2,'0');
  function stamp(d){ d=d||new Date(); return ''+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+z(d.getHours())+z(d.getMinutes())+z(d.getSeconds()); }
  // 離線暫時 ID：'9'+yyyymmddhhmmss（沿用桌面程式慣例，> 9e14 表示尚未 Mapping 正式單）
  function tempId(){ return '9'+stamp(); }
  function today(){ const d=new Date(); return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()); }
  const isOfflineId = id => String(id).startsWith('9') && String(id).length>=15;

  function blankPiece(){
    return {
      lot:'', piece:'',
      stickerYds:'', stickerKgs:'', checkedYds:'', checkedKgs:'',
      widthCut:'', widthFull:'', wM2:'', wYd:'',
      bowWidth:'', bowHigh:'', bow:'', skewWidth:'', skewHigh:'', skew:'',
      appearance:{},        // {appearance,handFeel,backSide,shadeHE,shadeEM,spec,lotCancel}
      memo:'',
      defects:[],           // [{code,zh,group,value,valueGU,textGU}]
      photos:[]             // 瑕疵照（Blob，存於 IndexedDB 記錄內）
    };
  }
  function blankColor(name){
    return {
      color: name || '(未命名色)',
      shippingQty:'', producedQty:'', uom:'',
      conclusion:   {pf:'Pass', code:'', appr:'', remark:''},      // 標準軌單色結論
      conclusionGU: {pf:'Pass', code:'', appr:'', remark:''},      // GU 軌
      isApprovalSample:false,
      pieces: []                                                    // Lot 由 piece.lot 動態分組
    };
  }
  function blankInspection(){
    const now = new Date().toISOString();
    return {
      id: tempId(),
      schema: 'Group_EsQC',
      createdAt: now, updatedAt: now,
      synced: false,                 // A-2：是否已上傳後端
      offline: true,
      applyForm: {                   // 對齊 ApplyForm DTO（離線手動輸入）
        poNo:'', poHeaderId:0, styleNo:'', oeFolderId:'', custName:'', exportArea:'',
        vendorName:'', siteName:'', vendorId:0, vendorSiteId:0, maker:'',
        category:'', subCategory:'', contentDetail:'', dyed:'', prtDyed:'',
        width:'', weight:'', validWidth:'', orderQty:'', uom:'',
        isLining:false, isKnitWithWoven:false, funFinh:''
      },
      qcType:'AllShipment',          // euQCType: FirstShipment | AllShipment
      realQcDate: today(),
      qcUser:{id:0, name:''},
      isGU:false, isEcolot:false,
      status:'Assigned',             // euResultStatus: Assigned | QCFinished
      is1stInspection:true, isReInspection:false,
      comments:{qc:'', supply:'', supplySign:'', manager:''},
      results:[ blankColor() ]
    };
  }

  // 補齊缺欄位（舊版/部分資料載入時用，避免缺 conclusionGU 等新欄位）
  function normalize(insp){
    if(!insp) return insp;
    insp.schema = insp.schema || 'Group_EsQC';
    if(typeof insp.isGU !== 'boolean') insp.isGU = false;
    insp.applyForm = insp.applyForm || {};
    insp.qcUser = insp.qcUser || {id:0, name:''};
    insp.comments = insp.comments || {qc:'', supply:'', supplySign:'', manager:''};
    insp.results = insp.results || [];
    insp.results.forEach(r=>{
      r.conclusion   = r.conclusion   || {pf:'Pass', code:'', appr:'', remark:''};
      r.conclusionGU = r.conclusionGU || {pf:'Pass', code:'', appr:'', remark:''};
      r.pieces = r.pieces || [];
      r.pieces.forEach(p=>{
        p.appearance = p.appearance || {};
        p.defects = p.defects || [];
        p.photos = p.photos || [];
        p.defects.forEach(d=>{
          if(d.valueGU===undefined) d.valueGU = (d.value==='All' ? 'All' : '0');
          if(d.textGU===undefined)  d.textGU = '';
          d.photos = d.photos || [];
        });
      });
    });
    if(!insp.results.length) insp.results.push(blankColor());
    return insp;
  }

  // 清單摘要
  function summary(insp){
    const a = insp.applyForm||{};
    return {
      id: insp.id,
      title: [a.poNo, a.styleNo].filter(Boolean).join(' / ') || '(未命名驗布)',
      cust: a.custName||'', vendor: a.vendorName||'', area: a.exportArea||'',
      date: insp.realQcDate||'', colors: (insp.results||[]).length,
      pieces: (insp.results||[]).reduce((s,r)=>s+(r.pieces||[]).length,0),
      grade: FQC.score.overallGrade(insp),
      gu: !!insp.isGU, synced: !!insp.synced,
      updatedAt: insp.updatedAt
    };
  }

  return {tempId, today, isOfflineId, blankPiece, blankColor, blankInspection, normalize, summary};
})();
