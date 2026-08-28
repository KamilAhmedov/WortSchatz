import { useState } from 'react';
import { useDil } from '../i18n';
import { supabase } from '../supabase';
import { Lock } from 'lucide-react';
import './Login.css';

export default function Login() {
    const { t } = useDil();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });
            // Hata mesajini bilerek genel tutuyoruz: hesabin var olup olmadigini sizdirmasin
            if (signInError) throw signInError;
        } catch (err) {
            console.error(err);
            setError(t('login.failed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <div className="login-header">
                    <div className="login-icon-wrapper">
                        <Lock size={32} color="var(--violet)" />
                    </div>
                    <h2>{t('login.title')}</h2>
                    <p>{t('login.subtitle')}</p>
                </div>

                {error && <div className="login-error">{error}</div>}

                <form onSubmit={handleLogin} className="login-form">
                    <div className="form-group">
                        <label>{t('login.email')}</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>{t('login.password')}</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button 
                        type="submit" 
                        disabled={loading}
                        className={`login-submit-btn ${loading ? 'loading' : ''}`}
                    >
                        {loading ? t('login.loading') : t('login.submit')}
                    </button>
                </form>
                
                <div className="login-footer">
                    {t('login.note')}
                </div>
            </div>
        </div>
    );
}
