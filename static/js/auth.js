(function() {
    const SUPABASE_URL = 'https://iybjagebfehfeugbjsru.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_XtJlxxUjNYSNiOi7EacoVw_LmhQC9oP';

    const authToggle = document.getElementById('auth-toggle');
    const authDropdown = document.getElementById('auth-dropdown');
    const authForm = document.getElementById('auth-form');
    const authLoggetInn = document.getElementById('auth-logget-inn');
    const authEmail = document.getElementById('auth-email');
    const authPassword = document.getElementById('auth-password');
    const authLoginBtn = document.getElementById('auth-login-btn');
    const authSignupBtn = document.getElementById('auth-signup-btn');
    const authLogoutBtn = document.getElementById('auth-logout-btn');
    const authStatus = document.getElementById('auth-status');
    const authBrukerEpost = document.getElementById('auth-bruker-epost');

    // Toggle dropdown - fungerer uavhengig av Supabase
    authToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        authDropdown.classList.toggle('skjult');
    });

    document.addEventListener('click', (e) => {
        if (!authDropdown.contains(e.target) && e.target !== authToggle) {
            authDropdown.classList.add('skjult');
        }
    });

    authDropdown.addEventListener('click', (e) => e.stopPropagation());

    // Enter-tast
    authPassword.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') authLoginBtn.click();
    });
    authEmail.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') authPassword.focus();
    });

    function visStatus(melding, erFeil) {
        authStatus.textContent = melding;
        authStatus.style.color = erFeil ? 'var(--accent-roed)' : 'var(--accent-groenn)';
        if (melding) setTimeout(() => { authStatus.textContent = ''; }, 5000);
    }

    function oppdaterUI(bruker) {
        if (bruker) {
            authForm.classList.add('skjult');
            authLoggetInn.classList.remove('skjult');
            authBrukerEpost.textContent = bruker.email;
            authToggle.textContent = bruker.email.split('@')[0];
            authToggle.classList.add('auth-innlogget');
        } else {
            authForm.classList.remove('skjult');
            authLoggetInn.classList.add('skjult');
            authBrukerEpost.textContent = '';
            authToggle.textContent = 'Logg inn';
            authToggle.classList.remove('auth-innlogget');
        }
    }

    // Initialiser Supabase
    let sb = null;
    try {
        sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } catch (e) {
        console.error('Supabase init feilet:', e);
        visStatus('Tilkobling feilet.', true);
        return;
    }

    // Login
    authLoginBtn.addEventListener('click', async () => {
        const email = authEmail.value.trim();
        const password = authPassword.value;
        if (!email || !password) { visStatus('Fyll inn e-post og passord.', true); return; }

        authLoginBtn.disabled = true;
        const { error } = await sb.auth.signInWithPassword({ email, password });
        authLoginBtn.disabled = false;

        if (error) {
            visStatus(error.message === 'Invalid login credentials'
                ? 'Feil e-post eller passord.'
                : error.message, true);
        } else {
            visStatus('Innlogget!', false);
            authPassword.value = '';
            authDropdown.classList.add('skjult');
        }
    });

    // Signup
    authSignupBtn.addEventListener('click', async () => {
        const email = authEmail.value.trim();
        const password = authPassword.value;
        if (!email || !password) { visStatus('Fyll inn e-post og passord.', true); return; }
        if (password.length < 6) { visStatus('Passord maa vaere minst 6 tegn.', true); return; }

        authSignupBtn.disabled = true;
        const { error } = await sb.auth.signUp({ email, password });
        authSignupBtn.disabled = false;

        if (error) {
            visStatus(error.message, true);
        } else {
            visStatus('Konto opprettet! Sjekk e-posten din for bekreftelse.', false);
            authPassword.value = '';
        }
    });

    // Logout
    authLogoutBtn.addEventListener('click', async () => {
        await sb.auth.signOut();
        authDropdown.classList.add('skjult');
    });

    // Lytt paa auth-endringer
    sb.auth.onAuthStateChange((event, session) => {
        oppdaterUI(session?.user || null);
    });

    // Sjekk eksisterende sesjon
    sb.auth.getSession().then(({ data: { session } }) => {
        oppdaterUI(session?.user || null);
    });
})();
