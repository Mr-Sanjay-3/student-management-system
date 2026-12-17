import {deleteAdmission} from '../services/admission_services/deleteAdmission.service.js';

export const deleteAdmissionController = async (req,res)=>{
    try{
     const result = await deleteAdmission(req.params.id);
   console.log(result)

   if(result.success===true){
     res.status(200).json({
        success:true,
        message:result.message
     })
   }   
    }catch(error){
        if(error.message ==="Application Not Found"){
            res.status(404).json({
                success:false,
                message:error.message
            })
        }else{
           res.status(500).json({
            success:false,
            message:"Internal Server Error",
            error:error.message
        })

        }
       
    }
}