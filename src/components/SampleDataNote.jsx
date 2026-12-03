import { SITE } from '../config/site';

// Discreet line saying the address and data controller are fictitious (academic project).
export default function SampleDataNote({ className = '' }) {
  if (!SITE.sampleData) return null;
  return (
    <p role="note" className={`text-sm italic text-stone-500 ${className}`}>
      BOOKIA es un proyecto académico. El domicilio y el responsable que aparecen aquí son datos de
      ejemplo.
    </p>
  );
}
