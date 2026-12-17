import {databaseConnection} from '../../config/dbconnection.js';

const db = databaseConnection()

export const createStudentApplication = async (studentsdata)=>{

    const {
        full_name,
        email,
        phone,
        date_of_birth,
        gender,
        address,
        previous_qualification,
        course_id,
        percentage
        

    } =studentsdata;

    console.log(typeof(course_id))

     const [courses] = await db.execute(
        'SELECT id FROM courses WHERE id = ?',
        [course_id]
     );

     if(courses.length ===0){
        throw new Error('Course Not Found');
     }

    //  gen application
    const applicationNumber =
    `APP${Date.now()}`;

    // Insert qury
    

    const qury =  `
    INSERT INTO admission_applications (
    application_number,
    full_name,
        email,
        phone,
        date_of_birth,
        gender,
        address,
        previous_qualification,
        course_id,
        percentage
    
    )
        VALUES(?,?,?,?,?,?,?,?,?,?)
    
    `;
    const values = [
        applicationNumber,
        full_name,
        email,
        phone,
        date_of_birth,
        gender,
        address,
        previous_qualification,
        course_id,
        percentage
    
    ];

    const [result] = await db.execute(qury,values);

    return {
        id: result.insertId,
        application_number:applicationNumber,
        status:'PENDING'
    };  
    }


    