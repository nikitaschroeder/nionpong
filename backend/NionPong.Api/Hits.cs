using Microsoft.EntityFrameworkCore;

namespace NionPong.Api;

public class HitEvent
{
    public int Id { get; set; }
    public int CupId { get; set; }
    public DateTime ReceivedAt { get; set; }
}

// Nullable so a missing cupId in the body is rejected instead of becoming 0.
public record CreateHitRequest(int? CupId);

public static class HitValidation
{
    public const int MinCupId = 1;
    public const int MaxCupId = 20;

    public static bool IsValidCupId(int? cupId) => cupId is >= MinCupId and <= MaxCupId;
}

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<HitEvent> Hits => Set<HitEvent>();

    // SQLite drops the DateTime kind; mark values read back as UTC so JSON ends in "Z".
    protected override void OnModelCreating(ModelBuilder b) =>
        b.Entity<HitEvent>().Property(h => h.ReceivedAt).HasConversion(
            v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
}
