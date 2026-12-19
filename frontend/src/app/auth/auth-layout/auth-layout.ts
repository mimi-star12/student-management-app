import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './auth-layout.html',

  styleUrl: './auth-layout.css'
})
export class AuthLayoutComponent {}
