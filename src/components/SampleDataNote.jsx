import { SITE } from '../config/site';

// Discreet line saying the contact and legal data are fictitious (academic project).
export default function SampleDataNote({ className = '' }) {
  if (!SITE.sampleData) return null;
  return (
    <p role="note" className={`text-sm italic text-stone-500 ${className}`}>
      BOOKIA es un proyecto académico. El correo, el domicilio y el responsable que aparecen aquí
      son datos de ejemplo.
    </p>
  );
}
