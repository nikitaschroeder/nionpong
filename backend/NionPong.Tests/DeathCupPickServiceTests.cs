using NionPong.Api.GameModes.Survival;

namespace NionPong.Tests;

public class DeathCupPickServiceTests
{
    [Fact]
    public void Never_picks_the_current_cup_and_reaches_every_other_cup()
    {
        var pick = new DeathCupPickService();
        var picked = Enumerable.Range(0, 500).Select(_ => pick.Invoke(3)).ToHashSet();

        Assert.Equal([1, 2, 4, 5, 6], picked.Order());
    }

    [Fact]
    public void Without_a_current_cup_any_cup_can_be_picked()
    {
        var pick = new DeathCupPickService();
        var picked = Enumerable.Range(0, 500).Select(_ => pick.Invoke(null)).ToHashSet();

        Assert.Equal(SurvivalRules.Cups.Order(), picked.Order());
    }
}
