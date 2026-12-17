using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using NionPong.Api;

namespace NionPong.Tests;

public class MigrationTests : IDisposable
{
    private readonly string _dbFile = Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.db");

    public void Dispose()
    {
        SqliteConnection.ClearAllPools();
        File.Delete(_dbFile);
    }

    private AppDbContext Db() =>
        new(new DbContextOptionsBuilder<AppDbContext>().UseSqlite($"Data Source={_dbFile}").Options);

    [Fact]
    public async Task RenameTimedToMinuteRush_renames_existing_timed_games_to_minute_rush()
    {
        await using var db = Db();
        var migrator = db.GetService<IMigrator>();
        migrator.Migrate("20261212155938_AddPlayersAndGames");
        await db.Database.ExecuteSqlRawAsync("INSERT INTO Players (Id, Name) VALUES (1, 'Bob')");
        await db.Database.ExecuteSqlRawAsync(
            "INSERT INTO Games (PlayerId, Minutes, HitCount, Open, StartedAt, EndedAt) VALUES (1, 5, 12, NULL, '2026-12-12 10:00:00', '2026-12-12 10:05:00')");
        await db.Database.ExecuteSqlRawAsync(
            "INSERT INTO Games (PlayerId, Minutes, Open, StartedAt) VALUES (1, 7, 1, '2026-12-12 11:00:00')");

        migrator.Migrate();

        var games = await db.Games.OrderBy(g => g.Minutes).ToListAsync();
        Assert.Equal([5, 7], games.Select(g => g.Minutes));
        Assert.All(games, g => Assert.Equal("Minute Rush", g.Mode));
        Assert.Equal([null, true], games.Select(g => g.Open));
        await Assert.ThrowsAnyAsync<Exception>(() => db.Database.ExecuteSqlRawAsync(
            "INSERT INTO Games (PlayerId, Minutes, Open, StartedAt, Mode) VALUES (1, 3, 1, '2026-12-12 12:00:00', 'Minute Rush')"));
    }
}
