import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-border-crossings',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './border-crossings.component.html',
  styleUrls: ['./border-crossings.component.scss']
})
export class BorderCrossingsComponent {
  @Input({ required: true }) borders?: string[];
}
