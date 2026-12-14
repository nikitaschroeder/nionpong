using NionPong.BoxSimulator.Hits;
using NionPong.BoxSimulator.Led;

namespace NionPong.BoxSimulator.Endpoints;

public static class SimulatorEndpoints
{
    public static void MapSimulatorEndpoints(this IEndpointRouteBuilder app)
    {
        // JSON only: a cross-site form cannot send it, and a cross-site fetch would need a CORS preflight we never allow.
        app.MapPost("/api/hit/{cup:int}", async (int cup, HttpRequest request, IHitSendService hits) =>
        {
            if (!request.HasJsonContentType()) return Results.StatusCode(StatusCodes.Status415UnsupportedMediaType);
            if (!Cups.IsCup(cup)) return Results.BadRequest(Cups.RangeError);
            await hits.Invoke(cup);
            return Results.NoContent();
        });

        app.MapPost("/api/led/{cup:int}", async (int cup, LedRequest request, ILedSendService leds) =>
        {
            if (LedRequestValidator.Validate(cup, request) is { } error) return Results.BadRequest(error);
            await leds.Invoke(cup, request.Effect!, request.Color ?? "");
            return Results.NoContent();
        });

        app.MapGet("/api/cups", (CupLedState state) =>
        {
            var payloads = state.Snapshot();
            return Enumerable.Range(1, Cups.Count).Select(cup =>
            {
                var payload = payloads.GetValueOrDefault(cup, "");
                return new { cup, color = LedMessage.ToDisplayColor(payload), payload };
            });
        });
    }
}
