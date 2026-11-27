import { Slot } from 'expo-router';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import { Yellowtail_400Regular } from '@expo-google-fonts/yellowtail';
import './admin.css';

// En la web, un módulo de fuente es la URL del archivo (a veces dentro de { uri })
const url = (m) => (typeof m === 'string' ? m : m?.uri || m?.default || '');
const face = (family, weight, m) => `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url('${url(m)}') format('truetype');}`;
const FONTS = [
  face('Inter', 400, Inter_400Regular),
  face('Inter', 500, Inter_500Medium),
  face('Inter', 600, Inter_600SemiBold),
  face('Inter', 700, Inter_700Bold),
  face('Bebas Neue', 400, BebasNeue_400Regular),
  face('Yellowtail', 400, Yellowtail_400Regular),
].join('\n');

// Contenedor del panel web del superadmin
export default function AdminShell() {
  return (
    <>
      <style>{FONTS}</style>
      <Slot />
    </>
  );
}
