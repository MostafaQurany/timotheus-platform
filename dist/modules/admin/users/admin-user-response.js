"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toAdminUserResponse = toAdminUserResponse;
function toAdminUserResponse(user) {
    return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        accountType: user.role,
        status: user.status,
        emailVerified: user.emailVerifiedAt !== null,
        emailVerifiedAt: user.emailVerifiedAt,
        createdAt: user.createdAt,
    };
}
//# sourceMappingURL=admin-user-response.js.map