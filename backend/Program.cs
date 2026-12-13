using Microsoft.EntityFrameworkCore;
using DroneApi.Data;
using DroneApi.Hubs;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSignalR(); // Canlı yayın (SignalR) servisini ekledik

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=drone_data.db"));

// SignalR WebSocket bağlantıları için özel CORS izni
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173") // React'ın çalışacağı port
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials(); // SignalR canlı tüneli için şarttır
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

app.UseCors("AllowFrontend");
app.MapControllers();
app.MapHub<TelemetryHub>("/telemetryHub"); // Canlı yayın frekansımız: http://localhost:5132/telemetryHub

app.Run();

