import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideActivity,
  lucideBell,
  lucideChartColumn,
  lucideLogIn,
  lucideShieldCheck,
  lucideTriangleAlert,
  lucideUser,
  lucideUsers,
} from '@ng-icons/lucide';
import { EcgTrace } from '../../shared/ecg-trace/ecg-trace';
import { MsalService } from '@azure/msal-angular';
import { AuthStore } from '../../core/services/auth.store';
import { SCOPE_API } from '../../app.config';

@Component({
  selector: 'app-login',
  imports: [NgIcon, EcgTrace, RouterLink],
  viewProviders: [
    provideIcons({
      lucideActivity,
      lucideBell,
      lucideChartColumn,
      lucideLogIn,
      lucideShieldCheck,
      lucideTriangleAlert,
      lucideUser,
      lucideUsers,
    }),
  ],
  template: `
    <div
      class="relative min-h-dvh overflow-hidden bg-[var(--color-bg)] bg-cover bg-center"
      style="background-image: url('/img/background.png')"
    >
      <!-- PANEL IZQUIERDO: marca, beneficios y monitor (solo escritorio) -->
      <section class="hidden lg:block absolute inset-y-0 left-0 w-[60vw] text-white">
        <img src="/img/logo.png" alt="PulsoCare" class="absolute left-[4.6vw] top-[7vh] w-[28vw] h-auto" />

        <p class="absolute left-[5.8vw] top-[24vh] m-0 w-[36vw] text-[1.45vw] leading-snug text-white/95">
          Monitoreo en tiempo real de los signos vitales de pacientes en hospitalización
          domiciliaria, al alcance del equipo médico y la familia.
        </p>

        <ul class="absolute left-[5vw] top-[40vh] m-0 p-0 list-none flex flex-col gap-[2.6vh]">
          @for (b of beneficios; track b.titulo) {
            <li class="flex items-center gap-[1.2vw]">
              <span class="flex items-center justify-center w-[3.4vw] h-[3.4vw] rounded-xl bg-white/15 backdrop-blur-sm shrink-0">
                <ng-icon [name]="b.icono" size="1.6vw" />
              </span>
              <div>
                <p class="m-0 text-[1.15vw] font-semibold">{{ b.titulo }}</p>
                <p class="m-0 text-[0.95vw] text-white/85">{{ b.detalle }}</p>
              </div>
            </li>
          }
        </ul>

        <img
          src="/img/monitor.png"
          alt=""
          aria-hidden="true"
          class="absolute left-[28vw] top-[35vh] w-[31vw] h-auto opacity-90 drop-shadow-2xl pointer-events-none"
        />
        <div class="absolute left-0 w-[56vw] bottom-[4vh] h-[10vh] opacity-90 pointer-events-none">
          <app-ecg-trace color="#7dd3fc" />
        </div>
      </section>

      <!-- PANEL DERECHO: tarjeta de acceso -->
      <section class="relative min-h-dvh flex items-center justify-center lg:justify-start p-6 sm:p-8 lg:p-0 lg:pl-[60.5vw]">
        <div class="w-full max-w-md lg:max-w-none lg:w-[33.5vw] flex flex-col gap-5 lg:gap-[2.2vh] bg-white/80 backdrop-blur-md rounded-3xl shadow-[0_20px_60px_rgba(14,100,190,0.18)] border border-white/80 p-8 lg:px-[3vw] lg:py-[4.5vh]">
          <div class="flex flex-col items-center text-center gap-3 lg:gap-[1.2vh]">
            <!-- Recorte del isotipo desde logo.png -->
            <span
              class="block w-16 h-16 lg:w-[5.2vw] lg:h-[5.2vw] rounded-2xl bg-no-repeat"
              style="background-image: url('/img/logo.png'); background-size: 488% auto; background-position: 6% 50.6%"
              role="img"
              aria-label="PulsoCare"
            ></span>
            <p class="m-0 font-display text-3xl lg:text-[2.4vw] font-bold tracking-tight text-[#0b4f9e]">
              Pulso<span class="text-[var(--color-primary)]">Care</span>
            </p>
            <h2 class="font-display text-2xl lg:text-[2.1vw] font-bold m-0 text-[#0f2a44]">Inicia sesión</h2>
            <p class="m-0 text-sm lg:text-[1.05vw] text-[#33506b]">Accede a la plataforma de monitoreo</p>
          </div>

          @if (motivoRechazo(); as motivo) {
            <div
              role="alert"
              class="flex items-start gap-2 p-3.5 px-4 rounded-xl bg-[var(--color-status-critical-soft)] border border-[var(--color-status-critical)]/30 text-sm text-[var(--color-status-critical)]"
            >
              <ng-icon name="lucideTriangleAlert" size="17" class="mt-0.5 shrink-0" />
              <span>{{ motivo }}</span>
            </div>
          }

          <form class="flex flex-col gap-4 lg:gap-[2vh]" (submit)="$event.preventDefault(); iniciarSesion()">
            <label class="relative block">
              <span class="sr-only">Usuario o correo electrónico</span>
              <ng-icon
                name="lucideUser"
                size="18"
                class="absolute left-4 top-1/2 -translate-y-1/2 text-[#33506b]"
              />
              <input
                type="email"
                autocomplete="username"
                placeholder="Usuario o correo electrónico"
                [value]="correo()"
                (input)="correo.set($any($event.target).value)"
                class="w-full pl-12 pr-4 py-3 lg:py-[1.7vh] rounded-xl border border-[#cfe0f1] bg-white/90 text-sm lg:text-[1.05vw] text-[#0f2a44] outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20"
              />
            </label>

            <button
              type="submit"
              class="flex items-center justify-center gap-2 w-full px-4 py-3.5 lg:py-[1.9vh] rounded-xl border-none bg-gradient-to-r from-[#1b86e6] to-[#0b5fc9] text-white font-semibold text-sm lg:text-[1.15vw] cursor-pointer shadow-lg transition hover:brightness-110"
            >
              <ng-icon name="lucideLogIn" size="20" />
              Ingresar
            </button>
          </form>

          <div class="flex flex-col items-center gap-1 text-xs lg:text-[0.9vw] text-[#33506b] text-center">
            <p class="m-0">Serás redirigido a la plataforma segura de Microsoft para ingresar tu contraseña.</p>
            <a routerLink="/recuperar-password" class="font-medium text-[#0b5fc9] hover:underline">
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <div class="flex items-center justify-center gap-2 pt-4 lg:pt-[2vh] border-t border-[#d8e6f3] text-xs lg:text-[0.9vw] text-[#33506b]">
            <ng-icon name="lucideShieldCheck" size="16" />
            Acceso seguro y cifrado
          </div>
        </div>
      </section>
    </div>
  `,
})
export class Login {
  private authService = inject(MsalService);
  private authStore = inject(AuthStore);

  /** Por qué se rechazó la sesión anterior, si es que la hubo. */
  motivoRechazo = this.authStore.motivoRechazo.asReadonly();

  /** Correo opcional: se envía a B2C como sugerencia (login_hint) para precargarlo. */
  correo = signal('');

  readonly beneficios = [
    { icono: 'lucideActivity', titulo: 'Monitoreo en tiempo real', detalle: 'Signos vitales actualizados y seguros.' },
    { icono: 'lucideBell', titulo: 'Alertas inteligentes', detalle: 'Notificaciones ante valores fuera de rango.' },
    { icono: 'lucideUsers', titulo: 'Trabajo colaborativo', detalle: 'Equipo médico, cuidadores y familia conectados.' },
    { icono: 'lucideChartColumn', titulo: 'Historial y reportes', detalle: 'Evolución del paciente y exportación de datos.' },
  ];

  iniciarSesion() {
    // Se limpia antes de reintentar: el aviso es de la sesión anterior y dejarlo
    // visible durante el nuevo intento haría creer que volvió a fallar.
    this.authStore.motivoRechazo.set(null);
    const loginHint = this.correo().trim() || undefined;
    // Los scopes van explicitos: loginRedirect() a secas NO aplica el authRequest de
    // la configuracion (eso solo lo hace MsalGuard al proteger rutas), asi que sin
    // esto B2C emite solo el idToken y las llamadas al backend salen sin token.
    this.authService.loginRedirect({ scopes: ['openid', 'profile', SCOPE_API], loginHint });
  }
}
