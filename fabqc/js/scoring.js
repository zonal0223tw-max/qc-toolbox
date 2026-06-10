/* scoring.js — 4-point 計分引擎（完全照反編譯 frmMain.cs:5477 GetTtlPtyPts / 5564 GetTtlPtyPtsGU / 4429 ShowLot）
   純函式，已用單元案例驗證。全域 window.FQC.score */
window.FQC = window.FQC || {};
FQC.score = (function(){
  const round = (n,d)=>{ const f=10**d; return Math.round((n+Number.EPSILON)*f)/f; };
  const GSEV = {A:0,B:1,C:2}, GNAME = ['A','B','C'];

  function denomOf(p){ return Number(p.checkedYds)||Number(p.stickerYds)||0; }
  function appFailOf(p){ return FQC.codes.appearance.some(a=>p.appearance && p.appearance[a.k]); }

  // 標準軌：疋計分
  function piece(p){
    let ttl=0, hasAll=false;
    for(const d of (p.defects||[])){ if(d.value==='All') hasAll=true; else ttl+=Number(d.value)||0; }
    const denom = denomOf(p);
    const avg = denom>0 ? round(ttl/denom*100,1) : 0;
    const loss = avg>10 ? round((avg-10)*0.3,2) : 0;   // = avg*0.3-3 (clsGroupColor.DefectRate)
    const appFail = appFailOf(p);
    let grade = (hasAll||appFail) ? 'C' : avg<=10 ? 'A' : avg<=33 ? 'B' : 'C';
    return {ttlPts:ttl, avgPts:avg, lossRate:loss, grade, hasAll, appFail};
  }

  // GU 軌：疋計分（門檻 73，無 B 級；損耗率仍用標準分）
  function pieceGU(p){
    let ttlGU=0, hasAll=false;
    for(const d of (p.defects||[])){ if(d.value==='All') hasAll=true; else ttlGU+=Number(d.valueGU)||0; }
    const denom = denomOf(p);
    const avgGU = denom>0 ? round(ttlGU/denom*100,1) : 0;
    const appFail = appFailOf(p);
    let grade = (hasAll||appFail) ? 'C' : avgGU<=73 ? 'A' : 'C';
    return {ttlPts:ttlGU, avgPts:avgGU, lossRate:piece(p).lossRate, grade, hasAll, appFail};
  }

  function scorer(isGU){ return isGU ? pieceGU : piece; }

  // 缸/色 彙總：各疋平均取門檻等級，再以最差疋等升等
  function rollup(pieces, isGU){
    if(!pieces || !pieces.length) return {avg:0, loss:0, grade:'A', count:0};
    const sc = scorer(isGU);
    const avg = round(pieces.reduce((s,p)=>s+sc(p).avgPts,0)/pieces.length,1);
    const loss = avg>10 ? round((avg-10)*0.3,2) : 0;
    const base = isGU ? (avg<=73?'A':'C') : (avg<=10?'A':avg<=33?'B':'C');
    const worst = Math.max(...pieces.map(p=>GSEV[sc(p).grade]));
    return {avg, loss, grade:GNAME[Math.max(GSEV[base],worst)], count:pieces.length};
  }

  // 把一筆驗布(insp)整體最差色等算出（清單用）
  function overallGrade(insp){
    if(!insp.results || !insp.results.length) return 'A';
    const isGU = !!insp.isGU;
    const worst = Math.max(...insp.results.map(r=>GSEV[rollup(r.pieces,isGU).grade]));
    return GNAME[worst];
  }

  return {round, piece, pieceGU, scorer, rollup, overallGrade, GSEV, GNAME};
})();
