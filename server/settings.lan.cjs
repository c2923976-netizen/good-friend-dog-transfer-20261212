const settings = require('./settings');
const local = require('./network.local.json');
if (!local.client || !local.adapter) throw new Error('Run node setup.cjs first');
module.exports = {
  ...settings,
  uiHost: "0.0.0.0",
  httpNodeMiddleware(req,res,next) {
    const ip=req.socket.remoteAddress;
    if (ip === "127.0.0.1") return next();
    if(req.method==="GET" && req.path==="/gfd/ping") return next();
    const wifi = require("os").networkInterfaces()[local.adapter] || [];
    if (!wifi.some(i=>i.address===req.socket.localAddress) ||
        !/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(ip) ||
        req.headers["x-gfd-client"] !== local.client || req.query.shown !== undefined)
      return res.status(403).json({error:"Use the updated GoodFriendDog app on the same Wi-Fi."});
    next();
  },
  httpAdminRoot: false,
  httpNodeCors: null,
};
