import type { User } from '../types/user';

const BASE_URL = 'https://jsonplaceholder.typicode.com/users';

export const fetchUsers = async (): Promise<User[]> => {
    try {
        const response = await fetch(BASE_URL);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching users:', error);
        throw error; // Let the component handle the error state
    }
};

export const fetchUserDetail = async (id: string | number): Promise<User> => {
    try {
        const response = await fetch(`${BASE_URL}/${id}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching user ${id}:`, error);
        throw error;
    }
};
