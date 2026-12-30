// Registro: id -> funzione che restituisce i pezzi scolpiti della testa.
export const load=async id=>(await import('./driver-'+id+'.js')).default
