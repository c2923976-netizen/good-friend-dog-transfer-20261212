# Good Friend Dog tag on the ESP32-S3 (new board, Dec 2026)

**Board:** "ESP32-S3 2025-V1.4". It uses the ESP32-S3-DevKitC-1 layout: two USB-C ports (COM and USB-OTG), and the pins are labelled with GPIO numbers.
- Arduino IDE: Board **ESP32S3 Dev Module**, port **COM12**. The port is the CH343 chip on the **COM** USB port.
- The Arduino IDE is at `D:\Aurdino\Arduino IDE`, with the ESP32 package 3.3.12.
- Chip check: ESP32-S3 rev 2, 16 MB flash.

## Pin plan (unplug USB before changing any wire)

| Part | Part pin | Board pin |
|---|---|---|
| RGB LED (common cathode) | long leg (−) | GND |
| | red, through 220 Ω | GPIO **4** |
| | green, through 220 Ω | GPIO **5** |
| | blue, through 220 Ω | GPIO **6** |
| Buzzer MH-FMD (sounds when its I/O is LOW) | VCC / GND / I/O | 3V3 / GND / GPIO **7** |
| OLED 0.96" (I2C, address 0x3C) | VCC / GND / SDA / SCL | 3V3 / GND / GPIO **8** / GPIO **9** |
| GPS/4G M100EG-C2 | (later) | UART on GPIO 17 / 18, own power supply. **Not yet.** |

**Pins we avoid:**
- 0, 3, 45, 46: start-up strapping pins.
- 19, 20: USB.
- 35–37: used by the memory on some boards.
- 43, 44: TX/RX, used by the Serial Monitor.
- 48: the board's built-in colour light.

**Power:** use the **3V3** pins for the parts, never 5V. GND is at the ends of both pin rows.

## Sketches (one step at a time)

1. `GoodFriendDogHelloS3`: board check. ✅ Works.
2. `GoodFriendDogRgbS3`: the RGB LED. It lights each colour pin alone, then shows the 4 modes (`i f c l x d`, `1 2 3`).
3. Next: the buzzer, then the OLED, then everything together, then Wi-Fi + the Node-RED server (`../../server`).
