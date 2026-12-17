import {
    registerUser,
    loginUser,
    getAllUsers
} from '../services/auth_services/auth.service.js';

export const registerController = async (req, res) => {
    try {
        const user = await registerUser(req.body);
        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: user
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const loginController = async (req, res) => {
    try {
        const result = await loginUser(req.body);
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: result
        });
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
};

export const getMeController = async (req, res) => {
    return res.status(200).json({
        success: true,
        data: req.user
    });
};

export const getAllUsersController = async (req, res) => {
    try {
        const data = await getAllUsers();
        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

