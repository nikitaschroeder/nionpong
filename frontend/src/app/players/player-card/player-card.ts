import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Player } from '../../shared/api';
import { PlayerAvatar } from '../../shared/player-avatar/player-avatar';

@Component({
  // On the li itself, so the list keeps only li children.
  selector: 'li[app-player-card]',
  imports: [MatButton, MatIcon, MatIconButton, MatInputModule, PlayerAvatar],
  templateUrl: './player-card.html',
  styleUrl: './player-card.css',
  host: { class: 'surface-card' },
})
export class PlayerCard {
  readonly player = input.required<Player>();
  readonly renamed = output<string>();
  // A string, so that a reloaded list with the same name leaves the open form alone.
  private readonly name = computed(() => this.player().name);
  // Stays open until a changed name is saved, so a failed rename keeps what was typed.
  protected readonly editing = linkedSignal({ source: this.name, computation: () => false });
  private readonly editButton = viewChild.required('editButton', { read: ElementRef });
  private readonly form = viewChild<ElementRef<HTMLFormElement>>('form');

  constructor() {
    // Runs before the template updates, so a closing form is still there to hold the focus.
    effect(() => {
      if (this.editing()) return;
      if (this.form()?.nativeElement.contains(document.activeElement)) {
        this.editButton().nativeElement.focus();
      }
    });
  }

  protected rename(name: string): void {
    this.renamed.emit(name);
    // The server trims, so this name changes nothing and would never close the form.
    if (name.trim() === this.player().name) this.editing.set(false);
  }
}
