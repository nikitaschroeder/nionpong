using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NionPong.Api.Migrations
{
    /// <inheritdoc />
    public partial class RenameTimedToMinuteRush : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("UPDATE Games SET Mode = 'Minute Rush' WHERE Mode = 'Timed'");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("UPDATE Games SET Mode = 'Timed' WHERE Mode = 'Minute Rush'");
        }
    }
}
