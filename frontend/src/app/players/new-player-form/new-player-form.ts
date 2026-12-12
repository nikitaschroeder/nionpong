import { Component, model, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-new-player-form',
  imports: [MatButton, MatInputModule],
  templateUrl: './new-player-form.html',
  styleUrl: './new-player-form.css',
})
export class NewPlayerForm {
  readonly name = model.required<string>();
  readonly added = output<string>();
}
