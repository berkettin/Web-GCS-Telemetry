import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import * as signalR from '@microsoft/signalr';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DroneIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: L.point(25, 41),
  iconAnchor: L.point(12, 41),
});

interface TelemetryData {
  id: number;
  droneId: string;
  latitude: number;
  longitude: number;
  altitude: number;
  speed: number;
  batteryPercentage: number;
  timestamp: string;
}

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function App() {
  const [history, setHistory] = useState<TelemetryData[]>([]);
  const [latest, setLatest] = useState<TelemetryData | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>('Bağlanıyor...');
  
  // Kamera / Video Kaydı State'leri
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch('http://localhost:5132/api/drone')
      .then((res) => res.json())
      .then((data: TelemetryData[]) => {
        setHistory(data);
        if (data.length > 0) {
          setLatest(data[data.length - 1]);
        }
      })
      .catch((err) => console.error('Geçmiş veri çekilemedi:', err));

    const connection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5132/telemetryHub')
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => setConnectionStatus('CANLI BAĞLANTI AKTİF'))
      .catch((err) => {
        console.error('SignalR Hatası:', err);
        setConnectionStatus('Bağlantı Hatası');
      });

    connection.on('ReceiveTelemetryUpdate', (newData: TelemetryData) => {
      setLatest(newData);
      setHistory((prev) => [...prev, newData]);
    });

    return () => {
      connection.stop();
    };
  }, []);

  // Bilgisayardan DJI videosu seçildiğinde çalışır
  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
    }
  };

  // Kamerayı / Kaydı kapatıp siyah ekrana döndürür
  const handleCloseCamera = () => {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    setVideoUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const currentPosition: [number, number] = latest
    ? [latest.latitude, latest.longitude]
    : [40.7731, 30.3948];

  const routeCoordinates: [number, number][] = history.map((item) => [
    item.latitude,
    item.longitude,
  ]);

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif', backgroundColor: '#0f172a', color: 'white' }}>
      {/* SOL PANEL: KAMERA EKRANI + TELEMETRİ GÖSTERGELERİ */}
      <div style={{ width: '380px', padding: '16px', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#38bdf8' }}>İHA YER KONTROL</h2>
          <span style={{ padding: '4px 8px', borderRadius: '4px', backgroundColor: connectionStatus.includes('AKTİF') ? '#065f46' : '#991b1b', fontSize: '0.75rem', fontWeight: 'bold' }}>
            ● {connectionStatus}
          </span>
        </div>

        {/* OPTİK KAMERA / KAYIT GÖRÜNTÜ EKRANI */}
        <div style={{ backgroundColor: '#000000', borderRadius: '8px', border: '1px solid #334155', overflow: 'hidden', position: 'relative' }}>
          <div style={{ padding: '6px 10px', backgroundColor: '#1e293b', fontSize: '0.75rem', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>EO/IR KAMERA AKIŞI</span>
            <span style={{ color: videoUrl ? '#22c55e' : '#ef4444', fontWeight: 'bold' }}>
              {videoUrl ? '● KAYITTAN OYNATILIYOR' : '● SİNYAL YOK'}
            </span>
          </div>

          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              autoPlay
              loop
              style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block', backgroundColor: '#000' }}
            />
          ) : (
            <div style={{ width: '100%', height: '200px', backgroundColor: '#000000', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#64748b', gap: '6px' }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 'bold', letterSpacing: '1px', color: '#94a3b8' }}>KAMERA KAPALI</span>
              <span style={{ fontSize: '0.75rem' }}>Canlı yayın veya uçuş kaydı bekleniyor</span>
            </div>
          )}

          {/* Kamera Kontrol Butonları */}
          <div style={{ padding: '8px', backgroundColor: '#1e293b', display: 'flex', gap: '8px' }}>
            <input
              type="file"
              accept="video/mp4,video/webm,video/mov"
              ref={fileInputRef}
              onChange={handleVideoUpload}
              style={{ display: 'none' }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{ flex: 1, padding: '6px', backgroundColor: '#0284c7', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
            >
              Uçuş Kaydı Seç (.MP4)
            </button>
            {videoUrl && (
              <button
                onClick={handleCloseCamera}
                style={{ padding: '6px 10px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
              >
                Kapat
              </button>
            )}
          </div>
        </div>

        {/* TELEMETRİ KARTLARI */}
        {latest ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div style={cardStyle}>
              <span style={labelStyle}>HAVA ARACI</span>
              <strong style={valueStyle}>{latest.droneId}</strong>
            </div>
            <div style={cardStyle}>
              <span style={labelStyle}>BATARYA</span>
              <strong style={{ ...valueStyle, color: latest.batteryPercentage < 25 ? '#ef4444' : '#22c55e' }}>
                %{latest.batteryPercentage}
              </strong>
            </div>
            <div style={cardStyle}>
              <span style={labelStyle}>İRTİFA</span>
              <strong style={valueStyle}>{latest.altitude.toFixed(1)} m</strong>
            </div>
            <div style={cardStyle}>
              <span style={labelStyle}>HIZ</span>
              <strong style={valueStyle}>{latest.speed.toFixed(1)} km/s</strong>
            </div>
            <div style={{ ...cardStyle, gridColumn: 'span 2' }}>
              <span style={labelStyle}>GPS KOORDİNATLARI</span>
              <div style={{ fontSize: '0.85rem', marginTop: '2px', color: '#e2e8f0' }}>
                Enlem: {latest.latitude.toFixed(5)} | Boylam: {latest.longitude.toFixed(5)}
              </div>
            </div>
          </div>
        ) : (
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Telemetri verisi bekleniyor...</p>
        )}
      </div>

      {/* SAĞ PANEL: CANLI TAKTİK HARİTA */}
      <div style={{ flex: 1 }}>
        <MapContainer center={currentPosition} zoom={15} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapUpdater center={currentPosition} />
          
          {latest && (
            <Marker position={currentPosition} icon={DroneIcon}>
              <Popup>
                <strong>{latest.droneId}</strong> <br />
                İrtifa: {latest.altitude} m | Hız: {latest.speed} km/s
              </Popup>
            </Marker>
          )}

          {routeCoordinates.length > 1 && (
            <Polyline positions={routeCoordinates} color="#38bdf8" weight={4} />
          )}
        </MapContainer>
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  backgroundColor: '#1e293b',
  padding: '10px',
  borderRadius: '6px',
  border: '1px solid #334155',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.7rem',
  color: '#94a3b8',
  marginBottom: '2px',
};

const valueStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#f8fafc',
};
