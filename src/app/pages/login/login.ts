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
      class="relative min-h-dvh overflow-hidden bg-[var(--color-bg)] bg-cover bg-left-top"
      style="background-image: url('/img/background.png')"
    >
      <div class="relative min-h-dvh grid grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
        <!-- PANEL IZQUIERDO: marca, beneficios y monitor -->
        <section class="relative hidden lg:flex flex-col justify-start gap-6 pl-16 pr-8 pb-8 pt-[calc(max(17.3vw,30.8vh)-28px)] text-white">
          <div class="flex flex-col gap-5 max-w-xl">
            <img src="/img/logo.png" alt="PulsoCare" class="w-72 h-auto -ml-[14px]" />
            <p class="m-0 text-lg leading-relaxed text-white/90">
              Monitoreo en tiempo real de los signos vitales de pacientes en hospitalización
              domiciliaria, al alcance del equipo médico y la familia.
            </p>
          </div>

          <ul class="m-0 p-0 list-none flex flex-col gap-4 max-w-md">
            @for (b of beneficios; track b.titulo) {
              <li class="flex items-center gap-4">
                <span class="flex items-center justify-center w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm shrink-0">
                  <ng-icon [name]="b.icono" size="22" />
                </span>
                <div>
                  <p class="m-0 font-semibold">{{ b.titulo }}</p>
                  <p class="m-0 text-sm text-white/80">{{ b.detalle }}</p>
                </div>
              </li>
            }
          </ul>

          <img
            src="/img/monitor.png"
            alt=""
            aria-hidden="true"
            class="hidden xl:block absolute right-4 bottom-20 w-[22vw] max-w-[22rem] h-auto drop-shadow-2xl pointer-events-none"
          />
          <div class="absolute left-0 right-0 bottom-0 h-12 opacity-70 pointer-events-none">
            <app-ecg-trace color="#7dd3fc" />
          </div>
        </section>

        <!-- PANEL DERECHO: tarjeta de acceso -->
        <section class="flex items-center justify-center p-6 sm:p-8">
          <div class="w-full max-w-md flex flex-col gap-5 bg-white/90 backdrop-blur rounded-3xl shadow-xl border border-white p-8 sm:p-10">
            <div class="flex flex-col items-center text-center gap-3">
              <!-- Recorte del isotipo desde logo.png -->
              <span
                class="block w-16 h-16 rounded-2xl"
                style="background-image: url('/img/logo.png'); background-size: 291px auto; background-position: -11.6px -14.5px"
                role="img"
                aria-label="PulsoCare"
              ></span>
              <p class="m-0 font-display text-3xl font-bold tracking-tight text-[var(--color-primary-dark)]">
                Pulso<span class="text-[var(--color-primary)]">Care</span>
              </p>
              <h2 class="font-display text-2xl font-bold m-0 text-[var(--color-ink)]">Inicia sesión</h2>
              <p class="m-0 text-sm text-[var(--color-ink-soft)]">Accede a la plataforma de monitoreo</p>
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

            <form class="flex flex-col gap-4" (submit)="$event.preventDefault(); iniciarSesion()">
              <label class="relative block">
                <span class="sr-only">Usuario o correo electrónico</span>
                <ng-icon
                  name="lucideUser"
                  size="18"
                  class="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-ink-soft)]"
                />
                <input
                  type="email"
                  autocomplete="username"
                  placeholder="Usuario o correo electrónico"
                  [value]="correo()"
                  (input)="correo.set($any($event.target).value)"
                  class="w-full pl-11 pr-4 py-3 rounded-xl border border-[var(--color-border)] bg-white text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20"
                />
              </label>

              <button
                type="submit"
                class="flex items-center justify-center gap-2 w-full px-4 py-3.5 rounded-xl border-none bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-dark)] text-white font-semibold text-sm cursor-pointer shadow-md transition hover:brightness-110"
              >
                <ng-icon name="lucideLogIn" size="18" />
                Ingresar
              </button>
            </form>

            <p class="m-0 text-xs text-center text-[var(--color-ink-soft)]">
              Serás redirigido a la plataforma segura de Microsoft para ingresar tu contraseña.
            </p>

            <div class="flex justify-end text-sm">
              <a routerLink="/recuperar-password" class="font-medium text-[var(--color-primary-dark)] hover:underline">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            <div class="flex items-center justify-center gap-2 pt-4 border-t border-[var(--color-border)] text-xs text-[var(--color-ink-soft)]">
              <ng-icon name="lucideShieldCheck" size="15" />
              Acceso seguro y cifrado
            </div>
          </div>
        </section>
      </div>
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
