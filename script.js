// Configuració EmailJS dinàmica

class AmicInvisible {
    constructor() {
        this.participantes = [];
        this.excepciones = []; // Array de {persona1: nombre, persona2: nombre}
        this.carregarDades();
    }
    
    guardarDades() {
        try {
            localStorage.setItem('amicInvisible_participantes', JSON.stringify(this.participantes));
            localStorage.setItem('amicInvisible_excepciones', JSON.stringify(this.excepciones));
            const config = this.getEmailJSConfig();
            if (config.publicKey || config.serviceId || config.templateId) {
                localStorage.setItem('amicInvisible_config', JSON.stringify(config));
            }
        } catch (e) {
            console.warn('No s\'han pogut guardar les dades:', e);
        }
    }
    
    carregarDades() {
        try {
            const participantesGuardats = localStorage.getItem('amicInvisible_participantes');
            if (participantesGuardats) {
                this.participantes = JSON.parse(participantesGuardats);
                this.actualitzarLlista();
            }
            
            const excepcionesGuardadas = localStorage.getItem('amicInvisible_excepciones');
            if (excepcionesGuardadas) {
                this.excepciones = JSON.parse(excepcionesGuardadas);
                // Actualitzar llista d'excepcions quan el DOM estigui carregat
                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', () => {
                        this.actualitzarLlistaExcepciones();
                    });
                } else {
                    this.actualitzarLlistaExcepciones();
                }
            }
            
            const configGuardada = localStorage.getItem('amicInvisible_config');
            if (configGuardada) {
                const config = JSON.parse(configGuardada);
                const publicKeyInput = document.getElementById('publicKeyInput');
                const serviceIdInput = document.getElementById('serviceIdInput');
                const templateIdInput = document.getElementById('templateIdInput');
                
                if (publicKeyInput && config.publicKey) publicKeyInput.value = config.publicKey;
                if (serviceIdInput && config.serviceId) serviceIdInput.value = config.serviceId;
                if (templateIdInput && config.templateId) templateIdInput.value = config.templateId;
            }
        } catch (e) {
            console.warn('No s\'han pogut carregar les dades:', e);
        }
    }

    initEmailJS(publicKey) {
        if (typeof emailjs !== 'undefined' && publicKey) {
            emailjs.init(publicKey);
            return true;
        }
        return false;
    }

    getEmailJSConfig() {
        const config = {
            publicKey: document.getElementById('publicKeyInput').value.trim(),
            serviceId: document.getElementById('serviceIdInput').value.trim(),
            templateId: document.getElementById('templateIdInput').value.trim()
        };
        // Guardar configuració quan es canvia
        setTimeout(() => this.guardarDades(), 100);
        return config;
    }

    validarConfigEmailJS(config) {
        if (!config.publicKey || !config.serviceId || !config.templateId) {
            this.mostrarError('Has d\'omplir tots els camps de configuració EmailJS');
            return false;
        }
        return true;
    }

    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    sanititzarText(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    afegirParticipant() {
        const inputNom = document.getElementById('nomInput');
        const inputEmail = document.getElementById('emailInput');
        const nom = inputNom.value.trim();
        const email = inputEmail.value.trim();
        
        if (!nom) {
            this.mostrarError('Si us plau, introdueix un nom');
            return;
        }
        
        if (!email) {
            this.mostrarError('Si us plau, introdueix un email');
            return;
        }
        
        if (!this.validarEmail(email)) {
            this.mostrarError('Format d\'email invàlid');
            return;
        }
        
        if (this.participantes.some(p => p.nom === nom)) {
            this.mostrarError('Aquest participant ja està a la llista');
            return;
        }
        
        if (this.participantes.some(p => p.email === email)) {
            this.mostrarError('Aquest email ja està a la llista');
            return;
        }
        
        this.participantes.push({ nom: this.sanititzarText(nom), email });
        inputNom.value = '';
        inputEmail.value = '';
        this.actualitzarLlista();
        this.guardarDades();
        this.mostrarExitMessage('Participant afegit correctament');
    }

    eliminarParticipant(nom) {
        this.participantes = this.participantes.filter(p => p.nom !== nom);
        // Eliminar excepciones que involucren aquest participant
        this.excepciones = this.excepciones.filter(exc => 
            exc.persona1 !== nom && exc.persona2 !== nom
        );
        this.actualitzarLlista();
        this.actualitzarLlistaExcepciones();
        this.guardarDades();
        document.getElementById('resultats').innerHTML = '';
    }

    actualitzarLlista() {
        const llista = document.getElementById('llistaParticipants');
        llista.innerHTML = '';
        
        this.participantes.forEach(p => {
            const li = document.createElement('li');
            const span = document.createElement('span');
            span.textContent = `${p.nom} (${p.email})`;
            
            const button = document.createElement('button');
            button.className = 'btn-eliminar';
            button.textContent = 'Eliminar';
            button.onclick = () => this.eliminarParticipant(p.nom);
            
            li.appendChild(span);
            li.appendChild(button);
            llista.appendChild(li);
        });
        
        // Actualitzar els selectors d'excepcions
        this.actualitzarSelectorsExcepciones();
    }
    
    actualitzarSelectorsExcepciones() {
        const select1 = document.getElementById('excepcioPersona1');
        const select2 = document.getElementById('excepcioPersona2');
        
        if (!select1 || !select2) return;
        
        // Guardar valors actuals
        const valor1 = select1.value;
        const valor2 = select2.value;
        
        // Netejar i omplir amb participants
        [select1, select2].forEach(select => {
            select.innerHTML = '<option value="">Selecciona una persona...</option>';
            this.participantes.forEach(p => {
                const option = document.createElement('option');
                option.value = p.nom;
                option.textContent = p.nom;
                select.appendChild(option);
            });
        });
        
        // Restaurar valors si encara existeixen
        if (valor1 && this.participantes.some(p => p.nom === valor1)) {
            select1.value = valor1;
        }
        if (valor2 && this.participantes.some(p => p.nom === valor2)) {
            select2.value = valor2;
        }
    }
    
    actualitzarLlistaExcepciones() {
        const llista = document.getElementById('llistaExcepcions');
        if (!llista) return;
        
        llista.innerHTML = '';
        
        if (this.excepciones.length === 0) {
            const li = document.createElement('li');
            li.textContent = 'No hi ha excepcions definides';
            li.style.color = '#999';
            li.style.fontStyle = 'italic';
            llista.appendChild(li);
            return;
        }
        
        this.excepciones.forEach((excepcion, index) => {
            const li = document.createElement('li');
            const span = document.createElement('span');
            span.textContent = `${excepcion.persona1} 🚫 ${excepcion.persona2}`;
            
            const button = document.createElement('button');
            button.className = 'btn-eliminar';
            button.textContent = 'Eliminar';
            button.onclick = () => this.eliminarExcepcion(index);
            
            li.appendChild(span);
            li.appendChild(button);
            llista.appendChild(li);
        });
    }
    
    afegirExcepcion() {
        const select1 = document.getElementById('excepcioPersona1');
        const select2 = document.getElementById('excepcioPersona2');
        
        if (!select1 || !select2) return;
        
        const persona1 = select1.value.trim();
        const persona2 = select2.value.trim();
        
        if (!persona1 || !persona2) {
            this.mostrarError('Has de seleccionar dues persones');
            return;
        }
        
        if (persona1 === persona2) {
            this.mostrarError('Una persona no pot tenir excepció amb si mateixa');
            return;
        }
        
        // Verificar si ja existeix aquesta excepció (en qualsevol direcció)
        const existeix = this.excepciones.some(exc => 
            (exc.persona1 === persona1 && exc.persona2 === persona2) ||
            (exc.persona1 === persona2 && exc.persona2 === persona1)
        );
        
        if (existeix) {
            this.mostrarError('Aquesta excepció ja existeix');
            return;
        }
        
        this.excepciones.push({ persona1, persona2 });
        select1.value = '';
        select2.value = '';
        this.actualitzarLlistaExcepciones();
        this.guardarDades();
        this.mostrarExitMessage('Excepció afegida correctament');
    }
    
    eliminarExcepcion(index) {
        this.excepciones.splice(index, 1);
        this.actualitzarLlistaExcepciones();
        this.guardarDades();
    }
    
    esExcepcion(persona1, persona2) {
        return this.excepciones.some(exc => 
            (exc.persona1 === persona1 && exc.persona2 === persona2) ||
            (exc.persona1 === persona2 && exc.persona2 === persona1)
        );
    }

    realitzarSorteig() {
        if (this.participantes.length < 2) {
            this.mostrarError('Es necessiten almenys 2 participants');
            return null;
        }
        
        // Algoritme Fisher-Yates millorat
        const assignacions = this.generarAssignacions();
        if (!assignacions) {
            if (this.excepciones.length > 0) {
                this.mostrarError('No s\'ha pogut generar un sorteig vàlid amb les excepcions definides. Prova a reduir les excepcions.');
            } else {
                this.mostrarError('No s\'ha pogut generar un sorteig vàlid');
            }
            return null;
        }
        
        this.mostrarResultats(assignacions);
        return assignacions;
    }

    generarAssignacions() {
        // Cas especial: només 2 participants
        if (this.participantes.length === 2) {
            const p1 = this.participantes[0];
            const p2 = this.participantes[1];
            
            // Verificar si hi ha excepció entre ells
            if (this.esExcepcion(p1.nom, p2.nom)) {
                return null; // No es pot fer el sorteig
            }
            
            return [
                { persona: p1, assignat: p2 },
                { persona: p2, assignat: p1 }
            ];
        }
        
        const maxIntents = 500; // Augmentat per tenir més possibilitats amb excepcions
        
        for (let intent = 0; intent < maxIntents; intent++) {
            const assignats = [...this.participantes];
            this.shuffleArray(assignats);
            
            // Verificar que ningú s'assigni a si mateix i que es respectin les excepcions
            const valid = this.participantes.every((persona, i) => {
                const assignat = assignats[i];
                // No pot ser ell mateix
                if (persona.nom === assignat.nom) return false;
                // No pot ser una excepció
                if (this.esExcepcion(persona.nom, assignat.nom)) return false;
                return true;
            });
            
            if (valid) {
                return this.participantes.map((persona, i) => ({
                    persona,
                    assignat: assignats[i]
                }));
            }
        }
        
        return null;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    mostrarResultats(assignacions) {
        const resultatsDiv = document.getElementById('resultats');
        resultatsDiv.innerHTML = '<h3>Resultats del Sorteig:</h3>';
        
        assignacions.forEach(({ persona, assignat }) => {
            const div = document.createElement('div');
            div.className = 'item-resultat';
            div.textContent = `${persona.nom} → ${assignat.nom}`;
            resultatsDiv.appendChild(div);
        });
    }

    async realitzarSorteigIEnviar() {
        const assignacions = this.realitzarSorteig();
        if (!assignacions) return;
        
        const config = this.getEmailJSConfig();
        if (!this.validarConfigEmailJS(config)) return;
        
        if (!this.initEmailJS(config.publicKey)) {
            this.mostrarError('Error inicialitzant EmailJS');
            return;
        }
        
        this.mostrarCarregant('Enviant emails...');
        
        let enviats = 0;
        const errors = [];
        
        for (const { persona, assignat } of assignacions) {
            try {
                await emailjs.send(config.serviceId, config.templateId, {
                    to_name: persona.nom,
                    to_email: persona.email,
                    asignado_nombre: assignat.nom
                });
                enviats++;
            } catch (error) {
                console.error('Error enviant email a', persona.nom, error);
                errors.push(persona.nom);
            }
        }
        
        this.mostrarResultatEnviament(enviats, assignacions.length, errors);
    }

    mostrarError(missatge) {
        const div = document.createElement('div');
        div.className = 'missatge error';
        div.textContent = `❌ ${missatge}`;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 3000);
    }

    mostrarExitMessage(missatge) {
        const div = document.createElement('div');
        div.className = 'missatge exit';
        div.textContent = `✅ ${missatge}`;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 3000);
    }

    mostrarCarregant(missatge) {
        const resultatsDiv = document.getElementById('resultats');
        resultatsDiv.innerHTML = `<h3><span class="spinner">⏳</span> ${missatge}</h3>`;
    }

    mostrarResultatEnviament(enviats, total, errors) {
        const resultatsDiv = document.getElementById('resultats');
        let html = `<h3>✅ S'han enviat ${enviats} de ${total} emails correctament</h3>`;
        
        if (errors.length > 0) {
            html += `<p class="errors">❌ Errors enviant a: ${errors.join(', ')}</p>`;
            html += `<p style="font-size: 14px; color: #666; margin-top: 10px;">Revisa la configuració EmailJS i torna a intentar-ho.</p>`;
        }
        
        if (enviats === total) {
            html += `<p style="font-size: 14px; color: #27ae60; margin-top: 10px;">✨ Tots els emails s'han enviat correctament!</p>`;
        }
        
        resultatsDiv.innerHTML = html;
    }
}

// Instància global
const app = new AmicInvisible();

// Funcions globals per compatibilitat amb HTML
function afegirParticipant() {
    app.afegirParticipant();
}

function realitzarSorteig() {
    return app.realitzarSorteig();
}

function realitzarSorteigIEnviar() {
    return app.realitzarSorteigIEnviar();
}

function afegirExcepcio() {
    app.afegirExcepcion();
}

// Guardar configuració automàticament quan es canvia
document.addEventListener('DOMContentLoaded', () => {
    const configInputs = ['publicKeyInput', 'serviceIdInput', 'templateIdInput'];
    configInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', () => {
                app.guardarDades();
            });
        }
    });
    
    // Actualitzar selectors d'excepcions quan la pàgina es carrega
    app.actualitzarSelectorsExcepciones();
});