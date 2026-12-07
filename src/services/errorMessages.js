// Spanish text for the API's English error messages. The API answers in
// English ({ message, code? }); readers must never see that text on screen.

const EXACT = {
  'Too many login attempts, please try again later':
    'Demasiados intentos de inicio de sesión. Espera unos 15 minutos y vuelve a intentarlo.',
  'Invalid email or password': 'Correo o contraseña incorrectos.',
  'Email and password are required': 'Escribe tu correo y tu contraseña.',
  'Email is already registered': 'Ese correo ya tiene una cuenta.',
  'A valid email is required': 'Escribe un correo válido.',
  'Name is required': 'Escribe tu nombre.',
  'Password is required': 'Escribe tu contraseña.',
  'Password is incorrect': 'La contraseña no es correcta.',
  'Current password is required': 'Escribe tu contraseña actual.',
  'Current password is incorrect': 'La contraseña actual no es correcta.',
  'New password must be different from the current one':
    'La contraseña nueva debe ser distinta de la actual.',
  'You must change your password first': 'Primero cambia tu contraseña.',
  'Too many password reset requests, please try again later':
    'Ya pediste varios enlaces. Espera unos 15 minutos y revisa tu correo, también en spam.',
  'Invalid or expired reset link':
    'El enlace no es válido o ya venció. Pide uno nuevo para restablecer tu contraseña.',
  'Password must have at least 8 characters': 'La contraseña debe tener al menos 8 caracteres.',
  'Authentication required': 'Inicia sesión para continuar.',
  'Invalid Authorization header': 'Tu sesión expiró. Inicia sesión de nuevo.',
  'Invalid or expired session': 'Tu sesión expiró. Inicia sesión de nuevo.',
  'This account is not an administrator or store owner': 'Esta cuenta no tiene acceso al panel.',
  'Staff accounts are removed by an administrator':
    'Las cuentas de librería solo las elimina un administrador.',
  'You can only manage your own store': 'Solo puedes administrar tu propia librería.',
  Forbidden: 'No tienes permiso para hacer esto.',
  'Book not found': 'No encontramos ese libro.',
  'Book does not exist': 'Ese libro ya no existe.',
  'Store not found': 'No encontramos esa librería.',
  'Store does not exist': 'Esa librería ya no existe.',
  'Store owner not found': 'No encontramos esa cuenta de librería.',
  'Offer not found': 'Esa oferta ya no existe.',
  'Reservation not found': 'No encontramos ese apartado.',
  'Not enough copies available': 'Ya no hay suficientes ejemplares en esa librería.',
  'Only pending or confirmed reservations can be cancelled':
    'Solo se pueden cancelar apartados pendientes o confirmados.',
  'Reassign or delete the store owner accounts of this store first':
    'Primero reasigna o elimina las cuentas de esta librería.',
  'price must be zero or greater': 'El precio no puede ser negativo.',
  'price must be greater than 0': 'El precio debe ser mayor a 0.',
  'price is required': 'Escribe el precio.',
  'stock must be zero or greater': 'Las existencias no pueden ser negativas.',
  'stock must be an integer': 'Las existencias deben ser un número entero.',
  'stock must be a non-negative integer': 'Las existencias deben ser un número entero de 0 o más.',
  'stock is required': 'Escribe las existencias.',
  'title is required': 'Escribe el título.',
  'author is required': 'Escribe el autor.',
  'name is required': 'Escribe el nombre.',
  'address is required': 'Escribe la dirección.',
  'email is required': 'Escribe el correo.',
  'email is invalid': 'Escribe un correo válido.',
  'isbn must contain 10 to 17 digits, dashes or X':
    'El ISBN debe tener de 10 a 17 dígitos (se permiten guiones y X).',
  'Invalid isbn': 'El ISBN no es válido.',
  'cover_url must be an https URL': 'La portada debe ser un enlace https.',
  'maps_url must be an http(s) URL': 'El enlace del mapa debe empezar con http o https.',
  'featured_note must be at most 280 characters':
    'La recomendación puede tener hasta 280 caracteres.',
  'quantity must be an integer': 'La cantidad debe ser un número entero.',
  'quantity must be at least 1': 'Aparta al menos 1 ejemplar.',
  'store_id is required for store owners': 'Elige la librería de esta cuenta.',
  'A valid store_id is required': 'Elige una librería.',
  'A record with the same unique fields already exists': 'Ese registro ya existe.',
  'Request body too large': 'Los datos enviados son demasiado grandes.',
  'Internal server error': 'Algo falló en el servidor. Intenta de nuevo en un momento.',
};

const PATTERNS = [
  [
    /^Password must have at least (\d+) characters$/,
    (n) => `La contraseña debe tener al menos ${n} caracteres.`,
  ],
  [
    /^You can have up to (\d+) active reservations$/,
    (n) => `Puedes tener hasta ${n} apartados activos. Recoge o cancela alguno para apartar otro.`,
  ],
  [/^You can have up to (\d+) alerts$/, (n) => `Puedes tener hasta ${n} avisos.`],
  [/^You can save up to (\d+) favorites$/, (n) => `Puedes guardar hasta ${n} favoritos.`],
  [
    /^A store can feature at most (\d+) books$/,
    (n) => `Cada librería puede recomendar hasta ${n} libros.`,
  ],
  [
    /^quantity must be (?:an integer from 1 to|at most) (\d+)$/,
    (n) => `Puedes apartar hasta ${n} ejemplares a la vez.`,
  ],
  [
    /^Reservation cannot change to \w+ from its current status$/,
    () => 'Ese apartado ya cambió de estado. Recarga la página.',
  ],
];

const BY_STATUS = {
  0: 'No se pudo conectar con el servidor. Revisa tu conexión.',
  400: 'Revisa los datos e intenta de nuevo.',
  401: 'Inicia sesión para continuar.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No encontramos lo que buscabas.',
  409: 'No se pudo completar porque los datos cambiaron. Recarga la página.',
  413: 'Los datos enviados son demasiado grandes.',
  429: 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.',
};

const PASSWORD_CHANGE_REQUIRED = 'Primero cambia tu contraseña.';

function translateOne(text) {
  if (EXACT[text]) return EXACT[text];
  for (const [pattern, build] of PATTERNS) {
    const match = text.match(pattern);
    if (match) return build(match[1]);
  }
  return null;
}

// Mongoose joins several validation errors with ", ".
function translateMessage(text) {
  const whole = translateOne(text);
  if (whole) return whole;
  const parts = text.split(', ').map(translateOne);
  return parts.length > 1 && parts.every(Boolean) ? parts.join(' ') : null;
}

function statusFallback(status) {
  if (BY_STATUS[status]) return BY_STATUS[status];
  if (status >= 500) return EXACT['Internal server error'];
  return 'Ocurrió un error. Intenta de nuevo.';
}

/** Spanish message for an API error, by exact text, pattern, code and finally status. */
export function toSpanish(message, status, code) {
  if (code === 'PASSWORD_CHANGE_REQUIRED') return PASSWORD_CHANGE_REQUIRED;
  if (typeof message === 'string' && message) {
    const translated = translateMessage(message.trim());
    if (translated) return translated;
  }
  return statusFallback(status);
}
