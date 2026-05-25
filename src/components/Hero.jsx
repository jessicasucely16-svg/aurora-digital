import { motion } from 'framer-motion'
import CategorySlider from './CategorySlider'
import ParallaxHeroImage from './ParallaxHeroImage'

export default function Hero() {
  return (
    <section
      id="inicio"
      className="relative overflow-x-hidden bg-transparent"
    >
      <div className="relative z-[1] mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 py-10 text-center md:gap-10 md:px-12 md:py-14">
        <motion.div
          className="neu-dark-panel w-full max-w-2xl space-y-6 md:space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="neu-dark-heading mx-auto max-w-xl text-2xl leading-relaxed tracking-wide md:text-3xl lg:text-4xl">
            Conecta tu marca con los creadores que impulsarán tus ventas
          </h1>

          <p className="neu-dark-body mx-auto max-w-md text-sm md:text-base">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
            tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.
          </p>
        </motion.div>

        <motion.div
          className="flex flex-wrap justify-center gap-6 md:gap-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <a href="#contacto" className="neu-dark-btn">
            Empezar ahora
          </a>
          <a href="#servicios" className="neu-dark-btn">
            Más información
          </a>
        </motion.div>

        <ParallaxHeroImage className="my-2 md:my-4" />

        <div className="w-full space-y-10 pb-4 md:space-y-12">
          <CategorySlider />

          <div className="relative mx-auto w-full max-w-2xl">
            <div className="category-pink-line mx-auto" aria-hidden />
          </div>
        </div>
      </div>

      <div className="hero-pink-bridge" aria-hidden />
    </section>
  )
}
