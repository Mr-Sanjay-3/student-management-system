import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

export const updateAdmission = async (id, applicationData) => {
    const [existing] = await db.execute(
        'SELECT * FROM admission_applications WHERE id = ?',
        [id]
    );

    if (!existing || existing.length === 0) {
        throw new Error('Admission Application Not Found');
    }

    const oldData = existing[0];
    const {
        full_name = oldData.full_name,
        email = oldData.email,
        phone = oldData.phone,
        date_of_birth = oldData.date_of_birth,
        gender = oldData.gender,
        address = oldData.address,
        previous_qualification = oldData.previous_qualification,
        course_id = oldData.course_id,
        percentage = oldData.percentage,
        status = oldData.status
    } = applicationData;

    const [courses] = await db.execute(
        'SELECT id FROM courses WHERE id = ?',
        [course_id]
    );

    if (courses.length === 0) {
        throw new Error('Course Not Found');
    }

    await db.execute(
        `UPDATE admission_applications
        SET full_name = ?,
            email = ?,
            phone = ?,
            date_of_birth = ?,
            gender = ?,
            address = ?,
            previous_qualification = ?,
            course_id = ?,
            percentage = ?,
            status = ?
        WHERE id = ?`,
        [
            full_name,
            email,
            phone,
            date_of_birth,
            gender,
            address,
            previous_qualification,
            course_id,
            percentage,
            status,
            id
        ]
    );

    return {
        id: Number(id),
        message: 'Application Updated Successfully'
    };
};

export const updateAdmissionStatus = async (id, status) => {
    const allowedStatus = ['PENDING', 'APPROVED', 'REJECTED'];
    if (!allowedStatus.includes(status)) {
        throw new Error('Invalid status. Use PENDING, APPROVED, or REJECTED');
    }

    const [existing] = await db.execute(
        'SELECT id FROM admission_applications WHERE id = ?',
        [id]
    );

    if (!existing || existing.length === 0) {
        throw new Error('Admission Application Not Found');
    }

    await db.execute(
        'UPDATE admission_applications SET status = ? WHERE id = ?',
        [status, id]
    );

    return {
        id: Number(id),
        status,
        message: 'Application status updated'
    };
};
