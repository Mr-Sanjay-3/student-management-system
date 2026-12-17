import { databaseConnection } from "../../config/dbconnection.js";

const db = databaseConnection()

const getAllAdmissions = async ()=>{
  
      const [result] =  await db.execute(`
    SELECT * FROM admission_applications;`)

    // console.log(result)
  return result;

}
// Get By Id

const getAdmisionById = async (admissionid)=>{

    const [data] =  await db.execute(
      `SELECT * FROM  admission_applications
       WHERE id =?`,
      [admissionid]
      );
    // console.log(typeof(data))

    // const [result] = await db.execute(qury,admissionid)
    return data;

}




export {
  getAllAdmissions,
      getAdmisionById

};