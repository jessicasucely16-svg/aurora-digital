import { motion } from 'framer-motion'
import { BarChart3, Rocket, Shield, Target, Users } from 'lucide-react'
import Logo from './Logo'

const benefits = [
  {
    icon: Target,
    title: 'Campañas precisas',
    description:
      'Conecta con creadores que ya hablan con tu audiencia ideal y convierte alcance en ventas reales.',
  },
  {
    icon: BarChart3,
    title: 'Métricas claras',
    description:
      'Dashboard unificado para medir ROI, engagement y rendimiento de cada colaboración.',
  },
  {
    icon: Shield,
    title: 'Proceso seguro',
    description:
      'Contratos, pagos y entregables centralizados para lanzar campañas sin fricción.',
  },
]

const softEase = [0.45, 0, 0.55, 1]

export default function MarcasPage({ onBackToCreadores }) {
  return (
    <motion.div
      className="neu-dark-base min-h-svh"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: softEase }}
    >
      <header className="neu-dark-nav sticky top-0 z-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-6">
          <button type="button" onClick={onBackToCreadores} className="neu-dark-btn text-xs md:text-sm">
            Creadores
          </button>
          <Logo className="shrink-0" />
          <span className="neu-dark-btn pointer-events-none text-xs opacity-90 md:text-sm">Marcas</span>
        </div>
      </header>

      <main className="relative overflow-x-hidden">
        <section className="relative px-6 py-14 text-center md:py-20">
          <motion.div
            className="neu-dark-panel relative z-[1] mx-auto max-w-3xl space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <p className="text-xs font-semibold tracking-[0.35em] text-[#ff007f] uppercase">
              Espacio Marcas
            </p>
            <h1 className="neu-dark-heading text-2xl leading-relaxed md:text-4xl">
              Ilumina tu marca con los creadores que mueven tu industria
            </h1>
            <p className="neu-dark-body mx-auto max-w-xl text-sm md:text-base">
              Aurora Digital conecta empresas con talento verificado. Diseña campañas,
              negocia en un solo lugar y escala resultados con datos en tiempo real.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <button type="button" className="neu-dark-btn">
                Publicar campaña
              </button>
              <button type="button" className="neu-dark-btn">
                Ver creadores
              </button>
            </div>
          </motion.div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-10">
          <div className="grid gap-6 md:grid-cols-3">
            {benefits.map((item, index) => {
              const Icon = item.icon
              return (
                <motion.article
                  key={item.title}
                  className="neu-dark-card flex flex-col items-center px-6 py-10 text-center"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                >
                  <div className="neu-dark-icon-well flex h-14 w-14 items-center justify-center text-[#ff007f]">
                    <Icon className="size-7" strokeWidth={1.25} aria-hidden />
                  </div>
                  <h2 className="neu-dark-heading mt-5 text-lg">{item.title}</h2>
                  <p className="neu-dark-body mt-3 text-sm">{item.description}</p>
                </motion.article>
              )
            })}
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-6 pb-20">
          <motion.div
            className="neu-dark-raised flex flex-col items-center gap-6 px-8 py-10 text-center md:flex-row md:text-left"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.45 }}
          >
            <div className="neu-dark-icon-well flex h-16 w-16 shrink-0 items-center justify-center text-neu-dark-accent">
              <Rocket className="size-8" strokeWidth={1.25} aria-hidden />
            </div>
            <div className="space-y-3">
              <h2 className="neu-dark-heading text-xl md:text-2xl">
                Listo para encender tu próxima campaña
              </h2>
              <p className="neu-dark-body text-sm md:text-base">
                Miles de creadores activos esperan tu brief. Empieza hoy y deja que la
                plataforma haga el resto.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-neu-dark-accent">
              <Users className="size-6" aria-hidden />
              <span className="text-sm font-semibold tracking-wide uppercase">+2.4k marcas</span>
            </div>
          </motion.div>
        </section>
      </main>
    </motion.div>
  )
}
