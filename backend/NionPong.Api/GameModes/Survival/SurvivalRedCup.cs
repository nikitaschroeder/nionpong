namespace NionPong.Api.GameModes.Survival;

// The red cup of the running game: the runner writes it, the API reads it.
public class SurvivalRedCup
{
    private int _cup;

    public int? Current
    {
        get => Volatile.Read(ref _cup) is var cup and not 0 ? cup : null;
        set => Volatile.Write(ref _cup, value ?? 0);
    }
}
