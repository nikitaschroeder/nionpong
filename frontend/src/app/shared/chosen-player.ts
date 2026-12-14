import { linkedSignal, Signal } from '@angular/core';

// Kept on the page so the choice survives a game, while the form is not shown. The ?player= of a
// "Play as" link seeds it once that player is in the list; a later choice is not overwritten.
export function chosenPlayer(players: Signal<{ id: number }[]>, param: Signal<number | undefined>) {
  return linkedSignal<{ players: { id: number }[]; param: number | undefined }, number | null>({
    source: () => ({ players: players(), param: param() }),
    computation: ({ players, param }, previous) => {
      if (previous?.value != null) return previous.value;
      return players.some((p) => p.id === param) ? param! : null;
    },
  });
}
