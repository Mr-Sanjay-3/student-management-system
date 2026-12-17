import {
    updateAdmission,
    updateAdmissionStatus
} from '../services/admission_services/updateAdmissions.service.js';

export const updateAdmissionController = async (req, res) => {
    const id = req.params.id;

    try {
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ID'
            });
        }

        const result = await updateAdmission(id, req.body);

        return res.status(200).json({
            success: true,
            message: result.message,
            data: result
        });
    } catch (error) {
        if (
            error.message === 'Admission Application Not Found' ||
            error.message === 'Course Not Found'
        ) {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: error.message
        });
    }
};

export const updateAdmissionStatusController = async (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    try {
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ID'
            });
        }

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'status is required'
            });
        }

        const result = await updateAdmissionStatus(id, status);

        return res.status(200).json({
            success: true,
            message: result.message,
            data: result
        });
    } catch (error) {
        if (error.message === 'Admission Application Not Found') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }
        if (error.message.startsWith('Invalid status')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: error.message
        });
    }
};
