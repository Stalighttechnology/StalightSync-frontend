import { API } from "@/lib/api";

export const getUserByEmail = async (email: string) => {
    // This can be removed or modified since Django handles user lookup
    return null;
}

export const CreateNewUser = async (userData: any) => {
    const {email, password, fullname, orgName} = userData;
    const response = await API.post('/auth/signup/', {
        email: email,
        password: password,
        name: fullname,
        org_name: orgName,
    });

    return response.data;
}
