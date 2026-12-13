import time
import math
import urllib.request
import json

API_URL = "http://localhost:5132/api/drone"

# Adapazarı başlangıç koordinatları
center_lat = 40.7731
center_lon = 30.3948
angle = 0.0
battery = 100

print("İHA Uçuş Simülatörü Başlatıldı! Durdurmak için Ctrl+C yapın...")

while True:
    # Dairesel devriye rotası hesapla
    lat = center_lat + 0.003 * math.sin(angle)
    lon = center_lon + 0.004 * math.cos(angle)
    altitude = 120.0 + 15.0 * math.sin(angle * 2)
    speed = 38.0 + 5.0 * math.cos(angle)

    payload = {
        "droneId": "DJI-MINI-PRO",
        "latitude": round(lat, 6),
        "longitude": round(lon, 6),
        "altitude": round(altitude, 1),
        "speed": round(speed, 1),
        "batteryPercentage": max(10, int(battery))
    }

    try:
        req = urllib.request.Request(
            API_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        with urllib.request.urlopen(req) as response:
            print(f"Gönderildi -> Enlem: {payload['latitude']}, Boylam: {payload['longitude']}, İrtifa: {payload['altitude']}m")
    except Exception as e:
        print("Sunucuya bağlanılamadı (Backend açık mı?):", e)

    angle += 0.15
    battery -= 0.2
    time.sleep(1.5) # Her 1.5 saniyede bir yeni konum gönder
