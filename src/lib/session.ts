export function getAccessToken() {

    if (typeof window === "undefined") {
        return null;
    }

    return (
        localStorage.getItem("access_token") ??
        sessionStorage.getItem("access_token")
    );

}

export function isAuthenticated() {
    return !!getAccessToken();
}