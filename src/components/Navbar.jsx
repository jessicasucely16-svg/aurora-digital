import Logo from './Logo'

const leftLinks = ['Inicio', 'Servicios', 'Nosotros']
const rightLinks = ['Portfolio', 'Blog', 'Contacto']

export default function Navbar({ onMarcasClick, onCreadoresClick }) {
  const handleMarcas = (event) => {
    event.preventDefault()
    onMarcasClick?.()
  }

  const handleCreadores = (event) => {
    event.preventDefault()
    onCreadoresClick?.()
  }

  return (
    <header className="neu-dark-nav sticky top-0 z-50">
      <nav className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 md:gap-4 md:px-6">
        <button
          type="button"
          onClick={handleMarcas}
          className="neu-dark-btn shrink-0 px-5 py-2 text-xs md:px-6"
        >
          Marcas
        </button>

        <div className="flex flex-1 items-center justify-center gap-4 md:gap-6">
          <ul className="hidden gap-6 text-xs font-medium tracking-widest uppercase md:flex">
            {leftLinks.map((link) => (
              <li key={link}>
                <a href={`#${link.toLowerCase()}`} className="neu-dark-nav-link">
                  {link}
                </a>
              </li>
            ))}
          </ul>

          <Logo className="shrink-0" />

          <ul className="hidden gap-6 text-xs font-medium tracking-widest uppercase md:flex">
            {rightLinks.map((link) => (
              <li key={link}>
                <a href={`#${link.toLowerCase()}`} className="neu-dark-nav-link">
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={handleCreadores}
          className="neu-dark-btn shrink-0 px-5 py-2 text-xs md:px-6"
        >
          Creadores
        </button>
      </nav>
    </header>
  )
}
