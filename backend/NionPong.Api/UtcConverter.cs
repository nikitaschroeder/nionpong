using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace NionPong.Api;

public class UtcConverter() : ValueConverter<DateTime, DateTime>(
    v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
