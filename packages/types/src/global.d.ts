/// <reference path="./frontend.d.ts" />
/// <reference path="./backend.d.ts" />

declare global {
    namespace EpochChat {
        namespace Auth {
            interface BasicUser {
                Id: string;
                Username: string;
                DisplayName: string;
                Enabled: boolean;
                IsNodeAdmin: boolean;
                CreatedAt: Date;
            }

            interface UserToken {
                UserId: string;
                Token: string;
                CreatedAt: Date;
                DeviceName: string;
                DeviceType: string;
            }

            interface AuthResult {
                User: BasicUser;
                Token: UserToken;
            }
        }
    }
}

export { };
