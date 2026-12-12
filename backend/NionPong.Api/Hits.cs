using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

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

    public DbSet<Player> Players => Set<Player>();
    public DbSet<Game> Games => Set<Game>();

    // SQLite drops the DateTime kind; mark values read back as UTC so JSON ends in "Z".
    protected override void ConfigureConventions(ModelConfigurationBuilder c) =>
        c.Properties<DateTime>().HaveConversion<UtcConverter>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        // NOCASE so "Bob" and "bob" are the same player.
        b.Entity<Player>().Property(p => p.Name).UseCollation("NOCASE");
        b.Entity<Player>().HasIndex(p => p.Name).IsUnique();
        // Open is true or NULL, so this allows at most one running game.
        b.Entity<Game>().HasIndex(g => g.Open).IsUnique();
    }
}

public class UtcConverter() : ValueConverter<DateTime, DateTime>(
    v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
