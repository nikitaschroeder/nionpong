import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { Player } from '../../shared/api';

@Component({
  // On the li itself, so the list keeps only li children.
  selector: 'li[app-player-row]',
  imports: [MatButton, MatInputModule],
  templateUrl: './player-row.html',
  styleUrl: './player-row.css',
})
export class PlayerRow {
  readonly player = input.required<Player>();
  readonly renamed = output<string>();
}
