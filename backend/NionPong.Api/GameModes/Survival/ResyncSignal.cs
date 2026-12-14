namespace NionPong.Api.GameModes.Survival;

// The LEDs may not match the game (broker (re)connected): set them to the current state.
public record ResyncSignal : SurvivalSignal;
