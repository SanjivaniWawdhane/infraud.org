// Supabase Configuration
// TODO: Replace these with your actual Supabase URL and Anon Key
const SUPABASE_URL = 'https://ylumpwgsxakzdnyzsrqj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlsdW1wd2dzeGFremRueXpzcnFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEzNjAzMzQsImV4cCI6MjEwNjkzNjMzNH0.q-PLdnmXylGlsyhTHY0ftfHbRDfz-XSARGkODNdl7Fs';

// Initialize Supabase Client
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Utility to show messages/errors using a clearly visible centered popup below navbar
let _authPopupHideTimer = null;
function showMessage(msg, isError = false) {
    console[isError ? 'error' : 'log'](msg);

    let popup = document.getElementById('auth-popup-message');
    if (!popup) {
        popup = document.createElement('div');
        popup.id = 'auth-popup-message';
        popup.setAttribute('role', 'alert');
        popup.setAttribute('aria-live', 'assertive');
        document.body.appendChild(popup);
    }

    if (!document.getElementById('auth-popup-styles')) {
        const style = document.createElement('style');
        style.id = 'auth-popup-styles';
        style.textContent = `
            #auth-popup-message {
                position: fixed !important;
                top: 88px !important;
                left: 50% !important;
                right: auto !important;
                transform: translate(-50%, -18px) scale(0.96) !important;
                padding: 14px 22px !important;
                border-radius: 12px !important;
                color: #FFFFFF !important;
                font-weight: 600 !important;
                font-size: 0.9375rem !important;
                line-height: 1.4 !important;
                z-index: 2147483647 !important;
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none !important;
                transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease, visibility 0.25s ease !important;
                box-shadow: 0 20px 44px -8px rgba(10, 15, 30, 0.28), 0 6px 16px -4px rgba(10, 15, 30, 0.14) !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 10px !important;
                max-width: calc(100vw - 32px) !important;
                width: max-content !important;
                box-sizing: border-box !important;
                font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
            }
            #auth-popup-message.show {
                transform: translate(-50%, 0) scale(1) !important;
                opacity: 1 !important;
                visibility: visible !important;
                pointer-events: auto !important;
            }
            #auth-popup-message.success {
                background: linear-gradient(135deg, #10B981 0%, #059669 100%) !important;
                border: 1px solid #047857 !important;
            }
            #auth-popup-message.error {
                background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%) !important;
                border: 1px solid #B91C1C !important;
            }
            #auth-popup-message svg {
                flex-shrink: 0 !important;
            }
            @media (max-width: 640px) {
                #auth-popup-message {
                    top: 72px !important;
                    width: calc(100% - 32px) !important;
                    max-width: 400px !important;
                    padding: 13px 16px !important;
                    font-size: 0.875rem !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    if (_authPopupHideTimer) {
        clearTimeout(_authPopupHideTimer);
        _authPopupHideTimer = null;
    }

    popup.className = isError ? 'error' : 'success';
    const icon = isError
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';

    popup.innerHTML = icon + '<span>' + String(msg || '') + '</span>';

    // Force style recalculation so the entrance animation always runs cleanly
    void popup.offsetWidth;
    requestAnimationFrame(() => {
        popup.classList.add('show');
    });

    _authPopupHideTimer = setTimeout(() => {
        popup.classList.remove('show');
        _authPopupHideTimer = null;
    }, 3500);
}

// 1. Sign Up with Email and Password
async function signUpWithEmail(fullName, email, password) {
    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: fullName,
                }
            }
        });

        if (error) throw error;
        
        showMessage('Sign up successful! Redirecting to login...');
        
        // Preserve redirect param
        const urlParams = new URLSearchParams(window.location.search);
        const redirectParam = urlParams.get('redirect');
        let nextUrl = 'login.html';
        if (redirectParam) {
            nextUrl += '?redirect=' + encodeURIComponent(redirectParam);
        }
        
        // Wait 2 seconds for animation
        await new Promise(resolve => setTimeout(resolve, 2000));
        window.location.href = nextUrl;
    } catch (error) {
        showMessage(error.message, true);
        throw error;
    }
}

// 2. Log In with Email and Password
async function logInWithEmail(email, password) {
    try {
        // Bypass for local Admin testing
        if ((email === 'admin' || email === 'admin@infraud.org') && (password === 'admin' || password === 'admin123')) {
            showMessage('Admin Login successful! Redirecting...');
            await new Promise(resolve => setTimeout(resolve, 1500));
            window.location.href = 'admin_dashboard.html';
            return;
        }

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) throw error;

        showMessage('Login successful! Redirecting...');
        
        // Check for redirect param
        const urlParams = new URLSearchParams(window.location.search);
        let redirectUrl = urlParams.get('redirect');

        if (!redirectUrl) {
            // Separate logic for Admin vs User
            const adminEmails = ['admin@infraud.org', 'admin'];
            if (data.user && adminEmails.includes(data.user.email)) {
                redirectUrl = 'admin_dashboard.html';
            } else {
                redirectUrl = 'dashboard.html';
            }
        }
        
        // Wait 1.5 seconds for animation
        await new Promise(resolve => setTimeout(resolve, 1500));
        window.location.href = redirectUrl;
    } catch (error) {
        showMessage(error.message, true);
        throw error;
    }
}

// 3. Social Login (Google / GitHub)
async function signInWithProvider(provider) {
    try {
        const { data, error } = await supabaseClient.auth.signInWithOAuth({
            provider: provider,
            options: {
                redirectTo: window.location.origin + '/dashboard.html'
            }
        });

        if (error) throw error;
    } catch (error) {
        showMessage(error.message, true);
    }
}

// 4. Check Current User Session (to protect pages)
async function checkUserSession() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();
    return session;
}

// 5. Logout
async function signOut() {
    const { error } = await supabaseClient.auth.signOut();
    if (!error) {
        window.location.href = 'login.html';
    }
}

// 6. Request Password Reset Link (Forgot Password)
async function resetPasswordForEmail(email) {
    try {
        const origin = window.location.origin;
        const redirectTo = `${origin}/reset-password`;
        const { data, error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: redirectTo
        });

        if (error) throw error;

        showMessage('Password reset email sent! Check your inbox.');
        return data;
    } catch (error) {
        showMessage(error.message, true);
        throw error;
    }
}

// 7. Update Password (Reset Password Callback)
async function updateUserPassword(newPassword) {
    try {
        const { data, error } = await supabaseClient.auth.updateUser({
            password: newPassword
        });

        if (error) throw error;

        showMessage('Password updated successfully! Redirecting...');
        await new Promise(resolve => setTimeout(resolve, 1500));
        window.location.href = 'login.html';
        return data;
    } catch (error) {
        showMessage(error.message, true);
        throw error;
    }
}

// Expose functions to global window object so HTML buttons can use them
window.authApp = {
    signUpWithEmail,
    logInWithEmail,
    signInWithProvider,
    checkUserSession,
    signOut,
    resetPasswordForEmail,
    updateUserPassword,
    supabase: supabaseClient
};

