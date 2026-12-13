import { Component, computed, input } from '@angular/core';

const PALETTES = [
  { bg: '#8B5CF6', fg: '#FFFFFF' },
  { bg: '#2DD4BF', fg: '#FFFFFF' },
  { bg: '#EC4899', fg: '#FFFFFF' },
  { bg: '#F59E0B', fg: '#FFFFFF' },
  { bg: '#22C55E', fg: '#FFFFFF' },
];

// The colour of a name, also used to tint the panel around a big ball.
export function avatarColor(name: string): string {
  return PALETTES[hashString(name) % PALETTES.length].bg;
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

@Component({
  selector: 'app-player-avatar',
  templateUrl: './player-avatar.html',
  styleUrl: './player-avatar.css',
  // Decoration only: the name is always written next to it.
  host: { '[attr.data-size]': 'size()', 'aria-hidden': 'true' },
})
export class PlayerAvatar {
  readonly name = input.required<string>();
  readonly size = input<'xs' | 'md' | 'xxl'>('md');

  protected readonly initials = computed(() => {
    const parts = this.name().trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    // Spread into code points, so that an emoji is not cut in half.
    const last = parts.length > 1 ? [...parts.at(-1)!][0] : '';
    return ([...parts[0]][0] + last).toUpperCase();
  });

  protected readonly palette = computed(() => PALETTES[hashString(this.name()) % PALETTES.length]);
}
