import {createStudentApplication} from '../services/admission_services/admission.service.js'

export const createAdmission = async (req,res)=>{
    try {
    const result = await createStudentApplication(req.body)
     res.status(201).json({
        succsess:true,
        messgae:"Admission application created",
        data:result

     })

        
    } catch (error) {
        res.status(400).json({
            succsess:false,
            message:error.message
        });
        
    }

}

export {
    createStudentApplication
}