using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace NionPong.Api;

public static class UniqueSave
{
    // False when a unique index rejected the write.
    public static async Task<bool> TrySaveAsync(this AppDbContext db)
    {
        try
        {
            await db.SaveChangesAsync();
            return true;
        }
        catch (DbUpdateException ex) when (ex.InnerException is SqliteException { SqliteErrorCode: 19 })
        {
            return false;
        }
    }
}
