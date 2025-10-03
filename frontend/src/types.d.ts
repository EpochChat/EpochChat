declare namespace kocXyz {
    interface User {
        id: string;
        username: string;
        token: string;
        permissions: {
            userID: string;

            servers: boolean;
            users: boolean;
            news: boolean;
            management: boolean;
        }
    }
}