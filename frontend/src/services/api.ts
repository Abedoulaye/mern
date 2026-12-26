const api_url = import.meta.env.VITE_APU_URL;

let accessToken: string | null = null;

export function setAccessToken(t: string | null){
    accessToken = t;
}

export function getAccessToken(){
    return accessToken;
}

export async function bootstrapAuth(): Promise<boolean> { // this is for checking "do I already have a session" once you boot up the app
    const ok = await tryRefresh();
    return ok;
}

export async function apiFetch(endpoint: string, options: RequestInit = {}): Promise<any>{
    const response = await makeRequest(endpoint, options);

    if (response.status === 401 && !endpoint.includes("/refresh")){ // if accessToken is 401, try to refresh and try to apiFetch with that
        const refreshed = await tryRefresh();
        if (refreshed) return apiFetch(endpoint, options);
    

        setAccessToken(null);
        window.location.href = "/login";
        throw new Error("session expired")
    }

    if (!response.ok) {
        const error = await response.text();
        throw new Error(error || `Request failed with status ${response.status}`);
    }

    if (response.status === 204) return null;
    return response.json();
}


async function makeRequest(endpoint: string, options: RequestInit): Promise<Response> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>)
    }
    if (accessToken) headers["Authorixation"] = `Bearer ${accessToken}`;
    return fetch(`${api_url}${endpoint}`, {
        ...options,
        headers,
        credentials: "include",
    })
}

async function tryRefresh(): Promise<boolean> {
    try {
        const res = await fetch(`${api_url}/auth/refresh`, {
            method: "POST",
            credentials: "include",
        });
        if (!res.ok) return false;

        const data = await res.json();
        setAccessToken(data.token);
        return true;
    }
    catch{
        return false;
    }
}


export async function logout(){
    await fetch(`${api_url}/auth/logout`, {
        method: "POST",
        credentials: "include",
    });
    setAccessToken(null);
}