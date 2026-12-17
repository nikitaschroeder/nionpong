using NionPong.Api.GameModes.LastBreath;

namespace NionPong.Tests;

public class LastBreathRulesTests
{
    private static readonly DateTime Start = new(2026, 1, 1, 12, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void A_normal_hit_adds_1_second_and_the_green_cup_adds_5()
    {
        Assert.Equal(Start.AddSeconds(61), LastBreathRules.NewEndsAt(Start.AddSeconds(60), isGreen: false));
        Assert.Equal(Start.AddSeconds(65), LastBreathRules.NewEndsAt(Start.AddSeconds(60), isGreen: true));
    }
}
