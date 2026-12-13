# 🛸 İHA Taktik Yer Kontrol ve Telemetri İzleme Sistemi (Web GCS)

İnsansız Hava Araçlarından (İHA / DJI Drone) gelen telemetri verilerini (GPS konumu, irtifa, hız, batarya) ve EO/IR kamera görüntülerini gerçek zamanlı olarak harita üzerinde takip etmeyi ve yönetmeyi sağlayan Full-Stack Web Tabanlı Yer Kontrol İstasyonu yazılımıdır.

## 🚀 Mimari ve Kullanılan Teknolojiler

* **Backend:** C# (.NET 10 Web API), Entity Framework Core, SQLite
* **Gerçek Zamanlı İletişim:** SignalR (WebSockets)
* **Frontend:** React, TypeScript, Vite, Leaflet.js (OpenStreetMap)
* **Telemetri & Veri İşleme:** Python (Uçuş Simülatörü ve DJI `.SRT` Telemetri Ayrıştırıcı)

## ✨ Mevcut Özellikler

* **Canlı Harita Takibi:** SignalR üzerinden milisaniyelik gecikmeyle güncellenen harita konumu ve dinamik rota çizimi (Polyline).
* **EO/IR Kamera & Kayıt Oynatıcı:** Aktif yayın olmadığında bekleme (Standby) modu, uçuş kaydı (`.MP4`) seçildiğinde anlık görüntü akışı.
* **Kalıcı Kara Kutu (Flight Log):** Gelen tüm telemetri verilerinin SQLite veritabanında zaman damgalı (UTC) olarak saklanması.

## 🛠️ Kurulum ve Çalıştırma

1. **Backend Sunucusunu Başlatın:**
   ```bash
   cd backend
   dotnet run

2. **Frontend Arayüzünü Başlatın**
cd frontend
npm install
npm run dev

3. **Telemetri Simülatörünü Çalıştırın**
cd drone-processor
python simulator.py
