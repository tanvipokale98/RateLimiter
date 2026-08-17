
export const getKey =(ip:string):string=>{
    return `rate_limit:${ip}`;
}