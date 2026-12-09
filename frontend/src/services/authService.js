const API_URL = `http://${window.location.hostname}:8080/api/auth`;

export const loginUser = async (username, password) => {
    const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
        throw new Error('Usuario o contraseña incorrectos');
    }

    const data = await response.json();
    localStorage.setItem('user', JSON.stringify(data));
    return data;
};