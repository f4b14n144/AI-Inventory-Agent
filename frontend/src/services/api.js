import axios from 'axios';

// Cambia esta IP por la de tu servidor backend si accedes desde otra maquina
const BACKEND_HOST = window.location.hostname;
const BACKEND_PORT = 9000;
const API_URL = `http://${BACKEND_HOST}:${BACKEND_PORT}/api/v1`;

const dataURLtoBlob = (dataurl) => {
    if (!dataurl) return null;
    try {
        const arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);  
        let n = bstr.length;  
        const u8arr = new Uint8Array(n);
        while(n--){
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new Blob([u8arr], {type:mime});
    } catch (e) {
        console.error("Error convirtiendo imagen:", e);
        return null;
    }
}

export const scanProduct = async (frontImageBase64, backImageBase64) => {
    const formData = new FormData();
    const frontBlob = dataURLtoBlob(frontImageBase64);
    if (frontBlob) {
        formData.append('front_image', frontBlob, 'front.jpg');
    } else {
        throw new Error("La imagen frontal es obligatoria");
    }

    if (backImageBase64) {
        const backBlob = dataURLtoBlob(backImageBase64);
        formData.append('back_image', backBlob, 'back.jpg');
    }

    try {
        const response = await axios.post(`${API_URL}/scan`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    } catch (error) {
        console.error("Error escaneando producto:", error);
        throw error;
    }
};

export const getInventory = async () => {
    try {
        const response = await axios.get(`${API_URL}/inventory`);
        return response.data;
    } catch (error) {
        console.error("Error al obtener inventario:", error);
        throw error;
    }
};

// NUEVO: Función de búsqueda semántica
export const searchInventory = async (query) => {
    try {
        const response = await axios.post(`${API_URL}/inventory/search`, { query });
        return response.data;
    } catch (error) {
        console.error("Error en búsqueda semántica:", error);
        throw error;
    }
};

export const updateProduct = async (id, data) => {
    try {
        const response = await axios.put(`${API_URL}/products/${id}`, data);
        return response.data;
    } catch (error) {
        console.error("Error al actualizar producto:", error);
        throw error;
    }
};

export const deleteProduct = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/products/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error al eliminar producto:", error);
        throw error;
    }
};