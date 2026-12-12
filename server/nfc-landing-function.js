// The iPhone opens this URL after the user taps the system NFC notification.
const tagId = String(msg.req.params.tagId || '').toUpperCase();
const dog = (global.get('nfcProfiles') || []).find(item => item.tagId === tagId);
msg.headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' };
if (!dog) {
  msg.statusCode = 404;
  msg.payload = 'Unknown Good Friend Dog tag';
  return msg;
}

const html = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const requestId = 'tag-' + msg._msgid;
const link = 'cn.edu.xjtu.cpd.goodfrienddog://meeting?tag=' +
  encodeURIComponent(tagId) + '&request=' + encodeURIComponent(requestId);
msg.payload = '<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>Good Friend Dog</title>' +
  '<style>body{font:18px system-ui;color:#28221e;background:#fff7ef;padding:10vh 24px}' +
  'main{max-width:420px;margin:auto}a{display:inline-block;background:#9e410b;color:white;' +
  'padding:14px 20px;border-radius:12px;text-decoration:none}h1{margin-bottom:.25em}p{line-height:1.55}</style>' +
  '<main><h1>' + html(dog.name) + '</h1><p>' + html(dog.breed) + ' · ' +
  html(dog.age) + ' 岁</p><p>狗牌编号 ' + html(tagId) + '</p>' +
  '<a href="' + html(link) + '">在 App 中记录见面</a></main></html>';
return msg;
