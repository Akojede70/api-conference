import axiosInstance from './axios-instance';
import axios from 'axios';
import type { RegisterFormData, LoginFormData, StudentProfileFormData } from '../types/auth';

const API_URL = `${import.meta.env.VITE_API_URL}`

export const registerUser = async (payload: RegisterFormData) => {
    const response = await axios.post(`${API_URL}/student/register`, payload);
        // const { accessToken } = response.data.data;
        // localStorage.setItem('token', accessToken); 
    return response.data;
};


export const loginUser = async (payload: LoginFormData) => {
    const response = await axios.post(`${API_URL}/student/login`, payload);
    if (response?.data?.data && response?.data?.data?.accessToken) {
        const { accessToken,  } = response.data.data; 
        localStorage.setItem('token', accessToken); 
        // localStorage.setItem('refreshToken', refreshToken); 
    }
    
    return response.data; 
};

// export const loginUser = async (payload: LoginFormData) => {
//   const response = await axios.post(`${API_URL}/student/login`, payload);
//   const { accessToken } = response.data?.data || {};

//   if (accessToken) {
//     localStorage.setItem('token', accessToken);
//   }

//   return response.data;
// };

// reset Password

export const passwordReset = async (payload: {email: string, password: string, otp: string}) => {
    const response = await axiosInstance.put('/student/reset-password', payload);
    return response.data; 
};

// forget password

export const ForgetPassword = async (email: string) => {
    const response = await axiosInstance.get(`/student/forgot-password/${email}`,);
    
    return response.data; 
};

// verify email

export const verification = async (payload: {email: string, otp: string}) => {
    const response = await axiosInstance.put('/student/verify-email', payload);
    return response.data; 
};

export const verifyPassword = async (payload: {email: string, otp: string}) => {
    const response = await axiosInstance.post('/student/reset-password-otp', payload);
    return response.data; 
};

export const resendEmail = async (email: string, ) => {
    const response = await axiosInstance.get(`/student/resend-email/${email}`);
    return response.data; 
};

export const studentProfile = async (payload: StudentProfileFormData) => {
    const response = await axiosInstance.post('/student/profile', payload);
    return response.data; 
};
