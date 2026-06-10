/* codes.js — 真實碼表與欄位設定（抽自反編譯 Setting.txt / frmDefectValueGU.cs）
   全域 window.FQC.codes */
window.FQC = window.FQC || {};
FQC.codes = {
  // 瑕疵碼 D101~D707（QA-001C）
  defects: [
    {code:"D101",zh:"全匹性瑕疵",group:"主要瑕疵"},{code:"D102",zh:"超損",group:"主要瑕疵"},
    {code:"D103",zh:"異纖/飛花",group:"主要瑕疵"},{code:"D104",zh:"棉粒/結頭/粗節",group:"主要瑕疵"},
    {code:"D105",zh:"粗細紗",group:"主要瑕疵"},{code:"D106",zh:"織布瑕疵(漏針)",group:"主要瑕疵"},
    {code:"D107",zh:"斷紗(斷經/斷緯)",group:"主要瑕疵"},{code:"D108",zh:"橫檔/橫條",group:"主要瑕疵"},
    {code:"D109",zh:"針痕/直條",group:"主要瑕疵"},{code:"D110",zh:"染折/折痕",group:"主要瑕疵"},
    {code:"D111",zh:"擦傷/刮傷/勾紗",group:"主要瑕疵"},{code:"D112",zh:"油/髒/色污",group:"主要瑕疵"},
    {code:"D113",zh:"破洞修補痕",group:"主要瑕疵"},{code:"D114",zh:"破洞",group:"主要瑕疵"},
    {code:"D115",zh:"接疋",group:"主要瑕疵"},{code:"D116",zh:"印花瑕疵",group:"主要瑕疵"},
    {code:"D117",zh:"印花瑕疵(塞網)",group:"主要瑕疵"},{code:"D118",zh:"印花瑕疵(脫版)",group:"主要瑕疵"},
    {code:"D119",zh:"印花瑕疵(接版痕)",group:"主要瑕疵"},{code:"D120",zh:"印白",group:"主要瑕疵"},
    {code:"D201",zh:"風格不符",group:"外觀/手感"},{code:"D202",zh:"布面不平整",group:"外觀/手感"},
    {code:"D203",zh:"紗支不均",group:"外觀/手感"},{code:"D204",zh:"布面毛羽長",group:"外觀/手感"},
    {code:"D205",zh:"皺度不符",group:"外觀/手感"},{code:"D206",zh:"經向歪斜",group:"外觀/手感"},
    {code:"D207",zh:"格/條距不符",group:"外觀/手感"},{code:"D208",zh:"花版不符",group:"外觀/手感"},
    {code:"D209",zh:"起絨不良",group:"外觀/手感"},{code:"D301",zh:"手感不符",group:"外觀/手感"},
    {code:"D401",zh:"緯斜/緯弧過大",group:"規格"},
    {code:"D501",zh:"顏色不符",group:"色差"},{code:"D502",zh:"邊中色差",group:"色差"},
    {code:"D503",zh:"漸進色差",group:"色差"},{code:"D504",zh:"匹差過大",group:"色差"},
    {code:"D505",zh:"缸差過大",group:"色差"},{code:"D506",zh:"染色不均",group:"色差"},
    {code:"D601",zh:"布邊不良",group:"其他"},{code:"D602",zh:"捲邊",group:"其他"},
    {code:"D603",zh:"鬆/緊邊",group:"其他"},{code:"D604",zh:"波浪/荷葉邊",group:"其他"},
    {code:"D605",zh:"中央羅拉痕",group:"其他"},{code:"D606",zh:"包裝不良",group:"其他"},
    {code:"D607",zh:"異味",group:"其他"},{code:"D608",zh:"修布痕",group:"其他"},{code:"D609",zh:"背面瑕疵",group:"其他"},
    {code:"D701",zh:"匹長不足",group:"規格"},{code:"D702",zh:"匹重不足",group:"規格"},
    {code:"D703",zh:"幅寬不足",group:"規格"},{code:"D704",zh:"幅寬超寬",group:"規格"},
    {code:"D705",zh:"克重超重",group:"規格"},{code:"D706",zh:"克重過輕",group:"規格"},{code:"D707",zh:"克重不穩定",group:"規格"}
  ],
  // 標準單色結論碼 A01~C09
  conclusions: [
    {code:"A01",zh:"大貨品質在接受標準內"},{code:"A02",zh:"部分匹為B級,但單色結論為Agree"},
    {code:"A03",zh:"部分匹為C級打下,但單色結論為Agree"},{code:"B01",zh:"部分匹為B級"},
    {code:"B02",zh:"單色結論為Discuss"},{code:"B03",zh:"請業務確認B級品質"},
    {code:"B04",zh:"重驗後需補足損耗(或重修)"},{code:"B05",zh:"請擔保出貨"},
    {code:"C01",zh:"請返修C級品"},{code:"C02",zh:"請打下C級品"},
    {code:"C03",zh:"請返修C級品(大貨C級比例超過10%)"},{code:"C04",zh:"請打下C級品(大貨C級比例超過10%)"},
    {code:"C05",zh:"部份缸打掉"},{code:"C06",zh:"部份缸打掉/需重驗"},
    {code:"C07",zh:"大貨打下不出"},{code:"C08",zh:"大貨打下,需重驗"},{code:"C09",zh:"重驗後拒絕出貨"}
  ],
  // GU 客戶結論碼（DisplayID like 'G%'）
  conclusionsGU: [
    {code:"GA01",zh:"大貨品質在接受標準內"},{code:"GA02",zh:"部分匹為C級打下,但單色結論為Agree"},
    {code:"GC01",zh:"請返修C級品"},{code:"GC02",zh:"請打下C級品"}
  ],
  // GU 扣點：按瑕疵長度分 7 段（frmDefectValueGU.cs:53-100）→ {標準分 val, GU分 valGU, 長度文字 textGU}
  guSeverity: [
    {btn:"1", text:"≤1″",                  val:1, valGU:1},
    {btn:"2", text:"1.1″~3″",              val:1, valGU:3},
    {btn:"3", text:"3.1″~5″",              val:2, valGU:3},
    {btn:"4", text:"5.1″~6″",              val:2, valGU:5},
    {btn:"5", text:"6.1″~9″",              val:3, valGU:5},
    {btn:"6", text:"L:9.1″~10″ / W:9.1″~½W", val:4, valGU:5},
    {btn:"7", text:"L:>10″ / W:>½W",        val:4, valGU:10}
  ],
  // 設定/欄位
  defectGroupOrder: ["主要瑕疵","外觀/手感","色差","規格","其他"],
  appearance: [
    {k:"appearance",t:"外觀"},{k:"handFeel",t:"手感"},{k:"backSide",t:"背面"},
    {k:"shadeHE",t:"色差頭尾"},{k:"shadeEM",t:"色差邊中"},{k:"spec",t:"規格"},{k:"lotCancel",t:"整疋取消"}
  ],
  ctxFields: [
    {k:"poNo",t:"PO 編號"},{k:"styleNo",t:"款號"},{k:"custName",t:"客戶"},{k:"exportArea",t:"出口區"},
    {k:"vendorName",t:"供應商"},{k:"siteName",t:"廠別"},{k:"category",t:"布種大類"},{k:"contentDetail",t:"成分"},
    {k:"dyed",t:"染整"},{k:"orderQty",t:"訂單量"},{k:"uom",t:"單位"},{k:"validWidth",t:"有效幅寬"}
  ],
  // 出口區（euSettingType.MakerCountry，對應 ReportMail 收件人分區）
  exportAreas: ["VIETNAM","INDONESIA","TWN","CHN","CAB","CVN","IND","PHL","SAL","VIN","VIS"],
  conclusionByCode(code, isGU){
    const list = isGU ? this.conclusionsGU : this.conclusions;
    return list.find(c=>c.code===code) || null;
  }
};
