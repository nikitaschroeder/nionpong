import {
  Component,
  effect,
  ElementRef,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

// The name of a player with a button that opens a form to change it.
@Component({
  selector: 'app-rename-form',
  imports: [MatButton, MatIcon, MatIconButton, MatInputModule],
  templateUrl: './rename-form.html',
  styleUrl: './rename-form.css',
})
export class RenameForm {
  readonly name = input.required<string>();
  readonly renamed = output<string>();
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
    if (name.trim() === this.name()) this.editing.set(false);
  }
}
