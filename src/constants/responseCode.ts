export const RESPONSE = Object.freeze({
    SUCCESS: {
        SUCCESS: true,
        ERROR: false
    },
    CODE: {
        SUCCESS: 200,
        UNAUTHORIZED_USER: 401,
        EMAIL_NOT_EXIST: 101,
        INCORRECT_PASSWORD: 102,
        USER_NOT_EXIST: 103,
        EMAIL_EXIST: 104,
        PHONE_EXIST: 105,
        EMAIL_PHONE_EXIST: 106,
        LINK_EXPIRE: 110, 
        LINK_ALREADY_USED: 111, 
        DEACTIVATED_USER: 107,
        DUPLICATE_DEPT: 108,
        CLIENT_MAP_WITH_DEPT: 109,
        INTERNAL_SERVER_ERROR: 500,
        DUPLICATE_FEEDBACK: 117,
        SESSION_EXPIRE: 440,
        INVALID_TOKEN: 498
    }
});