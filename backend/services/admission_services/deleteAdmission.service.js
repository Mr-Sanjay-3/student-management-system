import {databaseConnection} from '../../config/dbconnection.js';

const db = databaseConnection();

export const deleteAdmission = async (id)=>{
        const [check] = await db.execute(
            `
            SELECT id FROM admission_applications
            WHERE id=?
            
            `,[id]
        )
        console.log(check)

        if(!check || check.length === 0){
            throw new Error("Application Not Found");

        } 
        const qury = (
            `
            DELETE FROM admission_applications
            WHERE id=?
            `
        );
        await db.execute(qury,[id])
        
        return{
            message:"Admission Record Deleted",
            success:true,
            result:id
        }
}