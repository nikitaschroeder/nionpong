using NionPong.Api.GameModes.Survival;

namespace NionPong.Tests;

public class SurvivalRulesTests
{
    private static readonly DateTime Start = new(2026, 1, 1, 12, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void A_normal_hit_adds_3_seconds_and_the_death_cup_removes_5()
    {
        Assert.Equal(Start.AddSeconds(33), SurvivalRules.NewEndsAt(Start.AddSeconds(30), isDeath: false));
        Assert.Equal(Start.AddSeconds(25), SurvivalRules.NewEndsAt(Start.AddSeconds(30), isDeath: true));
    }

    [Fact]
    public void Survived_seconds_are_floored()
    {
        Assert.Equal(41, SurvivalRules.SurvivedSeconds(Start, Start.AddSeconds(41.9)));
    }
}
