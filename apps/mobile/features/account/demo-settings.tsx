import { useState } from 'react';
import { View } from 'react-native';
import {
  Command,
  Label,
  Sheet,
  layout,
  color,
} from '../../components/handoff-ui';
import { useExperience } from '../experience/provider';
export function DemoSettings() {
  const { resetDemo, persistence, recovered, resetCount } = useExperience();
  const [open, show] = useState(false);
  const [error, setError] = useState(false);
  return (
    <View style={[layout.card, layout.group]}>
      <Label role="subhead">Demostración</Label>
      <Label role="meta" ink={color.secondaryText}>
        {persistence === 'local'
          ? 'Tus cambios se guardan sólo en este navegador.'
          : persistence === 'unavailable'
            ? 'El navegador no permite guardar. Tus cambios duran esta sesión.'
            : 'Tus cambios duran esta sesión de Expo Go.'}
      </Label>
      {recovered && (
        <Label role="meta">
          Se recuperaron los ejemplos iniciales porque los datos guardados eran
          incompatibles.
        </Label>
      )}
      {resetCount > 0 && (
        <Label role="meta" ink={color.success}>
          Demo reiniciada. Los ejemplos originales están disponibles.
        </Label>
      )}
      {error && (
        <Label role="meta" ink={color.error}>
          No se pudo limpiar el almacenamiento. No se reinició la demo. Volvé a
          intentar.
        </Label>
      )}
      <Command
        title="Reiniciar demo"
        variant="secondary"
        onPress={() => {
          setError(false);
          show(true);
        }}
      />
      {open && (
        <Sheet title="¿Reiniciar demo?" onClose={() => show(false)}>
          <Label>
            Se eliminarán tus reservas, inscripciones, entrenamientos y pagos
            simulados. Volverán los ejemplos iniciales.
          </Label>
          <Command
            title="Confirmar reinicio"
            variant="danger"
            onPress={() => {
              if (!resetDemo()) {
                setError(true);
                show(false);
              }
            }}
          />
          <Command
            title="Conservar mis cambios"
            variant="secondary"
            onPress={() => show(false)}
          />
          <Label role="meta" ink={color.secondaryText}>
            Sólo afecta esta demo en este navegador o sesión. No modifica otros
            sitios ni realiza operaciones reales.
          </Label>
        </Sheet>
      )}
    </View>
  );
}
