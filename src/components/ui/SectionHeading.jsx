import { motion, useReducedMotion } from 'framer-motion';
import { Eyebrow } from './atoms.jsx';

export default function SectionHeading({ index, eyebrow, title, accent = '#00F0FF', description, align = 'left' }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`mb-12 md:mb-16 ${align === 'center' ? 'text-center' : ''}`}
    >
      <Eyebrow index={index} color={accent}>
        {eyebrow}
      </Eyebrow>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">{title}</h2>
      {description && (
        <p className={`mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg ${align === 'center' ? 'mx-auto' : ''}`}>
          {description}
        </p>
      )}
    </motion.div>
  );
}
