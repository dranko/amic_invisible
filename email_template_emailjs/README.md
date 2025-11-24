# Amic Invisible - Configuració d'EmailJS

## Passos per configurar l'enviament d'emails:

### 1. Crear compte a EmailJS
- Ves a [https://www.emailjs.com/](https://www.emailjs.com/)
- Registra't gratis (permet 200 emails/mes)

### 2. Configurar el servei d'email
- Al dashboard, ves a "Email Services"
- Fes clic a "Add New Service"
- Selecciona el teu proveïdor (Gmail, Outlook, etc.)
- Connecta el teu compte d'email
- Copia el **Service ID**

### 3. Crear plantilla d'email
- Ves a "Email Templates"
- Fes clic a "Create New Template"
- Utilitza aquesta plantilla:

```
Assumpte: 🎁 El teu Amic Invisible

Hola {{to_name}},

Ja s'ha realitzat el sorteig de l'Amic Invisible!

El teu amic invisible és: {{asignado_nombre}}

Que gaudeixis triant el regal!

Salutacions
```

- Desa i copia el **Template ID**

### 4. Obtenir Public Key
- Ves a "Account" → "General"
- Copia la teva **Public Key**

### 5. Configurar a l'aplicació
Obri el fitxer `script.js` i reemplaça:

```javascript
const EMAILJS_PUBLIC_KEY = 'LA_TEVA_PUBLIC_KEY';      // La teva Public Key
const EMAILJS_SERVICE_ID = 'EL_TEU_SERVICE_ID';       // El teu Service ID
const EMAILJS_TEMPLATE_ID = 'EL_TEU_TEMPLATE_ID';     // El teu Template ID
```

Llest! Ara pots utilitzar el botó "Realitzar Sorteig i Enviar Emails"
