/**
 * Estado mutable compartido del motor.
 * Antes eran variables globales sueltas (S, C, G, pos, tab…). En módulos no se puede
 * reasignar una variable importada, por eso viven aquí: EST.partida, EST.clientes, etc.
 * (Fase 2: tipar este objeto con una interfaz.)
 */
export const EST: any = {}
