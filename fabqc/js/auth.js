/* auth.js — 本機登入 / 使用者（離線優先，不需後端）
   密碼存 Base64（沿用原 FabQC SystemUser 的編碼方式，方便日後接 SystemUser；非真加密，僅本機 gate）。
   A-2 接後端時：login() 改呼叫 WSFabQCApp.GetSystemUserTableByAccount（經同源 adapter）即可換掉本機驗證。
   全域 window.FQC.auth */
window.FQC = window.FQC || {};
FQC.auth = (function(){
  const UKEY='fabqc_users', SKEY='fabqc_session';
  const b64 = s => btoa(unescape(encodeURIComponent(String(s))));   // UTF-8 safe
  const load = () => { try{ return JSON.parse(localStorage.getItem(UKEY)); }catch(e){ return null; } };
  const save = list => localStorage.setItem(UKEY, JSON.stringify(list));

  function seedDefaults(){
    let list = load();
    if(!list || !list.length){
      list = [
        {account:'admin', name:'管理員 Demo', role:'admin', pw:b64('111'), enabled:true},
        {account:'qc',    name:'驗貨員 Demo', role:'qc',    pw:b64('111'), enabled:true}
      ];
      save(list);
    }
    return list;
  }
  const users = () => load() || [];
  const find  = acct => users().find(x => x.account.toLowerCase() === String(acct||'').trim().toLowerCase());

  function login(acct, pw){
    const u = find(acct);
    if(!u) return {ok:false, err:'帳號不存在'};
    if(!u.enabled) return {ok:false, err:'帳號已停用'};
    if(u.pw !== b64(pw)) return {ok:false, err:'密碼錯誤'};
    const sess = {account:u.account, name:u.name, role:u.role};
    localStorage.setItem(SKEY, JSON.stringify(sess));
    return {ok:true, user:sess};
  }
  const current = () => { try{ return JSON.parse(localStorage.getItem(SKEY)); }catch(e){ return null; } };
  const logout  = () => localStorage.removeItem(SKEY);

  function addUser(u){
    const list = users();
    if(list.some(x => x.account.toLowerCase() === String(u.account||'').toLowerCase())) return {ok:false, err:'帳號已存在'};
    if(!u.account) return {ok:false, err:'帳號必填'};
    list.push({account:u.account.trim(), name:(u.name||u.account).trim(), role:u.role||'qc', pw:b64(u.pw||'111'), enabled:true});
    save(list); return {ok:true};
  }
  const removeUser = acct => save(users().filter(x => x.account !== acct));
  function setEnabled(acct, en){ const l=users(); const u=l.find(x=>x.account===acct); if(u){ u.enabled=en; save(l);} }
  function resetPw(acct, pw){ const l=users(); const u=l.find(x=>x.account===acct); if(u){ u.pw=b64(pw); save(l);} }

  return {seedDefaults, users, login, current, logout, addUser, removeUser, setEnabled, resetPw};
})();
