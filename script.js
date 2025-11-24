// Configuració EmailJS dinàmica

class AmicInvisible {
    constructor() {
        this.participantes = [];
    }

    initEmailJS(publicKey) {
        if (typeof emailjs !== 'undefined' && publicKey) {
            emailjs.init(publicKey);
            return true;
        }
        return false;
    }

    getEmailJSConfig() {
        return {
            publicKey: document.getElementById('publicKeyInput').value.trim(),
            serviceId: document.getElementById('serviceIdInput').value.trim(),
            templateId: document.getElementById('templateIdInput').value.trim()
        };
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
        
        this.participantes.push({ nom: this.sanititzarText(nom), email });
        inputNom.value = '';
        inputEmail.value = '';
        this.actualitzarLlista();
        this.mostrarExitMessage('Participant afegit correctament');
    }

    eliminarParticipant(nom) {
        this.participantes = this.participantes.filter(p => p.nom !== nom);
        this.actualitzarLlista();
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
    }

    realitzarSorteig() {
        if (this.participantes.length < 2) {
            this.mostrarError('Es necessiten almenys 2 participants');
            return null;
        }
        
        // Algoritme Fisher-Yates millorat
        const assignacions = this.generarAssignacions();
        if (!assignacions) {
            this.mostrarError('No s\'ha pogut generar un sorteig vàlid');
            return null;
        }
        
        this.mostrarResultats(assignacions);
        return assignacions;
    }

    generarAssignacions() {
        const maxIntents = 100;
        
        for (let intent = 0; intent < maxIntents; intent++) {
            const assignats = [...this.participantes];
            this.shuffleArray(assignats);
            
            // Verificar que ningú s'assigni a si mateix
            const valid = this.participantes.every((persona, i) => 
                persona.nom !== assignats[i].nom
            );
            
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