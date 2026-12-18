export interface Ingrediente {
  ingredienteId: number;
  nombre: string;
  cantidad: number;
  unidad: string;
  calorias: number;
}

export interface CrearIngredienteSolicitud {
  nombre: string;
  cantidad: number;
  unidad: string;
  calorias: number;
}

export interface IngredienteEnRecetaSolicitud {
  ingredienteId: number;
  cantidadUsada: number;
  unidadUsada: string;
}

export interface IngredienteEnRecetaRespuesta {
  ingredienteId: number;
  nombreIngrediente: string;
  cantidadUsada: number;
  unidadUsada: string;
  caloriasBase: number;
}

export interface Receta {
  recetaId: number;
  nombre: string;
  descripcion?: string | null;
  tiempoPreparacion: number;
  dificultad: 'Baja' | 'Media' | 'Alta' | string;
  ingredientes: IngredienteEnRecetaRespuesta[];
}

export interface CrearActualizarRecetaSolicitud {
  nombre: string;
  descripcion?: string | null;
  tiempoPreparacion: number;
  dificultad: string;
  ingredientes: IngredienteEnRecetaSolicitud[];
}
