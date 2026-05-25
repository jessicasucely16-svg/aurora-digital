import { motion } from 'framer-motion'
import { Megaphone, Monitor, Search } from 'lucide-react'

const services = [
  {
    icon: Monitor,
    title: 'Visual de acto impacto',
    description:
      'Deja de improvisar con la imagen de tu negocio. Te ayudamos a estructurar campañas estéticas y profesionales que capturan la atención del cliente ideal desde el primer segundo.',
  },
  {
    icon: Search,
    title: 'Encuentra tu audiencia ideal',
    description:
      'No más presupuestos desperdiciados en un público que no te compra. Filtramos y analizamos las métricas clave para que tu negocio conecte únicamente con creadores que influyen en tu nicho.',
  },
  {
    icon: Megaphone,
    title: 'Publicidad sin complicaciones',
    description:
      'Olvídate de las largas horas de negociación, contratos y seguimiento manual. Olvídate de las molestias; aquí conectas, acuerdas y lanzas tus campañas en un solo lugar.',
  },
]

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.12 },
  }),
}

export default function Services() {
  return (
    <section id="servicios" className="page-lower-body relative overflow-x-hidden bg-transparent py-16 md:py-20">
      <div className="page-pink-glow" aria-hidden>
        <span className="page-pink-glow__blue" />
        <span className="page-pink-glow__merge" />
        <span className="page-pink-glow__blend" />
        <span className="page-pink-glow__orb" />
      </div>

      <div className="relative z-[1] mx-auto max-w-6xl px-6">
        <h2 className="neu-dark-heading text-center text-2xl tracking-wide uppercase md:text-3xl">
          Nuestros servicios
        </h2>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = service.icon
            return (
              <motion.article
                key={service.title}
                custom={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
                variants={cardVariants}
                className="neu-dark-card flex flex-col items-center px-6 py-10 text-center"
              >
                <div className="neu-dark-icon-well flex h-16 w-16 items-center justify-center text-neu-dark-accent">
                  <Icon className="size-8 stroke-[1.5]" aria-hidden />
                </div>
                <h3 className="neu-dark-heading mt-6 text-lg">
                  {service.title}
                </h3>
                <p className="neu-dark-body mt-3 text-sm">
                  {service.description}
                </p>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
