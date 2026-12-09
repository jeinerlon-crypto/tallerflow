import { useState } from 'react';
import { loginUser } from '../../services/authService';
import toast from 'react-hot-toast';
import ModalRecuperarContrasena from "../modals/ModalRecuperarContrasena";

// Definición de la URL base para el modal
const API_BASE = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8080`;

export default function Login({ onLoginSuccess }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarModalRecuperar, setMostrarModalRecuperar] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await loginUser(username, password);
            toast.success("¡Bienvenido a TallerFlow!"); 
            onLoginSuccess(data); 
        } catch (err) {
            toast.error(err.message || "Error al iniciar sesión");
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            backgroundColor: '#f8f9fa'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '400px',
                padding: '35px',
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                boxShadow: '0 6px 16px rgba(0,0,0,0.08)',
            }}>
                <h2 style={{ textAlign: 'center', color: '#0033cc', marginBottom: '25px', fontSize: '24px' }}>
                    Taller<span style={{ color: '#cc0000' }}>Flow</span>
                </h2>
                <p style={{ textAlign: 'center', fontSize: '13px', color: '#555', background: '#f1f5ff', padding: '8px', borderRadius: '6px', marginBottom: '18px' }}>
                    Demo: <b>admin</b> / <b>demo1234</b> (también corte, produccion y despacho)
                </p>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '18px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#333', fontSize: '14px' }}>Usuario:</label>
                        <input 
                            type="text" 
                            value={username} 
                            onChange={(e) => setUsername(e.target.value)} 
                            required 
                            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #ccc', borderRadius: '6px', fontSize: '14px' }}
                        />
                    </div>
                    <div style={{ marginBottom: '22px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#333', fontSize: '14px' }}>Contraseña:</label>
                        <input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            required 
                            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #ccc', borderRadius: '6px', fontSize: '14px' }}
                        />
                    </div>
                    <button type="submit" style={{ 
                        width: '100%', 
                        padding: '12px', 
                        backgroundColor: '#0033cc',
                        color: '#ffffff', 
                        border: 'none', 
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        fontSize: '16px',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                    }}>
                        Ingresar
                    </button>
                </form>

                {/* Enlace para abrir el modal de recuperación */}
                <div style={{ textAlign: 'center', marginTop: '18px' }}>
                    <button 
                        type="button"
                        onClick={() => setMostrarModalRecuperar(true)}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#0033cc',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '600',
                            textDecoration: 'underline'
                        }}
                    >
                        ¿Olvidaste tu contraseña?
                    </button>
                </div>
            </div>

            {/* Renderizado condicional del modal */}
            {mostrarModalRecuperar && (
                <ModalRecuperarContrasena 
                    apiBase={API_BASE} 
                    onCerrar={() => setMostrarModalRecuperar(false)} 
                />
            )}
        </div>
    );
}