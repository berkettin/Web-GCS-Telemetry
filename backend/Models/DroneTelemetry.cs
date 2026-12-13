namespace DroneApi.Models
{
    public class DroneTelemetry
    {
        public int Id { get; set; }
        public string DroneId { get; set; } = "DJI-01"; // Hangi drone'dan geldiği
        public double Latitude { get; set; }            // Enlem (Harita X konumu)
        public double Longitude { get; set; }           // Boylam (Harita Y konumu)
        public double Altitude { get; set; }            // İrtifa (Metre cinsinden yükseklik)
        public double Speed { get; set; }               // Hız (km/s veya m/s)
        public int BatteryPercentage { get; set; }      // Batarya yüzdesi (%0 - %100)
        public DateTime Timestamp { get; set; } = DateTime.UtcNow; // Verinin geldiği an
    }
}
