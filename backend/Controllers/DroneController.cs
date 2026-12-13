using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using DroneApi.Models;
using DroneApi.Data;
using DroneApi.Hubs;

namespace DroneApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DroneController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<TelemetryHub> _hubContext;

        // Hem veritabanını hem de SignalR yayın kulesini içeri alıyoruz
        public DroneController(AppDbContext context, IHubContext<TelemetryHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllTelemetry()
        {
            var data = await _context.Telemetries.ToListAsync();
            return Ok(data);
        }

        [HttpGet("latest")]
        public async Task<IActionResult> GetLatestTelemetry()
        {
            var latest = await _context.Telemetries
                .OrderByDescending(t => t.Id)
                .FirstOrDefaultAsync();

            if (latest == null)
                return NotFound("Henüz drone verisi gelmedi.");

            return Ok(latest);
        }

        [HttpPost]
        public async Task<IActionResult> ReceiveTelemetry([FromBody] DroneTelemetry newData)
        {
            newData.Timestamp = DateTime.UtcNow;

            // 1. Diske (SQLite) kalıcı kaydet
            _context.Telemetries.Add(newData);
            await _context.SaveChangesAsync();

            // 2. Harita ekranına CANLI olarak fırlat ("ReceiveTelemetryUpdate" kanalından)
            await _hubContext.Clients.All.SendAsync("ReceiveTelemetryUpdate", newData);

            return Ok(new { message = "Kaydedildi ve canlı yayınlandı", data = newData });
        }
    }
}

