import Logo from './Logo'

const footerLinks = [
  'Inicio',
  'Servicios',
  'Nosotros',
  'Portfolio',
  'Blog',
  'Contacto',
]

const socialLinks = [
  { label: 'Facebook', src: '/images/imagenes/social-facebook.png' },
  { label: 'YouTube', src: '/images/imagenes/social-youtube.png' },
  { label: 'TikTok', src: '/images/imagenes/social-tiktok.png' },
  { label: 'Instagram', src: '/images/imagenes/social-instagram.png' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer id="contacto" className="neu-dark-footer relative">
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-10 py-14 md:grid-cols-3 md:py-16">
        <ul className="flex flex-col gap-2 text-sm">
          {footerLinks.map((link) => (
            <li key={link}>
              <a href={`#${link.toLowerCase()}`} className="neu-dark-nav-link">
                {link}
              </a>
            </li>
          ))}
        </ul>

        <Logo size="lg" className="mx-auto" />

        <div className="flex justify-center gap-4 md:justify-end">
          {socialLinks.map(({ label, src }) => (
            <a
              key={label}
              href="#"
              aria-label={label}
              className="neu-dark-icon-btn h-11 w-11 overflow-hidden p-0"
            >
              <img
                src={src}
                alt=""
                className="h-full w-full rounded-full object-cover"
              />
            </a>
          ))}
        </div>
      </div>

      <div className="neu-dark-inset mx-6 mb-6 rounded-[24px] py-4 text-center text-xs text-neu-dark-text md:mx-auto md:max-w-6xl">
        © {year} Aurora Digital. Todos los derechos reservados.
      </div>
    </footer>
  )
}
