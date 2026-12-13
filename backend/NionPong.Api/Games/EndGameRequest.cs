namespace NionPong.Api;

// Save is what the user saw when clicking: true = time was up, false = discard a running game.
public record EndGameRequest(bool? Save);
