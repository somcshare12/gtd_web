using NATS.Client.Core;
using SpecterGateway.Contracts;
using System.Text.Json;

var jsonOptions = new JsonSerializerOptions
{
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
};

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("http://localhost:5173")
    .AllowAnyHeader()
    .AllowAnyMethod()));

builder.Services.AddSingleton<INatsConnection>(_ =>
    new NatsConnection(new NatsOpts { Url = "nats://localhost:4222" }));
 
var app = builder.Build();
app.UseCors();

app.MapGet("/", () => "SpecterGateway up");

app.MapGet("/api/stream", async (HttpContext ctx, INatsConnection nats, ILogger<Program> log) =>
{
    var subject = ctx.Request.Query["subject"].ToString();
    if (string.IsNullOrEmpty(subject))
    {
        ctx.Response.StatusCode = 400;
        await ctx.Response.WriteAsync("subject query parameter required");
        return;
    }

    ctx.Response.Headers.ContentType = "text/event-stream";
    ctx.Response.Headers.CacheControl = "no-cache";
    ctx.Response.Headers["X-Accel-Buffering"] = "no";

    log.LogInformation("SSE client connected — subject: {Subject}", subject);

    try
    {
        await foreach (var msg in nats.SubscribeAsync<string>(
            subject, cancellationToken: ctx.RequestAborted))
        {
            if (msg.Data is null)
            {
                log.LogWarning("Null payload on {Subject}, skipping", subject);
                continue;
            }

        //    log.LogInformation("Raw from NATS [{Subject}]: {Raw}", subject, msg.Data);

            try
            {
               // var report = JsonSerializer.Deserialize<HkReport>(msg.Data, jsonOptions);
                var report = JsonSerializer.Deserialize<HkNatsReport>(msg.Data, jsonOptions);
                if (report is null)
                {
                    log.LogWarning("Deserialized to null on {Subject}", subject);
                    continue;
                }

                var json = JsonSerializer.Serialize(report, jsonOptions);
                await ctx.Response.WriteAsync($"data: {json}\n\n", ctx.RequestAborted);
                await ctx.Response.Body.FlushAsync(ctx.RequestAborted);
            }
            catch (JsonException ex)
            {
                log.LogError("JSON parse failed on {Subject}: {Error}", subject, ex.Message);
            }
        }
    }
    catch (OperationCanceledException)
    {
        log.LogInformation("SSE client disconnected — subject: {Subject}", subject);
    }
});

app.MapGet("/api/telemetry/{sid:int}/range", async (
    int sid,
    string code,
    string span,        // e.g. "24 hours", "7 days"
    IConfiguration config,
    ILogger<Program> log) =>
{
    // Allowlist spans — never interpolate user input directly into SQL
    var allowed = new HashSet<string>
    {
        "1 hours", "6 hours", "12 hours", "24 hours", "3 days", "7 days"
    };

    if (!allowed.Contains(span))
        return Results.BadRequest($"Invalid span: {span}");

    // Safe to interpolate after allowlist check
    var sql = $@"
        SELECT time, eng_value AS value
        FROM telemetry_samples
        WHERE sid = @sid
          AND code = @code
          AND time >= NOW() - INTERVAL '{span}'
        ORDER BY time ASC;";

    var connStr = config.GetConnectionString("TimescaleDb");
    try
    {
        await using var conn = new Npgsql.NpgsqlConnection(connStr);
        var rows = await Dapper.SqlMapper.QueryAsync<TelemetryPoint>(
            conn, sql, new { sid, code });
        log.LogInformation("SID={Sid} code={Code} span={Span} → {Count} rows",
            sid, code, span, rows.Count());
        return Results.Ok(rows);
    }
    catch (Exception ex)
    {
        log.LogError(ex, "Query failed SID={Sid}", sid);
        return Results.Problem("Query failed", statusCode: 500);
    }
});

app.Run();

public record TelemetryPoint(DateTime Time, double Value);