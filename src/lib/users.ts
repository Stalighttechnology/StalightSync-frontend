import { API } from "@/lib/api";

export const getUserByEmail = async (email: string) => {
    // This can be removed or modified since Django handles user lookup
    return null;
}

export const CreateNewUser = async (userData: {
    email: string;
    fullname: string;
    orgName?: string;
    password?: string;   // optional — backend auto-generates when omitted
}) => {
    const { email, password, fullname, orgName } = userData;

    const body: Record<string, string> = {
        email,
        name: fullname,
    };
    if (orgName) body.org_name = orgName;
    // Only send password if caller explicitly provided one
    if (password) body.password = password;

    const response = await API.post('/auth/signup/', body);
    return response.data;
}
