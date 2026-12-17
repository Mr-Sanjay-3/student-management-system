import {
  getAllAdmissions,
  getAdmisionById

} from '../services/admission_services/getAdmission.service.js';




const getAllAdmissionsController=  async (req,res)=>{
    try {
    const data =  await getAllAdmissions()

    if(!data || data.length ===0){
     return res.status(200).json({
        message:"Applications Are Empty",
        succsess:true
      })
    }
    // console.log(data)
   return res.status(200).json({
        data : data,
        succsess : true
    })
        
    } catch (error) {
        res.status(500).json({
            message:error.message,
            succsess:false
        })
        
    }



}

const getAdmisionByIdController = async (req,res)=>{

    try{
      const id = parseInt(req.params.id)

      // console.log(typeof(id),"from controller")
    const result = await getAdmisionById(id);

    if(result.length ===0) {return res.status(404).json({
      message:"User Not Found",
      succsess:false
    });
  }
    res.status(200).json({
      data : result,
      succsess:true
    })


  }catch(error){
    res.status(500).json({
      message:error.message,
      succsess:false
    })

  }
}




export  {
    getAllAdmissionsController,
    getAdmisionByIdController

};