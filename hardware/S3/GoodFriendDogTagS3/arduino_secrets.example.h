// arduino_secrets.example.h — a TEMPLATE (safe to share). The real file is arduino_secrets.h.
//
// arduino_secrets.h is listed in .gitignore, so your Wi-Fi password is never uploaded to GitHub.
// The board and the laptop running Node-RED must be on the SAME Wi-Fi, and it must be 2.4 GHz
// (the ESP32-S3 cannot join 5 GHz-only Wi-Fi).

const char* wifiName = "YOUR-WIFI-NAME";         // the Wi-Fi name, exactly as the phone shows it
const char* wifiPassword = "YOUR-WIFI-PASSWORD"; // the Wi-Fi password
const char* serverUrl = "http://172.20.10.8:1880"; // the laptop running Node-RED (no "/" at the end)
