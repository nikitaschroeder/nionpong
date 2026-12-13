namespace NionPong.Api.GameModes;

public interface IGameMode
{
    // Also the key: the page of a mode is /play/{Name lowercased}.
    string Name { get; }
    string Description { get; }
    // File name only, the frontend owns the folder.
    string Image { get; }
}
