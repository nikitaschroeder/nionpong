import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-no-game',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './no-game.html',
  styleUrl: './no-game.css',
  host: { class: 'page-container' },
})
export class NoGame {}
