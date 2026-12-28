// BigGo 查詢結果的假資料：欄位和真的回應一樣，標題、賣家、價格和網址都是編的（真的回應裡有賣家的帳號和商店名稱，不放進公開的 repo）。
// 每一筆：[賣場, 價格, 標題, 旗標, 其他]；旗標 a＝廣告，x＝已下架；其他可以給 seller（很長的帳號，看版面會不會切掉）和 max（同一件商品最貴的款式）。同一個標題可以重複出現，真的回應也是這樣。
const MARKET = {
  shopee: ['tw_bid_shopee', '蝦皮購物', n => 'https://shopee.tw/product/1/' + n, n => 'https://cf.shopee.tw/file/test' + n],
  yahoo: ['tw_bid_ybid', 'Yahoo拍賣', n => 'https://tw.bid.yahoo.com/item/' + n, n => 'https://img.yec.tw/ob/image/test' + n + '.jpg'],
  iopen: ['tw_mall_iopenmall', 'iOPEN Mall', n => 'https://mall.iopenmall.tw/000000/index.php?action=product_detail&prod_no=T' + n, n => 'https://mall.iopenmall.tw/website/uploads_product/website_0/T' + n + '_1.jpg?hash=1'],
  rakuten: ['tw_pmall_rakuten', '樂天市場', n => 'https://www.rakuten.com.tw/shop/test/product/' + n + '/', n => 'https://tshop.r10s.com/000/test/' + n + '.jpg'],
};
function answer(q, first, rows, extra) {
  const known = {};
  const list = rows.map((r, i) => {
    const [nindex, store, page, image] = MARKET[r[0]], flag = r[3] || '', more = r[4] || {}, no = known[r[0] + r[2]] || (known[r[0] + r[2]] = first + i), oid = String(no), purl = page(oid), pic = image(oid);      // a repeated listing keeps its number
    return { nindex, oid, subscribe_id: null, history_id: nindex + '-' + oid, item_id: nindex + ':' + oid, is_ad: flag.includes('a'), is_group: false, is_offline: flag.includes('x'), is_notfound: false, is_expired: false, is_adult: false,
      is_multiple_product: false, is_subscribe: false, title: r[2], purl, affurl: '/r/?i=' + nindex + '&id=' + oid + '&purl=' + encodeURIComponent(purl) + '&lb=product_searchpage&q=' + encodeURIComponent(q) + '&rs=1.test',
      image: pic, gallery_count: 0, origin_image: pic, cata: [], symbol: '$', currency: 'TWD', multiple: { min_price: more.max ? r[1] : 0, max_price: more.max || 0, model_id: '', title: '', current_price: 0 }, price: r[1], price_range_min: null, price_range_max: null,
      count_result_store: null, count_result_product: null, store: { image: 'https://img2.biggo.com/16x,test/' + nindex, link: '/store/?i=' + nindex, name: store, discount_info: '', rate_desc: '', is_cashback: false }, has_shop: true,
      shop: { name: '測試賣家 ' + oid, username: more.seller || 'testseller' + oid, uid: oid, location: '', seller_credit: 10 }, price_diff_real: 0, product_nindex_price: [], subscribe_tags: [], subscribe_time: null };
  });
  return Object.assign({ result: true, total: list.filter(x => !x.is_ad).length, total_page: 1, pure_total: list.length, ec_count: 0, mall_count: 1, bid_count: list.length, size: 25, took: 60, is_shop: false, is_suggest_query: false, is_ypa: false, is_adsense: true,
    q_suggest: '', arr_suggest: [], offline_count: list.filter(x => x.is_offline).length, spam_count: 0, promo: [], filter: {}, top_ad_count: 0, group: null, recommend_group: null, list, biggo_c: null, price_range: null }, extra || {});
}
const gun = '樂高 LEGO sw585 風暴兵 人偶 附武器（星戰 75055）', like = '【測試玩具】相容 樂高 積木 風暴兵 sw585 同款 單隻袋裝';
const sealed = '全新未拆 樂高 LEGO 75810 怪奇物語 測試商品甲', cn = 'LEGO乐高 75810 怪奇物语 积木 测试商品乙';
module.exports = {
  sw0585: answer('LEGO sw0585', 101, [
    ['shopee', 505, '【測試積木】LEGO 樂高 風暴兵 人偶 sw0585 全新 出自 75055'],
    ['shopee', 505, '測試人偶店 星際大戰 Stormtrooper sw0585 樂高正版'],
    ['shopee', 620, '【測試積木屋】樂高 LEGO 星戰 風暴兵【75055/75060/sw0585】', '', { seller: 'testsellerwithaverylongname' }],
    ['shopee', 245, '風暴兵 SW0585 樂高 LEGO 人偶 測試商品丙', 'x'],
    ['shopee', 390, 'LEGO 樂高 SW0585 風暴兵 測試商品丁', 'x', { seller: '測試用的店名故意取得很長很長看會不會被切掉的積木人偶專賣店' }],
    ['shopee', 310, '【TEST】LEGO 樂高 星戰 Stormtrooper SW0585 單隻', 'x'],
    ['shopee', 370, '樂高 LEGO SW0585 二手 風暴兵 無盒', 'x'],
    ['shopee', 340, '<測試人偶小舖>樂高 LEGO T01 風暴兵 含武器 sw0585 75055/75060', 'x'],
  ]),
  sw585: answer('LEGO sw585', 201, [
    ['iopen', 430, gun, 'a'], ['yahoo', 29, like, 'a'], ['yahoo', 29, like], ['shopee', 540, gun],
    ['shopee', 880, '樂高 LEGO 風暴兵 SW585 人偶+載具 整組賣'],
    ['shopee', 415, '[測試人偶]樂高 LEGO 風暴兵 (sw585) 附槍', 'x'],
    ['shopee', 160, '風暴兵 sw585 樂高 LEGO 聖誕月曆 出的人偶', 'x'],
    ['iopen', 430, gun], ['iopen', 430, gun, 'a'], ['yahoo', 29, like, 'a'],
  ], { top_ad_count: 2 }),
  s75810: answer('LEGO 75810', 301, [
    ['yahoo', 24500, sealed, 'a'], ['yahoo', 1010, cn, 'a'],
    ['rakuten', 890, '壓克力展示盒 防塵 透明 適用 樂高 75810 測試款'],
    ['yahoo', 24500, sealed], ['yahoo', 1010, cn],
    ['yahoo', 2900, '樂高 LEGO 75810 怪奇物語 LED燈組 測試款'],
    ['shopee', 17200, 'LEGO 樂高 75810 怪奇物語 二手 已組裝 有盒'],
    ['shopee', 720, '樂高 LEGO 怪奇物語 75810 拆賣 Eleven 單隻人偶'],
    ['shopee', 398000, '樂高 LEGO 75810 測試商品戊（價格亂填）'],
    ['shopee', 19800, 'LEGO 75810 怪奇物語 樂高 測試商品己'],
    ['shopee', 23900, '樂高 LEGO 75810 顛倒世界 現貨 全新'],
    ['shopee', 1550, '樂高 LEGO 75810 怪奇物語 警長 單隻人偶'],
    ['shopee', 450, '樂高 LEGO 怪奇物語 75810 Joyce 人偶 無盒'],
    ['shopee', 20900, 'LEGO 樂高 stranger things 75810 盒子完整'],
    ['shopee', 21300, '樂高 LEGO 75810 Stranger Things 現貨 可面交'],
    ['shopee', 1210, '【測試代購】樂高 LEGO 怪奇物語 鑰匙圈 另有 75810'],
    ['shopee', 20400, '【測試小熊】🐻LEGO 樂高 75810 怪奇物語 全新未拆🐻', '', { max: 25500 }],
    ['shopee', 1130, '🚀測試熱賣🚀相容樂高 怪奇物語 75810 積木'],
    ['shopee', 2600, '【測試袋鼠】樂高 LEGO 75810 怪奇物語 全套人偶 沒有房子', '', { max: 9900 }],
    ['shopee', 90, '【訂製詢問】壓克力展示盒 適用於 Lego 樂高 75810'],
    ['yahoo', 2310, 'LEGO乐高 75810 怪奇物语 拼装积木 测试商品庚'],
    ['yahoo', 27500, '樂高 LEGO 75810 怪奇物語 二手 盒況佳【測試潮玩】'],
    ['yahoo', 610, '測試壓克力展示盒 適用樂高 75810'],
    ['shopee', 22600, '[測試店] LEGO 樂高 75810 顛倒世界'],
    ['yahoo', 870, '壓克力展示盒 樂高 75810 專用 有底座'],
    ['yahoo', 520, '防塵 壓克力展示盒 樂高 75810【測試雜貨小店】'],
    ['yahoo', 940, '壓克力展示盒 適用樂高 75810 加高款'],
    ['yahoo', 24500, sealed, 'a'], ['yahoo', 1010, cn, 'a'],
  ], { total: 212, total_page: 9, pure_total: 214, bid_count: 213, offline_count: 89, top_ad_count: 2 }),
};
