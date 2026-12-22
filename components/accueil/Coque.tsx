/** Les deux bouts d'une péniche. Le milieu est un simple fond CSS aux mêmes bandes : la coque prend n'importe quelle longueur.
 *  Unité : un centième de hauteur d'écran. Le bateau avance vers la gauche, on voit son bord babord : feu rouge. */
export function Proue({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 -4 16 16" aria-hidden="true">
      <path d="M0 -3.1C3 -2.5 6.4 -.5 11 0H16V12H5.4C2.9 8.6 1 3.4 0 -3.1Z" fill="var(--c)" />
      <path d="M0 -3.1C3 -2.5 6.4 -.5 11 0H16V12H5.4C2.9 8.6 1 3.4 0 -3.1Z" fill="url(#coque-ombre)" />
      <path d="M0 -3.1C3 -2.5 6.4 -.5 11 0H16" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".34" />
      <path d="M.45 -1.1C3.4 -.5 7 1.35 11.4 1.62H16" fill="none" stroke="#000" strokeOpacity=".34" strokeWidth=".26" />
      <path d="M0 -3.1C1 3.4 2.9 8.6 5.4 12" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".3" />
      <g fill="none" stroke="#0a1512" strokeWidth=".42" strokeLinecap="round"><path d="M5.1 2.5V5.2M4 4.3C4.1 5.5 6.1 5.5 6.2 4.3M4.5 3.1H5.7" /><circle cx="5.1" cy="2.05" r=".36" /></g>
      <path d="M2.3 -3.2V-4M2.3 -3.7H5.2V-1.4M5.2 -3.2H8.2V-.5" fill="none" stroke="#e6efe9" strokeOpacity=".75" strokeWidth=".16" />
    </svg>
  )
}

export function Poupe({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 -13 19 25" aria-hidden="true">
      <defs>
        <linearGradient id="coque-ombre" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="12"><stop offset="0" stopOpacity="0" /><stop offset="1" stopOpacity=".44" /></linearGradient>
        <linearGradient id="cabine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c9c0aa" /><stop offset=".55" stopColor="#f4ecd8" /><stop offset="1" stopColor="#b3a88f" /></linearGradient>
        <linearGradient id="lampe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0bd" /><stop offset="1" stopColor="#f3a94d" /></linearGradient>
      </defs>
      {/* timonerie : cloison, toit débordant, trois vitres éclairées, porte */}
      <path d="M4.1 0V-8.4H14.6V0Z" fill="url(#cabine)" />
      <path d="M4.1 -1.5H14.6V0H4.1Z" fill="var(--c)" /><path d="M4.1 -1.5H14.6V0H4.1Z" fill="#000" opacity=".2" />
      <path d="M3.1 -8.4L3.6 -9.5H15.2L15.7 -8.4Z" fill="#2b1a12" /><path d="M3.6 -9.5H15.2" stroke="#b98a6a" strokeWidth=".16" />
      <path d="M4.9 -7.4H7.7V-4.3H4.9ZM8.3 -7.4H11V-4.3H8.3ZM11.8 -7.4H13.8V-4.3H11.8Z" fill="url(#lampe)" />
      <path d="M4.9 -4.3L7 -7.4H7.7L5.6 -4.3ZM8.3 -4.3L10.4 -7.4H11L8.9 -4.3Z" fill="#fff" opacity=".4" />
      <path d="M4.9 -7.4H7.7V-4.3H4.9ZM8.3 -7.4H11V-4.3H8.3ZM11.8 -7.4H13.8V-4.3H11.8ZM11.5 0V-7.7H14.1V0" fill="none" stroke="#2b1a12" strokeWidth=".18" />
      <circle cx="13.6" cy="-2.6" r=".17" fill="#2b1a12" />
      <path d="M4.1 -6.1H3.4V-4.9H4.1Z" fill="#2b1a12" /><circle cx="3.35" cy="-5.5" r=".48" fill="#ff5038" /><circle cx="3.35" cy="-5.5" r="1.7" fill="#ff5038" opacity=".2" />
      <path d="M9 -9.5V-12.6M7.6 -11.4H10.4" stroke="#e6efe9" strokeWidth=".17" fill="none" /><circle cx="9" cy="-12.6" r=".3" fill="#fff6d8" />
      <path d="M16.6 0V-3.6M16.6 -2.4H19M19 0V-3" stroke="#e6efe9" strokeOpacity=".75" strokeWidth=".16" fill="none" />
      <path d="M0 0H19C18.7 4.4 17.9 8.6 16.4 12H0Z" fill="var(--c)" /><path d="M0 0H19C18.7 4.4 17.9 8.6 16.4 12H0Z" fill="url(#coque-ombre)" />
      <path d="M0 0H19" stroke="#fff" strokeOpacity=".5" strokeWidth=".34" /><path d="M0 1.62H18.9" stroke="#000" strokeOpacity=".34" strokeWidth=".26" />
      {/* défense : un vieux pneu, comme partout */}
      <path d="M15.6 .2V2.4" stroke="#d9c7a4" strokeWidth=".2" /><circle cx="15.6" cy="3.6" r="1.25" fill="none" stroke="#0c1311" strokeWidth=".8" /><circle cx="15.6" cy="3.6" r="1.5" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth=".12" />
    </svg>
  )
}
