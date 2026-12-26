export const handleResponse = async(response,fallBackMessage)=>{
    let result;

    try{
        result = await response.json();
    }catch{
        throw new Error(fallBackMessage);
    }

    if(!response.ok){
        const error = new Error(result.message || fallBackMessage);
        error.status = response.status;
        throw error;
    }
    return result.data;
}