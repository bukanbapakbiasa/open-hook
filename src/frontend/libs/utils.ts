import { v4 } from "uuid";

const getSessionID = () => {
    const sessionID = localStorage.getItem('sessionID');
    if (!sessionID) {
        const newSessionID = v4();
        localStorage.setItem('sessionID', newSessionID);
        return newSessionID;
    }
    return sessionID;
};


const setSessionID = (sessionID: string) => {
    localStorage.setItem('sessionID', sessionID);
}
export { getSessionID, setSessionID }