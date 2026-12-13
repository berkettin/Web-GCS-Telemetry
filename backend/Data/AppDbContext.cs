using Microsoft.EntityFrameworkCore;
using DroneApi.Models;

namespace DroneApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        // Veritabanındaki tablomuzun adı "Telemetries" olacak
        public DbSet<DroneTelemetry> Telemetries { get; set; }
    }
}
