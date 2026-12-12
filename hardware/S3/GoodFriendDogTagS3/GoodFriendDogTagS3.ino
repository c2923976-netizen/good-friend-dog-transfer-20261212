// GoodFriendDogTagS3.ino 至 Good Friend Dog ESP32-S3 上 的 狗牌: 光+声音+屏幕
//
// 此版本可运行, 无需网络: 模式来自串行监视器( 类型字母)。
// 与应用程序的连接()Wi-Fi → Node-RED 服务器 {% this board) 是 Codex 的下一个任务 :
// 见./.README.md 下方的一切准备就绪 来来来来 setMode与
// 服务器模式和光、 嗡嗡和屏幕跟随。
//
// 四模式(与应用软件相同,), 土, 土, 土, TAG_MODES 内 data/mock.js):
//   =蓝色、呼吸、无声的朋友 =绿色3秒+快乐的鸣声,然后身份
//   失落 = 红色, 2 闪光/ 秒, 警报铃声, "I AM LOST, 请带我回家" (停留到找到为止)
//   检查中检查=橙色,2眨眼+1哔,然后识别身份
// 丢失标记保存在董事会的记忆中, 所以丢失标记即使电池变换后也仍然会丢失。
//
// WINW(见./)(见./)/(见./)(见./)(见./)(见./)(见./README.md):  RGB LED 绿色/红/蓝 绿色 4 / 5 / 6 (各各 220 x x x x x) 长腿
//                             -1-1-1-1 7型      OLED SDA Q GPIO 8 SCL GPIO 9 (均在 3V3 上)
// 试验:序列监视器,11500,型号i/f/l/x/c/d/b,以及按 Enter。

#include <Wire.h>        // I2C, 用于 OLED
#include <Preferences.h> // 电断电( 保持“ 丢失 ” ) 所幸的小型记忆
#include <WiFi.h>        // APP LINK (Dec 2026): joins your Wi-Fi
#include <HTTPClient.h>  // APP LINK: asks the Node-RED server (GET) what the app set
#include <WebServer.h>   // STAGE MODE: the tag answers the app itself (no laptop)
#include <uri/UriBraces.h> // STAGE MODE: addresses with a {} part, e.g. /gfd/tag/{}/mode
#include <LittleFS.h>    // STAGE MODE: the web app's files, stored in the board's flash memory

// APP LINK: Wi-Fi name, password and the server address live in a PRIVATE file next to this one,
// arduino_secrets.h (git-ignored, never uploaded). __has_include = "does that file exist?".
// Without it the tag still works with the Serial Monitor letters, just not with the app.
#if __has_include("arduino_secrets.h")
#include "arduino_secrets.h"
#else
const char* wifiName = "";
const char* wifiPassword = "";
const char* serverUrl = "";
#endif

// Direct computer test: both the laptop and tag use the same open campus Wi-Fi.
// Set this to 0 later to switch back to the private phone hotspot from arduino_secrets.h.
#define USE_DIRECT_LAB_WIFI 0
const char* directWifiName = "XJTU_STU";
const char* directWifiPassword = "";
const char* directServerUrl = "http://10.180.138.207:1880";

// 此狗牌的 ID: 与应用程序中的狗狗牌 ID相同 (Lucky = GFD-3F9C)
const char* tagId = "GFD-3F9C"; // 将此狗牌链接到 Luckuck 的文本 ID 文本
const char* dogName = "LUCKY";

// - - - - - - - - - 哪个 - - - LED 您有 -- -- -- -- --
// 0=正常 RGB LED 3 彩腿(R、G、B)在GPIO 4、5、6上4、5、6
// 1="聪明" LED GPIO 4 (WS2812/NeoPixel type) 上有一个数据插针(DIN)。
#define LED_IS_SMART 0 // 如果您使用智能 LED 挂式

// - - - - - - - - 派斯 - - - - - -
const int redPin = 4;   // (智能 LED:它的断线线),是的,
const int greenPin = 5; // 绿脚 LED
const int bluePin = 6; // 蓝色的蓝色 LED
const int buzzerPin = 7; // 当这个针子是LOW时, 嗡嗡声响起
const int sdaPin = 8; // OLED 数据线(自失能)
const int sclPin = 9; // OLED 时钟线(SCL)

// 应用程序的狗牌颜色(红色、绿色、蓝色、0.255),如果稍后,用眼睛来标注。时,请用眼睛标出 LED 外观不同 来 来 来 来 来 来 来 来 来 来 来 来 来 来 来 来 来 来 来 来
const uint8_t friendColour[] = {94, 148, 80};     // #5E9450
const uint8_t identityColour[] = {102, 114, 192}; // #6672C0
const uint8_t lostColour[] = {210, 96, 79};       // #D2604F
const uint8_t checkinColour[] = {224, 129, 47};   // #E0812F

enum Mode { IDENTITY, FRIEND, LOST, CHECKIN }; // 四个可能的狗牌模式
const char* modeNames[] = {"identity", "friend", "lost", "checkin"}; // 与文本一样的模式名称,与 enum 的顺序相同

const char* activeWifiName() {
  return USE_DIRECT_LAB_WIFI ? directWifiName : wifiName;
}

const char* activeWifiPassword() {
  return USE_DIRECT_LAB_WIFI ? directWifiPassword : wifiPassword;
}

const char* activeServerUrl() {
  return USE_DIRECT_LAB_WIFI ? directServerUrl : serverUrl;
}

Mode mode = IDENTITY; // 以正常身份模式开始
unsigned long started = 0;   // 当前模式开始时间( ms)
bool demo = false;            // d= 自动循环模式
bool testingBuzzer = false;   // b = 一个短试声
unsigned long buzzerTestStarted = 0; // 当试验声响起的时候,声
Preferences memory;           // 失去的旗帜就在这里
bool memoryReady = false; // 内存正确打开时为真

// ================= OLED 屏幕( 显示丢失信件) ===================
uint8_t screenAddress = 0; // 屏幕的 I2C 地址( 0 = 找不到)
bool screenReady = false; // 一旦屏幕回答时真实

bool screenWriteFailed = false;
void sendToScreen(uint8_t type, const uint8_t* bytes, size_t count) { // 帮助助手: 给屏幕发送一 I2C 消息
  Wire.beginTransmission(screenAddress); // 开始对屏幕聊天
  Wire.write(type); // 说“命令”或“像素”
  Wire.write(bytes, count); // 发送字节
  if (Wire.endTransmission() != 0) screenWriteFailed = true; // 完成; 屏幕现在对屏幕起作用
}

void startScreen() { // 帮助助手: 准备屏幕一次
  Wire.begin(sdaPin, sclPin, 100000); // SDA = GPIO 8, SCL = GPIO 9, 100 kHz
  for (uint8_t address : {0x3C, 0x3D}) { // 尝试地址 0x3C 先, 然后 0x3D
    Wire.beginTransmission(address); // 锁定这个地址
    if (Wire.endTransmission() == 0) { screenAddress = address; screenReady = true; break; } // 答对:保存地址,标记就绪
  }
  if (!screenReady) { Serial.println("OLED not found (the tag still works without it)"); return; } // 屏幕 No 屏幕: 向它报告并跳过其余

  // 128 x 64 SSD1306 屏幕的启动设置。 它开始暗( 0xAE = 显示关闭)。
  const uint8_t init[] = { // 字元列表: SSD1306 启动命令
    0xAE,0xD5,0x80,0xA8,0x3F,0xD3,0x00,0x40,
    0x8D,0x14,0x20,0x00,0xA1,0xC8,0xDA,0x12,
    0x81,0x7F,0xD9,0xF1,0xDB,0x40,0xA4,0xA6
  };
  sendToScreen(0x00, init, sizeof(init)); // 将启动配方作为命令发送到
  Serial.printf("OLED ready at 0x%02X\n", screenAddress); // 报表屏幕地址
}

// Five columns per glyph, top pixel in bit zero.
const char letters[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -!";
const uint8_t glyphs[][5] = {
 {126,9,9,9,126},{127,73,73,73,54},{62,65,65,65,34},{127,65,65,34,28},
 {127,73,73,73,65},{127,9,9,9,1},{62,65,73,73,122},{127,8,8,8,127},
 {0,65,127,65,0},{32,64,65,63,1},{127,8,20,34,65},{127,64,64,64,64},
 {127,2,12,2,127},{127,4,8,16,127},{62,65,65,65,62},{127,9,9,9,6},
 {62,65,81,33,94},{127,9,25,41,70},{70,73,73,73,49},{1,1,127,1,1},
 {63,64,64,64,63},{31,32,64,32,31},{63,64,56,64,63},{99,20,8,20,99},
 {3,4,120,4,3},{97,81,73,69,67},
 {62,81,73,69,62},{0,66,127,64,0},{66,97,81,73,70},{33,65,69,75,49},
 {24,20,18,127,16},{39,69,69,69,57},{60,74,73,73,48},{1,113,9,5,3},
 {54,73,73,73,54},{6,73,73,41,30},{0,0,0,0,0},{8,8,8,8,8},{0,0,95,0,0}
};
static_assert(sizeof(glyphs)/5 == sizeof(letters)-1, "Incomplete font");
void clearScreen() {
  // 清除每一个像素。
  const uint8_t fullScreen[] = {0x21,0,127,0x22,0,7}; // 字节列表: “全屏” 绘图区域
  const uint8_t blank[16] = {}; // 0=16 深柱形,16字节为 0 = 16 黑
  sendToScreen(0x00, fullScreen, sizeof(fullScreen)); // 选择整个屏幕作为绘图区域
  for (int block = 0; block < 64; block++) sendToScreen(0x40, blank, sizeof(blank)); // 64 x 16 字节 = 每一个像素关闭
}

void drawLine(const char* text, uint8_t page, bool big) {
  const int scale = big ? 2 : 1;
  const int step = scale*5+1;
  const int width = strlen(text)*step-1;
  if (width < 1 || width > 128 || page+scale > 8) return;
  const uint8_t left = (128-width)/2;
  uint8_t pixels[2][128] = {};
  for (int i=0; text[i]; ++i) {
    const char* letter = strchr(letters,text[i]);
    if (!letter) continue;
    for (int col=0; col<5; ++col) {
      uint8_t bits = glyphs[letter-letters][col];
      uint16_t value = big ? 0 : bits;
      if (big) for (int bit=0; bit<7; ++bit)
        if (bits & (1<<bit)) value |= 3u << (2*bit);
      for (int copy=0; copy<scale; ++copy) {
        int x = i*step + col*scale + copy;
        pixels[0][x] = value & 255;
        pixels[1][x] = value >> 8;
      }
    }
  }
  const uint8_t pos[] = {0x21,left,uint8_t(left+width-1),0x22,page,uint8_t(page+scale-1)};
  sendToScreen(0,pos,sizeof(pos));
  for (int row=0; row<scale; ++row)
    for (int x=0; x<width; x+=16)
      sendToScreen(0x40,pixels[row]+x,width-x<16 ? width-x : 16);
}

void showModeScreen(Mode next) {
  static int drawn = -1;
  if (!screenReady || drawn == next) return;
  screenWriteFailed = false;
  clearScreen();
  switch (next) {
    case IDENTITY:
      drawLine(dogName,1,true);
      drawLine(tagId,4,false);
      drawLine("TAP PHONE HERE",6,false);
      break;
    case FRIEND:
      drawLine("HELLO",1,true);
      drawLine("FRIEND!",5,true);
      break;
    case CHECKIN:
      drawLine("CHECKED",1,true);
      drawLine("IN",5,true);
      break;
    case LOST:
      drawLine("I AM LOST",1,true);
      drawLine("PLEASE TAKE",3,true);
      drawLine("ME HOME",5,true);
      break;
  }
  const uint8_t on = 0xAF;
  sendToScreen(0,&on,1);
  if (!screenWriteFailed) drawn = next;
  Serial.printf("Display: %s %s\n", modeNames[next], screenWriteFailed ? "error" : "ok");
}

// ============ == 模式======
void setMode(Mode next) { // 帮助工具: 切换标记到新模式
  showModeScreen(next);
  // 只在“ 丢失” 更改时保存( 存储芯片如果一直写的话会磨损)。
  if (memoryReady && (mode == LOST) != (next == LOST)) memory.putBool("lost", next == LOST);
  mode = next; // 记住新模式新模式
  started = millis(); // 重新启动模式的时钟
  Serial.printf("Mode: %s\n", modeNames[next]); // 打印新模式名称
}

// 在亮度( 0 = 关闭. 255 = 满) 显示颜色。
void showColour(const uint8_t colour[], unsigned int brightness) { // 辅助辅助工具: 点亮 LED 颜色颜色中的
  const uint8_t r = colour[0] * brightness / 255; // 红色部分, 由亮度缩放
  const uint8_t g = colour[1] * brightness / 255; // 绿色部分, 以亮度为缩放
  const uint8_t b = colour[2] * brightness / 255; // 蓝色部分, 由亮度缩放蓝色部分蓝色部分, 由
#if LED_IS_SMART // 智能代码代码 LED 挂式
  rgbLedWrite(redPin, r, g, b);       // 智能智能 LED:GPIO 4的一个数据线
#else // 普通三腿的代码 LED
  analogWrite(redPin, r);             // 正常 RGB LED: 每颜色一品脱( PWM)
  analogWrite(greenPin, g); // 绿色亮度绿绿绿绿亮度
  analogWrite(bluePin, b); // 蓝色亮度
#endif
}

// 铃声有一个投球, 所以每个模式都有自己的节奏。
void updateBuzzer(unsigned long elapsed) { // 帮助帮助程序: 模式的嗡嗡模式
  bool beep = false; // 以“ 无声音” 开头
  if (testingBuzzer && millis() - buzzerTestStarted >= 150) testingBuzzer = false; // 150 毫秒后测试声响结束
  switch (mode) { // 选择当前模式的节奏
    case FRIEND: beep = elapsed < 70 || (elapsed >= 130 && elapsed < 280); break; // "双比蜂"鸣叫
    case LOST: {                                                                 // 每3秒2个蜂声
      unsigned long phase = elapsed % 3000; // 3- 秒周期内的位置位置
      beep = phase < 110 || (phase >= 220 && phase < 330); // 和220-330 毫秒
      break; // 处理完本案后本案
    }
    case CHECKIN: beep = elapsed < 100; break;                                   // 一小声
    case IDENTITY: break;                                                        // 静静
  }
  digitalWrite(buzzerPin, beep || testingBuzzer ? LOW : HIGH); // LOW = 声音
}

// ================= APP LINK: Wi-Fi + Node-RED server (Dec 2026) =================
// HOW THE APP CONTROLS THE TAG:
//   App (Expo Go) → POST /gfd/tag/GFD-3F9C/mode → Node-RED on the laptop (../../../server)
//   This board → GET /gfd/tag/GFD-3F9C every 1.5 s → {"mode":"lost","updated":1765...} → setMode(...)
// The waiting for the network happens in a SEPARATE task, so the LED keeps breathing smoothly.

// A 1-item "mailbox" (FreeRTOS queue): the network task drops the new mode in, loop() takes it out.
QueueHandle_t serverModes = nullptr;

// Temporary Wi-Fi diagnostic: print the connection status while waiting to join.
unsigned long nextWifiStatusPrint = 0;

// Find "key":"text" in the server's answer. In: the answer, the key. Out: the text ("" if missing).
String jsonText(const String& json, const char* key) {
  const int at = json.indexOf(String("\"") + key + "\""); // where "key" starts
  if (at < 0) return "";
  const int colon = json.indexOf(':', at);          // the ":" after the key
  const int first = json.indexOf('"', colon + 1);   // opening quote of the value
  const int last = json.indexOf('"', first + 1);    // closing quote
  return (first < 0 || last < 0) ? "" : json.substring(first + 1, last);
}
// Same for "key":number. Out: the number (0 if missing). uint64_t = a big whole number (ms times are big).
uint64_t jsonNumber(const String& json, const char* key) {
  const int at = json.indexOf(String("\"") + key + "\"");
  if (at < 0) return 0;
  const int colon = json.indexOf(':', at);
  return colon < 0 ? 0 : strtoull(json.c_str() + colon + 1, nullptr, 10); // text → number
}

// The network task: runs forever next to loop(). Asks the server every 1.5 s.
// "updated" = when the app last changed the mode. Only a NEW "updated" counts as a new command.
// GPS UART is independent of the USB serial monitor.
HardwareSerial gpsSerial(1);
struct GpsFix {
  double lat;
  double lng;
  unsigned long sampledAt;
  bool valid;
};
QueueHandle_t gpsFixes = nullptr;

// Query the modem without printing identifiers or changing its APN.
const char* cellQueries[] = {"AT+CPIN?", "AT+CSQ", "AT+CEREG?", "AT+CGATT?", "AT+CGACT?", "AT+CIPGSMLOC=?"};
int pendingCell = -1;
void readCellStatus(const char* line) {
  if (pendingCell < 0) return;
  int a,b;
  if (!strncmp(line,"+CPIN:",6))
    Serial.printf("Cell: SIM %s\n",strstr(line,"READY") ? "ready" : "not ready");
  if (sscanf(line,"+CSQ: %d",&a)==1) Serial.printf("Cell: RSSI %d\n",a);
  if (sscanf(line,"+CEREG: %d,%d",&a,&b)==2) Serial.printf("Cell: registration %d\n",b);
  if (sscanf(line,"+CGATT: %d",&a)==1) Serial.printf("Cell: attached %d\n",a);
  if (sscanf(line,"+CGACT: %d,%d",&a,&b)==2) Serial.printf("Cell: context %d active %d\n",a,b);
  if (!strcmp(line,"ERROR") || !strncmp(line,"+CME ERROR",10)) {
    Serial.printf("Cell: %s rejected\n",cellQueries[pendingCell]);
    pendingCell = -1;
  } else if (!strcmp(line,"OK")) {
    if (pendingCell==5) Serial.println("Cell: LBS test accepted");
    pendingCell = -1;
  }
}
// One local USB request, never an automatic or recurring lookup.
bool wantLbs=false, lbsActive=false, bearerReady=false, lbsDone=false;
int lbsStage=0;
unsigned long lbsSince=0;
const char* lbsCommands[]={
  "AT+SAPBR=2,1","AT+SAPBR=3,1,\"CONTYPE\",\"GPRS\"",
  "AT+SAPBR=3,1,\"APN\",\"\"","AT+SAPBR=1,1","AT+SAPBR=2,1","AT+CIPGSMLOC=1,1"
};
void lbsSend(int n){
  lbsStage=n;
  lbsSince=millis();
  bearerReady=false;
  gpsSerial.println(lbsCommands[n]);
  Serial.printf("LBS status: stage %d\n",n);
}
void lbsResponse(const char* line){
  int code;
  double lat,lon;
  if(sscanf(line,"+SAPBR: 1,%d",&code)==1) bearerReady=(code==1);
  if(lbsStage==5 && !lbsDone && !strncmp(line,"+CIPGSMLOC:",11)){
    lbsDone=true;
    int fields=sscanf(line,"+CIPGSMLOC: %d,%lf,%lf",&code,&lat,&lon);
    if(fields==3 && code==0 && lat>=-90 && lat<=90 && lon>=-180 && lon<=180 && (lat!=0 || lon!=0)){
      Serial.printf("LocalLBS: %.7f,%.7f\n",lat,lon);
    } else Serial.printf("LBS status: result %d\n",fields>0?code:-1);
  }
  const bool fail=!strcmp(line,"ERROR") || !strncmp(line,"+CME ERROR",10);
  if(!fail && strcmp(line,"OK"))return;
  if(lbsStage==0) lbsSend(bearerReady?5:1);
  else if(lbsStage==3) lbsSend(4);
  else if(fail || (lbsStage==4 && !bearerReady)){
    Serial.printf("LBS status: failed stage %d\n",lbsStage);
    lbsActive=false;
  } else if(lbsStage==5){
    if(!lbsDone) Serial.println("LBS status: no result");
    lbsActive=false;
  } else lbsSend(lbsStage+1);
}
void readGps() {
  static char line[256];
  static size_t length = 0;
  static bool overflow = false;
  static unsigned long lastQuery = 0;
  static bool powerRequested = false;
  static unsigned long lastReply = 0;
  static bool powered = false;
  static bool powerPending = false;
  static int lastFixStatus = -1;
  // Read only bytes already received, keeping the LED loop responsive.
  while (gpsSerial.available()) {
    const char c = gpsSerial.read();
    if (c == '\r') continue;
    if (c != '\n') {
      if (length < sizeof(line) - 1) line[length++] = c;
      else overflow = true;
      continue;
    }
    line[length] = '\0';
    if(lbsActive){
      if(!overflow) lbsResponse(line);
      overflow=false; length=0; continue;
    }
    if (!overflow) readCellStatus(line);
    if (!overflow && powerPending && strcmp(line, "OK") == 0) {
      powered = true;
      lastReply = millis();
      powerPending = false;
    }
    if (!overflow && strncmp(line, "+CGNSINF:", 9) == 0 && gpsFixes) {
      lastReply = millis();
      GpsFix fix{};
      int running = 0;
      int fixed = 0;
      // Skip the UTC field, then read signed decimal latitude and longitude.
      const int fields = sscanf(line, "+CGNSINF: %d,%d,%*[^,],%lf,%lf", &running, &fixed, &fix.lat, &fix.lng);
      fix.valid = fields == 4 && running == 1 && fixed == 1 &&
        fix.lat >= -90 && fix.lat <= 90 && fix.lng >= -180 && fix.lng <= 180;
      fix.sampledAt = millis();
      xQueueOverwrite(gpsFixes, &fix);
      if (fix.valid) Serial.printf("Geo: %.6f,%.6f\n",fix.lat,fix.lng);
      else Serial.println("Geo: unavailable");
      if (lastFixStatus != fix.valid) {
        Serial.println(fix.valid ? "GPS: fix ready" : "GPS: responding, waiting for satellites");
        lastFixStatus = fix.valid;
      }
      // A separately powered GPS board may have restarted.
      if (fields >= 1 && running == 0) powered = false;
    }
    length = 0;
    overflow = false;
  }
  if(lbsActive) {
    if(millis()-lbsSince>35000){lbsActive=false;Serial.println("LBS status: timeout");}
    return;
  }
  if(wantLbs && millis()-lastQuery>1600 && millis()-lastQuery<2000 && length==0){
    wantLbs=false; lbsActive=true; lbsDone=false; pendingCell=-1; powerPending=false;
    lbsSend(0); return;
  }
  if (powered && millis() - lastReply >= 6000) powered = false;
  static unsigned long lastCell = 0;
  static int step = 0;
  static unsigned long cellCycle = 0;
  if (powerRequested && millis()-lastQuery >= 900 && millis()-lastQuery < 1500 &&
      (step || millis()-lastCell>=30000 || lastCell==0) && cellCycle!=lastQuery) {
    powerPending=false;
    cellCycle=lastQuery;
    lastCell=millis();
    pendingCell=step;
    gpsSerial.println(cellQueries[step]);
    step=(step+1)%6;
  }
  if (!powerRequested || millis() - lastQuery >= 2000) {
    pendingCell=-1;
    lastQuery = millis();
    powerRequested = true;
    powerPending = !powered;
    gpsSerial.println(powerPending ? "AT+CGNSPWR=1" : "AT+CGNSINF");
  }
}

void askServer(void*) {
  uint64_t lastUpdated = 0; // the last change we already showed
  bool first = true;        // the very first answer after switching on
  const String address = String(activeServerUrl()) + "/gfd/tag/" + tagId; // Node-RED tag endpoint
  while (true) {
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient request;
      // "?shown=lost" tells the server what the LED (and screen) show RIGHT NOW, so the app can display
      // the real tag: e.g. after Friend's 3 s the tag goes back to Identity by itself.
      String asking = address + "?shown=" + modeNames[mode];
      GpsFix fix{};
      if (gpsFixes && xQueuePeek(gpsFixes, &fix, 0) == pdPASS && fix.valid && millis() - fix.sampledAt < 5000) {
        asking += "&lat=" + String(fix.lat, 6) + "&lng=" + String(fix.lng, 6);
      }
      request.setConnectTimeout(2500); // give up after 2.5 s (server off) instead of hanging
      request.setTimeout(2500);
      const bool requestStarted = request.begin(asking); // false means the URL could not be opened
      const int statusCode = requestStarted ? request.GET() : -1; // -1 means no HTTP request was sent
      if (statusCode == HTTP_CODE_OK) { // 200 = OK
        const String json = request.getString();
        const String value = jsonText(json, "mode");
        const uint64_t updated = jsonNumber(json, "updated");
        if (updated > 0 && updated != lastUpdated) { // something new from the app
          Mode next = IDENTITY;
          bool known = true;
          if (value == "lost") next = LOST;
          else if (value == "identity") next = IDENTITY;
          else if (value == "friend") next = FRIEND;
          else if (value == "checkin") next = CHECKIN;
          else known = false;
          // Just switched on: only take lasting states (lost / identity), so an old "friend" does not replay.
          if (known && (!first || next == LOST || next == IDENTITY)) {
            xQueueOverwrite(serverModes, &next); // put it in the mailbox for loop()
            Serial.println("App says: " + value);
          }
          lastUpdated = updated;
        }
        first = false;
      } else {
        // Temporary diagnostic: show whether the request started and what HTTP status came back.
        Serial.printf("Server request failed: start=%s, status=%d\n", requestStarted ? "yes" : "no", statusCode);
      }
      request.end(); // close the connection
    }
    vTaskDelay(pdMS_TO_TICKS(1500)); // wait 1.5 s without stopping the LED
  }
}

// ================= STAGE MODE: the tag's own Wi-Fi + web server (Dec 2026) =================
// For presenting WITHOUT the laptop. Node-RED stays the normal path (see askServer above).
//   1. The tag makes its own Wi-Fi called "GoodFriendDog-3F9C" (open, no password).
//   2. The phone joins it and opens http://192.168.4.1 in Safari.
//   3. The tag sends the web app (stored in its flash memory with LittleFS) and answers the SAME
//      /gfd/... addresses as Node-RED, so the app does not need to know which one it talks to.
// Map tiles need the internet, so the map background stays empty on the tag's Wi-Fi.
const char* tagWifiName = "GoodFriendDog-3F9C"; // the name the phone shows in Settings › Wi-Fi
const char* tagWifiPassword = "";               // "" = open network; or 8+ characters to lock it
WebServer web(80);       // port 80 = the normal web port, so the address needs no ":number"
bool filesReady = false; // true when the web app files were found in flash

Mode appMode = IDENTITY;      // the last mode the app asked for directly
uint64_t appModeUpdated = 0;  // when it asked (ms since the tag switched on; 0 = never)

// A small chat store, so two phones on the tag's Wi-Fi can still message each other.
struct Message { String id; int from; int to; String text; uint64_t ts; };
const int MAX_MESSAGES = 40;          // keep only the newest 40 (the board has little memory)
Message messages[MAX_MESSAGES];       // the stored messages, oldest first
int messageCount = 0;                 // how many are stored now
uint64_t ownerSeen[5] = {0, 0, 0, 0, 0}; // when owner 1..4 last asked (to show "Online")

// Turn text into safe JSON text: put a \ before " and \, and drop line breaks.
String jsonEscape(const String& text) {
  String out; // the safe copy
  for (size_t i = 0; i < text.length(); i++) { // look at every letter
    const char c = text[i]; // this letter
    if (c == '"' || c == '\\') { out += '\\'; out += c; } // " and \ need a \ in front
    else if (c == '\n' || c == '\r') out += ' '; // a line break becomes a space
    else out += c; // anything else stays
  }
  return out; // the escaped text
}

// Send a JSON answer. Out: the phone receives the text with status `code` (200 = OK, 400 = bad request).
void sendJson(int code, const String& json) {
  web.sendHeader("Access-Control-Allow-Origin", "*"); // the app may also call from another address
  web.sendHeader("Cache-Control", "no-store");         // always fresh answers, never cached
  web.send(code, "application/json", json); // send it
}

// GET /gfd/ping: "yes, the server is here" (the app's Connect button asks this first).
void answerPing() {
  sendJson(200, String("{\"ok\":true,\"server\":\"Good Friend Dog tag\",\"time\":") + millis() + "}");
}

// GET /gfd/tag/{tagId}: the mode the app set, plus what the LED shows right now (like Node-RED).
void answerTag() {
  const String asked = web.pathArg(0); // the {} part of the address, e.g. GFD-3F9C
  const uint64_t now = millis(); // the tag's clock (ms since it switched on)
  String json = "{\"tagId\":\"" + jsonEscape(asked) + "\""; // start the answer
  if (asked == tagId) { // this board's own tag: it is "online" (it is answering!)
    json += String(",\"mode\":\"") + modeNames[appMode] + "\",\"updated\":" + appModeUpdated; // what the app set
    json += String(",\"boardMode\":\"") + modeNames[mode] + "\",\"boardSeen\":" + now; // what the LED shows now
    GpsFix fix{}; // the newest GPS fix, if any
    if (gpsFixes && xQueuePeek(gpsFixes, &fix, 0) == pdPASS && fix.valid && millis() - fix.sampledAt < 5000) {
      json += ",\"location\":{\"lat\":" + String(fix.lat, 6) + ",\"lng\":" + String(fix.lng, 6) + ",\"seenAt\":" + now + "}"; // a live GPS point
    }
  } else {
    json += ",\"mode\":\"identity\",\"updated\":0"; // another dog's tag: not this board, so never "online"
  }
  json += String(",\"battery\":null,\"now\":") + now + "}"; // now = the tag's clock, so the app can compare
  sendJson(200, json);
}

// POST /gfd/tag/{tagId}/mode with {"mode":"lost"}: the app changes the light directly.
void answerSetMode() {
  if (web.pathArg(0) != tagId) { sendJson(200, "{\"ok\":true}"); return; } // another dog's tag: nothing to show here
  const String value = jsonText(web.arg("plain"), "mode"); // "plain" = the JSON the app sent
  Mode next; // the mode it asks for
  if (value == "lost") next = LOST;
  else if (value == "identity") next = IDENTITY;
  else if (value == "friend") next = FRIEND;
  else if (value == "checkin") next = CHECKIN;
  else { sendJson(400, "{\"error\":\"mode must be friend, identity, lost or checkin\"}"); return; } // unknown mode
  appMode = next; // remember it for GET /gfd/tag/...
  appModeUpdated = millis(); // and when it changed
  if (serverModes) xQueueOverwrite(serverModes, &next); // same mailbox as Node-RED: loop() applies it (Lost rules too)
  Serial.println("Phone (direct) says: " + value);
  sendJson(200, String("{\"tagId\":\"") + tagId + "\",\"mode\":\"" + value + "\",\"updated\":" + appModeUpdated + "}");
}

// POST /gfd/messages with {id, from, to, text}: store one chat message.
void answerSaveMessage() {
  const String body = web.arg("plain"); // the JSON the app sent
  const String text = jsonText(body, "text"); // the message text
  const int from = (int)jsonNumber(body, "from"); // sender's dog id (1-4)
  const int to = (int)jsonNumber(body, "to");     // receiver's dog id (1-4)
  if (text.length() == 0 || from < 1 || from > 4 || to < 1 || to > 4) { sendJson(400, "{\"error\":\"need from, to and text\"}"); return; }
  String id = jsonText(body, "id"); // the app's own id for the message (so it spots its echo)
  if (id.length() == 0) id = String(jsonNumber(body, "id")); // it may also be a number
  for (int i = 0; i < messageCount; i++) if (messages[i].id == id) { sendJson(200, "{\"ok\":true}"); return; } // sent twice: keep one
  if (messageCount == MAX_MESSAGES) { // full: drop the oldest
    for (int i = 1; i < MAX_MESSAGES; i++) messages[i - 1] = messages[i];
    messageCount--;
  }
  messages[messageCount++] = { id, from, to, text.substring(0, 300), (uint64_t)millis() }; // store it (max 300 letters)
  const Message& m = messages[messageCount - 1]; // the stored copy
  sendJson(200, "{\"id\":\"" + jsonEscape(m.id) + "\",\"from\":" + m.from + ",\"to\":" + m.to + ",\"text\":\"" + jsonEscape(m.text) + "\",\"ts\":" + m.ts + ",\"time\":\"\"}");
}

// GET /gfd/messages?me=1&since=0: my new messages + who is online (like Node-RED).
void answerInbox() {
  const int me = web.arg("me").toInt(); // my dog id
  const uint64_t since = strtoull(web.arg("since").c_str(), nullptr, 10); // newest time I already have
  if (me >= 1 && me <= 4) ownerSeen[me] = millis(); // I asked just now = I am online
  String json = "{\"messages\":["; // start the list
  bool firstOne = true; // no comma before the first message
  for (int i = 0; i < messageCount; i++) { // look at every stored message
    const Message& m = messages[i];
    if ((m.to == me || m.from == me) && m.ts > since) { // mine and newer
      if (!firstOne) json += ",";
      firstOne = false;
      json += "{\"id\":\"" + jsonEscape(m.id) + "\",\"from\":" + m.from + ",\"to\":" + m.to + ",\"text\":\"" + jsonEscape(m.text) + "\",\"ts\":" + m.ts + ",\"time\":\"\"}";
    }
  }
  json += "],\"online\":["; // owners who asked in the last 10 s, except me
  firstOne = true;
  for (int id = 1; id <= 4; id++) {
    if (id != me && ownerSeen[id] > 0 && millis() - ownerSeen[id] < 10000) { if (!firstOne) json += ","; firstOne = false; json += id; }
  }
  json += String("],\"time\":") + millis() + "}";
  sendJson(200, json);
}

// The file type the phone needs, from the file's ending (e.g. ".js" → JavaScript).
String fileType(const String& path) {
  if (path.endsWith(".html")) return "text/html";
  if (path.endsWith(".js")) return "application/javascript";
  if (path.endsWith(".css")) return "text/css";
  if (path.endsWith(".json")) return "application/json";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".svg")) return "image/svg+xml";
  if (path.endsWith(".ico")) return "image/x-icon";
  if (path.endsWith(".ttf")) return "font/ttf";
  if (path.endsWith(".webp")) return "image/webp";
  return "text/plain"; // anything else
}

// FNV-1a: turns an address into an 8-letter code, e.g. "/index.html" → "1a2b3c4d".
// The web files are stored under these short codes (w/<code>.gz) because the flash file system can't
// hold very long paths. Must match fnv1a() in pack-stage-web.js exactly.
String fnv1a(const String& text) {
  uint32_t hash = 0x811c9dc5; // FNV start value
  for (size_t i = 0; i < text.length(); i++) { hash ^= (uint8_t)text[i]; hash *= 0x01000193; } // mix each byte in
  char code[9]; // 8 letters + end mark
  snprintf(code, sizeof(code), "%08x", (unsigned)hash); // as 8 hex letters
  return String(code);
}

// Any other address: a file of the web app (e.g. /_expo/static/js/web/index-....js).
// Files are stored gzip-compressed; the phone unpacks them itself.
void answerFile() {
  String path = web.uri(); // the address asked for
  if (path.endsWith("/")) path += "index.html"; // a folder means its index page
  String stored = "/w/" + fnv1a(path) + ".gz"; // where that file is kept
  if (!filesReady || !LittleFS.exists(stored)) { // not a file: the app's own page (it finds its way)
    path = "/index.html";
    stored = "/w/" + fnv1a(path) + ".gz";
    if (!filesReady || !LittleFS.exists(stored)) { web.send(404, "text/plain", "Web app files are not on the tag yet"); return; }
  }
  File file = LittleFS.open(stored, "r"); // open it
  web.sendHeader("Cache-Control", path == "/index.html" ? "no-cache" : "max-age=86400"); // big files: phone keeps them 1 day
  web.streamFile(file, fileType(path)); // send it; .gz adds "Content-Encoding: gzip" itself
  file.close();
}

// The web task: runs next to loop() so sending big files never stops the LED animation.
void webTask(void*) {
  while (true) { web.handleClient(); vTaskDelay(pdMS_TO_TICKS(2)); } // answer the phones, then rest 2 ms
}

// Start the tag's own Wi-Fi and its web server. Called from startNetwork().
void startStageMode() {
  WiFi.softAP(tagWifiName, tagWifiPassword[0] ? tagWifiPassword : nullptr); // nullptr = no password
  filesReady = LittleFS.begin(false); // false = never erase the flash if it cannot be read
  Serial.printf("Tag Wi-Fi \"%s\": phone opens http://%s  (web app files: %s)\n", tagWifiName,
                WiFi.softAPIP().toString().c_str(), filesReady ? "ready" : "MISSING");
  web.on("/gfd/ping", HTTP_GET, answerPing);
  web.on(UriBraces("/gfd/tag/{}/mode"), HTTP_POST, answerSetMode);
  web.on(UriBraces("/gfd/tag/{}/battery"), HTTP_POST, [] { sendJson(200, "{\"ok\":true}"); }); // the phone never sends this; just say OK
  web.on(UriBraces("/gfd/tag/{}"), HTTP_GET, answerTag);
  web.on("/gfd/messages", HTTP_POST, answerSaveMessage);
  web.on("/gfd/messages", HTTP_GET, answerInbox);
  web.onNotFound(answerFile); // everything else = the web app's files
  web.begin();
  xTaskCreate(webTask, "web", 8192, nullptr, 1, nullptr); // 8 KB memory for the task
}

// While trying to join the laptop's Wi-Fi, the radio hops between channels, which drops phones from the
// tag's own Wi-Fi. So after 20 s without success (e.g. on stage, no laptop) the tag stops trying.
bool joiningWifi = false;          // true while trying to join the laptop's Wi-Fi
unsigned long stopJoiningAt = 0;   // when to give up

// Start the tag's own Wi-Fi (always) and join the laptop's Wi-Fi + Node-RED (if arduino_secrets.h is filled in).
void startNetwork() {
  serverModes = xQueueCreate(1, sizeof(Mode)); // the 1-item mailbox (Node-RED and the direct phone both use it)
  WiFi.mode(WIFI_AP_STA);      // both at once: its own Wi-Fi (AP) AND a normal Wi-Fi device (STA)
  startStageMode();            // the tag's own Wi-Fi + web server, laptop or not
  if (!activeWifiName()[0] || !activeServerUrl()[0]) { Serial.println("No Wi-Fi settings: Node-RED link off (tag Wi-Fi and Serial letters still work)"); return; }
  joiningWifi = true;
  stopJoiningAt = millis() + 20000; // give the laptop's Wi-Fi 20 s
  WiFi.setAutoReconnect(true); // reconnect by itself if the Wi-Fi drops

  // Temporary diagnostic: scan before connecting so the radio is free to scan.
  const int networkCount = WiFi.scanNetworks();
  Serial.printf("Wi-Fi scan found %d networks\n", networkCount);
  bool hotspotFound = false;
  for (int i = 0; i < networkCount; i++) {
    if (WiFi.SSID(i) == activeWifiName()) {
      hotspotFound = true;
      Serial.printf("Hotspot found: signal %d dBm, encryption %d\n", WiFi.RSSI(i), WiFi.encryptionType(i));
    }
  }
  if (!hotspotFound) Serial.println("Configured hotspot was not found in the scan");
  WiFi.scanDelete();

  // Temporary diagnostic: the disconnect reason pinpoints a password or encryption failure.
  WiFi.onEvent([](WiFiEvent_t event, WiFiEventInfo_t info) {
    if (event == ARDUINO_EVENT_WIFI_STA_DISCONNECTED) {
      Serial.printf("Wi-Fi disconnect reason: %d\n", info.wifi_sta_disconnected.reason);
    }
  });
  WiFi.begin(activeWifiName(), activeWifiPassword());
  Serial.printf("Joining Wi-Fi \"%s\"...\n", activeWifiName());
  nextWifiStatusPrint = millis() + 5000; // first diagnostic after five seconds
  xTaskCreate(askServer, "ask-server", 8192, nullptr, 1, nullptr); // 8 KB memory for the task
}

// ============= 开始========
void setup() { // 电源运行一次
  pinMode(buzzerPin, OUTPUT); // 铃铃响针发出信号
  digitalWrite(buzzerPin, HIGH); // 安静
#if !LED_IS_SMART // 仅限正常三腿 LED
  pinMode(redPin, OUTPUT); // 红色针发送电源
  pinMode(greenPin, OUTPUT); // 绿色针发出电源
  pinMode(bluePin, OUTPUT); // 蓝色针向外发送电源
#endif
#ifdef RGB_BUILTIN // 只有当董事会有内嵌颜色时 LED
  rgbLedWrite(RGB_BUILTIN, 0, 0, 0); // 板上的小灯光 关闭
#endif
  Serial.begin(115200); // USB 115200 Baud 时发来的信息
  delay(500); // 等待串行监视器连接
  Serial.printf("\n=== Good Friend Dog tag %s ===\n", tagId); // 狗牌 ID 标题行标题
  startScreen(); // 查找并准备屏幕
  memoryReady = memory.begin("goodfrienddog", false); // 打开保存的设置区域“好友狗”
  // 电源失效前就已经没电了?还是没电了,我还没电,我还没电,
  setMode(memoryReady && memory.getBool("lost", false) ? LOST : IDENTITY);
  Serial.println("Type i, f, c, l, x, d or b and press Enter."); // 解释已键入命令
  // GPS carrier powered independently, TXD to GPIO 18 and RXD to GPIO 17.
  gpsFixes = xQueueCreate(1, sizeof(GpsFix));
  gpsSerial.begin(115200, SERIAL_8N1, 18, 17);
  startNetwork(); // APP LINK: Wi-Fi + server
}

bool wifiWasConnected = false; // APP LINK: to print only when the Wi-Fi state changes

void loop() {
  static unsigned long lastReport = 0;
  if (millis()-lastReport >= 1500) {
    lastReport = millis();
    Serial.printf("Mode: %s\n",modeNames[mode]);
  }
  readGps(); // Read GPS responses without waiting.
  // 一次又一次运行
  // APP LINK: say when the Wi-Fi connects or drops (and the address the router gave the tag)
  const bool connected = WiFi.status() == WL_CONNECTED;
  if (joiningWifi && connected != wifiWasConnected) {
    wifiWasConnected = connected;
    if (connected) Serial.println("Wi-Fi connected, tag address " + WiFi.localIP().toString() + ", asking " + activeServerUrl());
    else Serial.println("Wi-Fi not connected (retrying)");
  }
  // STAGE MODE: no laptop Wi-Fi after 20 s? Stop trying, so phones on the tag's Wi-Fi stay connected.
  if (joiningWifi && !connected && !wifiWasConnected && millis() >= stopJoiningAt) {
    joiningWifi = false;
    WiFi.setAutoReconnect(false); // stop retrying
    WiFi.disconnect(false);       // false = keep the radio (and the tag's own Wi-Fi) on
    Serial.println("Laptop Wi-Fi not found: stage mode only (restart the tag to try again)");
  }
  // Temporary diagnostic: status 1 means the hotspot is not visible and 4 means joining failed.
  if (joiningWifi && !connected && millis() >= nextWifiStatusPrint) {
    Serial.printf("Wi-Fi status code: %d (1=not found, 4=join failed, 6=disconnected)\n", WiFi.status());
    nextWifiStatusPrint = millis() + 5000; // print again only after five seconds
  }
  // APP LINK: a new mode from the app? While Lost, only Lost or Found (identity) count, like the letters.
  Mode fromApp;
  if (serverModes && xQueueReceive(serverModes, &fromApp, 0) == pdPASS) {
    if (mode != LOST || fromApp == LOST || fromApp == IDENTITY) { demo = false; setMode(fromApp); }
  }

  // 输入命令( 没有应用程序的测试) 代码: 服务器模式也将到达这里。
  // ”虽然丢失,但只接受丢失或找到(x/身份),就像应用程序一样。
  while (Serial.available()) { // 正在等待打印信函时重复字
    const char command = Serial.read(); // 选择下一个已键入字母
    if (command == 'Q' && !lbsActive) wantLbs=true;
    else if (command == 'b') { testingBuzzer = true; buzzerTestStarted = millis(); } // b=测试哔声,开始定时器
    else if (command == 'x') { demo = false; setMode(IDENTITY); } // x= 发现: 回回身份
    else if (command == 'l') { demo = false; setMode(LOST); } // l=失传:总是允许
    else if (mode != LOST) { // 仅在未丢失时其它字母
      switch (command) { // 选择与字母匹配的模式
        case 'i': demo = false; setMode(IDENTITY); break; // i=身份识别
        case 'f': demo = false; setMode(FRIEND); break; // f=朋友
        case 'c': demo = false; setMode(CHECKIN); break; // c=报到
        case 'd': demo = true; setMode(IDENTITY); break; // d=自动降压
      }
    }
  }

  const unsigned long elapsed = millis() - started; // 自此模式开始时间
  updateBuzzer(elapsed); // 播放这个时刻的嗡嗡播放节奏
  switch (mode) { // 在当前模式下运行光光模式
    case IDENTITY: { // 蓝呼吸 蓝呼吸
      // 蓝色呼吸灯：1.5 秒渐亮，1.5 秒渐暗。
      const unsigned int phase = elapsed % 3000; // 3- 秒周期内的位置位置
      const unsigned int ramp = phase < 1500 ? phase : 3000 - phase; // 数数上1.5秒,然后向下退
      showColour(identityColour, 12 + ramp * 243 / 1500); // 12 (dim) 至 255 (全)
      if (demo && elapsed >= 4500) setMode(FRIEND); // 4.5秒后开始演示
      break; // 处理完本案后本案
    }
    case FRIEND: // 绿色固固
      showColour(friendColour, 255); // 3 秒为固绿色绿色
      if (elapsed >= 3000) setMode(demo ? CHECKIN : IDENTITY); // 3s 后3s 后,继续
      break; // 处理完本案后本案
    case LOST: // 红色闪亮
      showColour(lostColour, elapsed % 500 < 250 ? 255 : 0); // 2 闪光一秒秒
      break; // 处理完本案后本案
    case CHECKIN: // 双眨两眼橙橙色
      showColour(checkinColour, elapsed < 1000 || (elapsed >= 2000 && elapsed < 3000) ? 255 : 0); // Two orange flashes, one second each.
      if (elapsed >= 4000) setMode(IDENTITY); // Give the board and app time to report and display Check-in.
      break; // 处理完本案后本案
  }
  delay(10); // 短暂等待，避免循环持续满速运行
}
