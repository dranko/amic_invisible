# 🎁 Amic Invisible - Sorteig Nadalenc

Aplicació web per realitzar el sorteig de l'Amic Invisible (Secret Santa) de forma automàtica i enviar els resultats per email.

## 📋 Descripció

Aquesta aplicació permet:
- Afegir participants amb nom i email
- Definir excepcions (per exemple: Diego no pot tenir a Núria)
- Realitzar el sorteig de forma aleatòria garantint que ningú es tingui a si mateix
- Enviar els resultats automàticament per email a cada participant
- Guardar les dades localment per no perdre la informació

## ✨ Funcionalitats

### Participants
- ✅ Afegir participants amb nom i email
- ✅ Validació de emails duplicats
- ✅ Eliminar participants
- ✅ Llista visual de tots els participants

### Excepcions (Opcional)
- ✅ Definir parelles que no es poden assignar entre elles
- ✅ Gestió visual de les excepcions
- ✅ Eliminació automàtica d'excepcions quan s'elimina un participant

### Sorteig
- ✅ Algoritme Fisher-Yates millorat
- ✅ Garantia que ningú es tingui a si mateix
- ✅ Respecte de les excepcions definides
- ✅ Visualització dels resultats

### Enviament d'Emails
- ✅ Integració amb EmailJS
- ✅ Enviament automàtic a tots els participants
- ✅ Plantilla d'email personalitzada amb tema nadalenc
- ✅ Informe d'enviament amb errors si n'hi ha

### Persistència
- ✅ Guardat automàtic en localStorage
- ✅ Restauració automàtica al recarregar la pàgina
- ✅ Guardat de configuració EmailJS

## 🚀 Començar

### Requisits
- Navegador web modern (Chrome, Firefox, Safari, Edge)
- Compte a [EmailJS](https://www.emailjs.com/) (gratuït, 200 emails/mes)

### Instal·lació

1. **Descarregar o clonar el projecte**
   ```bash
   git clone [url-del-repositori]
   cd amic_invisible
   ```

2. **Obrir l'aplicació**
   - Obre el fitxer `index.html` al teu navegador
   - O bé, si tens un servidor local, executa:
     ```bash
     # Amb Python 3
     python -m http.server 8000
     
     # Amb Node.js (http-server)
     npx http-server
     ```

3. **Configurar EmailJS** (opcional, només si vols enviar emails)
   
   Segueix les instruccions detallades a: [`email_template_emailjs/README.md`](email_template_emailjs/README.md)
   
   Resum ràpid:
   - Crea un compte a [EmailJS](https://www.emailjs.com/)
   - Configura un servei d'email (Gmail, Outlook, etc.)
   - Crea una plantilla d'email
   - Introdueix les teves credencials a l'aplicació:
     - Public Key
     - Service ID
     - Template ID

## 📖 Ús

### 1. Afegir Participants
1. Introdueix el nom d'un participant
2. Introdueix el seu email
3. Fes clic a "Afegir"
4. Repeteix per a tots els participants

### 2. Definir Excepcions (Opcional)
1. A la secció "Excepcions", selecciona la primera persona
2. Selecciona la segona persona que no pot tenir
3. Fes clic a "Afegir Excepció"
4. Repeteix per a totes les excepcions necessàries

**Exemple:** Si Diego no pot tenir a Núria:
- Selecciona "Diego" al primer selector
- Selecciona "Núria" al segon selector
- Fes clic a "Afegir Excepció"

### 3. Realitzar el Sorteig

**Opció A: Només sorteig (sense enviar emails)**
- Fes clic a "🎄 Realitzar Sorteig 🎄"
- Veuràs els resultats a la pantalla

**Opció B: Sorteig i enviar emails**
- Assegura't d'haver configurat EmailJS
- Fes clic a "📧 Realitzar Sorteig i Enviar Emails 🎅"
- L'aplicació generarà el sorteig i enviarà un email a cada participant

## 📁 Estructura del Projecte

```
amic_invisible/
├── index.html                      # Pàgina principal
├── script.js                       # Lògica de l'aplicació
├── styles.css                      # Estils CSS
├── config.example.js               # Exemple de configuració (no utilitzat)
├── README.md                       # Aquest fitxer
└── email_template_emailjs/
    ├── README.md                   # Instruccions detallades EmailJS
    └── emailjs_message_template.html  # Plantilla HTML per a emails
```

## 🛠️ Tecnologies Utilitzades

- **HTML5** - Estructura de la pàgina
- **CSS3** - Estils i disseny responsive
- **JavaScript (ES6+)** - Lògica de l'aplicació
- **EmailJS** - Servei d'enviament d'emails
- **localStorage** - Persistència de dades local

## 🎨 Característiques de Disseny

- ✨ Interfície amb tema nadalenc
- 📱 Disseny responsive (funciona a mòbils i tablets)
- ♿ Accessible (suport ARIA labels)
- 🎯 Interfície intuïtiva i fàcil d'utilitzar

## 🔒 Privacitat i Seguretat

- ✅ Totes les dades es guarden localment al teu navegador
- ✅ No s'envien dades a cap servidor extern (excepte EmailJS per enviar emails)
- ✅ Els emails només es generen quan tu ho demanes
- ✅ Pots utilitzar l'aplicació sense configurar EmailJS (només per veure resultats)

## ⚠️ Limitacions

- El nombre màxim d'intents per generar un sorteig vàlid és 500. Si tens moltes excepcions, pot ser que no es pugui generar un sorteig vàlid.
- Si només hi ha 2 participants i hi ha una excepció entre ells, no es podrà fer el sorteig.

## 🐛 Solució de Problemes

### El sorteig no es pot generar
- **Problema:** Tens massa excepcions definides
- **Solució:** Redueix el nombre d'excepcions o afegeix més participants

### Els emails no s'envien
- **Problema:** Configuració EmailJS incorrecta
- **Solució:** 
  - Verifica que has introduït correctament Public Key, Service ID i Template ID
  - Assegura't que la plantilla d'email utilitza les variables correctes: `{{to_name}}` i `{{asignado_nombre}}`
  - Revisa la consola del navegador per veure errors específics

### Les dades no es guarden
- **Problema:** El navegador no permet localStorage
- **Solució:** Assegura't que el navegador permet cookies i dades locals

## 📝 Notes

- L'aplicació funciona completament al client (no necessita servidor)
- Totes les dades es guarden al teu navegador
- Si neteges les dades del navegador, perdras la informació guardada
- Pots exportar/importar manualment les dades des de les DevTools del navegador si ho necessites

## 📄 Llicència

Aquest projecte és de codi obert i està disponible per a ús personal i educatiu.

## 🤝 Contribucions

Les contribucions són benvingudes! Si tens suggeriments o trobes errors, si us plau obre un issue o fes un pull request.

## 📧 Contacte

Per a preguntes o suport, si us plau obre un issue al repositori.

---

**Fes que el teu sorteig d'Amic Invisible sigui fàcil i divertit! 🎄🎁✨**

