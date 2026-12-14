using System.Text.RegularExpressions;

namespace NionPong.BoxSimulator.Led;

public static partial class LedRequestValidator
{
    // Returns the error message, or null when the request is fine.
    public static string? Validate(int cup, LedRequest request)
    {
        if (!Cups.IsCup(cup)) return Cups.RangeError;
        if (request.Effect is not ("solid" or "off")) return "effect must be solid or off";
        if (request.Effect == "solid" && (request.Color is null || !HexColor().IsMatch(request.Color)))
            return "color must be #RRGGBB";
        return null;
    }

    [GeneratedRegex("^#[0-9A-Fa-f]{6}$")]
    private static partial Regex HexColor();
}
