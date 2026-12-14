using Microsoft.EntityFrameworkCore;

namespace NionPong.Api;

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
        // Open is true or NULL, so this allows at most one running game, in any mode.
        b.Entity<Game>().HasIndex(g => g.Open).IsUnique();
    }
}
