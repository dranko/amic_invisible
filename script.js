let participantes = [];

// Configuración de EmailJS - DEBES REEMPLAZAR CON TUS CREDENCIALES
const EMAILJS_PUBLIC_KEY = '_Yd5RBSKJPYYon2BX';
const EMAILJS_SERVICE_ID = 'service_6grh3bb';
const EMAILJS_TEMPLATE_ID = 'template_89jmt0i';

// Inicializar EmailJS
if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_PUBLIC_KEY);
}

function afegirParticipant() {
    const inputNom = document.getElementById('nomInput');
    const inputEmail = document.getElementById('emailInput');
    const nom = inputNom.value.trim();
    const email = inputEmail.value.trim();
    
    if (nom === '') {
        alert('Si us plau, introdueix un nom');
        return;
    }
    
    if (email === '') {
        alert('Si us plau, introdueix un email');
        return;
    }
    
    if (participantes.some(p => p.nom === nom)) {
        alert('Aquest participant ja està a la llista');
        return;
    }
    
    participantes.push({ nom, email });
    inputNom.value = '';
    inputEmail.value = '';
    actualitzarLlista();
}

function eliminarParticipant(nom) {
    participantes = participantes.filter(p => p.nom !== nom);
    actualitzarLlista();
    document.getElementById('resultats').innerHTML = '';
}

function actualitzarLlista() {
    const llista = document.getElementById('llistaParticipants');
    llista.innerHTML = '';
    
    participantes.forEach(p => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${p.nom} (${p.email})</span>
            <button class="btn-eliminar" onclick="eliminarParticipant('${p.nom}')">Eliminar</button>
        `;
        llista.appendChild(li);
    });
}

function realitzarSorteig() {
    if (participantes.length < 2) {
        alert('Es necessiten almenys 2 participants');
        return null;
    }
    
    const assignacions = [];
    const disponibles = [...participantes];
    
    for (let i = 0; i < participantes.length; i++) {
        const persona = participantes[i];
        let opcions = disponibles.filter(p => p.nom !== persona.nom);
        
        if (opcions.length === 0) {
            return realitzarSorteig();
        }
        
        const index = Math.floor(Math.random() * opcions.length);
        const assignat = opcions[index];
        
        assignacions.push({ persona, assignat });
        disponibles.splice(disponibles.indexOf(assignat), 1);
    }
    
    mostrarResultats(assignacions);
    return assignacions;
}

function mostrarResultats(assignacions) {
    const resultatsDiv = document.getElementById('resultats');
    resultatsDiv.innerHTML = '<h3>Resultats del Sorteig:</h3>';
    
    assignacions.forEach(({ persona, assignat }) => {
        const div = document.createElement('div');
        div.className = 'item-resultat';
        div.innerHTML = `<strong>${persona.nom}</strong> → ${assignat.nom}`;
        resultatsDiv.appendChild(div);
    });
}

async function realitzarSorteigIEnviar() {
    const assignacions = realitzarSorteig();
    
    if (!assignacions) return;
    
    if (EMAILJS_PUBLIC_KEY === 'TU_PUBLIC_KEY') {
        alert('Has de configurar EmailJS primer. Revisa les instruccions al fitxer README.');
        return;
    }
    
    const resultatsDiv = document.getElementById('resultats');
    resultatsDiv.innerHTML = '<h3>Enviant emails...</h3>';
    
    let enviats = 0;
    
    for (const { persona, assignat } of assignacions) {
        try {
            await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
                to_name: persona.nom,
                to_email: persona.email,
                asignado_nombre: assignat.nom
            });
            enviats++;
        } catch (error) {
            console.error('Error enviant email a', persona.nom, error);
        }
    }
    
    resultatsDiv.innerHTML = `<h3>✅ S'han enviat ${enviats} de ${assignacions.length} emails correctament</h3>`;
}
